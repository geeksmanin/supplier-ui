import { useState, useEffect } from 'react';
import { resolveMediaUrl, toRelativeMediaUrl, ResolveMediaOptions, getActiveTenant } from './media';
import { LocalDBFactory } from '../local-db/LocalDBFactory';
import { loadSqlMigrations } from '../local-db/sqlMigrations';
import { deleteLegacyIndexedDB, readLegacyIndexedDBStores } from '../local-db/legacyIdbHelper';
import { getMediaFileDriver } from './mediaFileDriver';

export const MEDIA_CACHE_NAME = 'geeksman-media-cache-v1';
export const LEGACY_MEDIA_CACHE_NAME = 'samwad-media-cache-v1';
const IDB_NAME = 'GeeksmanMediaCacheDB';
const LEGACY_IDB_NAME = 'SamwadMediaCacheDB';
const IDB_STORE = 'media_items';
const MAX_MEMORY_ITEMS = 1000;
const MAX_CACHE_BYTES = 500 * 1024 * 1024; // 500MB LRU storage budget

// In-memory cache mapping cleanKey -> playable URL for instant (0ms) access
const memoryBlobUrlMap = new Map<string, string>();
const memoryKeyOrder: string[] = [];

// Deduplication map for simultaneous in-flight downloads
const inFlightPromises = new Map<string, Promise<string>>();

const mediaCacheAppSql = import.meta.glob('./migrations/app/*.up.sql', {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>;

let mediaCacheRegistered = false;
export function registerMediaCacheMigrations(): void {
  if (mediaCacheRegistered) return;
  mediaCacheRegistered = true;
  LocalDBFactory.registerMigrations('app', 'media_cache', loadSqlMigrations(mediaCacheAppSql));
}
registerMediaCacheMigrations();

let legacyMigrationPromise: Promise<void> | null = null;

/**
 * Converts a normalized cache key (e.g. "/api/v1/media/a3pl/Product/5877/Images/Q11.jpg")
 * into a deterministic, filesystem-safe relative path under `media_cache/`.
 */
function toSafeLocalPath(cacheKey: string, tenantCode?: string): string {
  const clean = cacheKey
    .replace(/^\/+/, '')
    .replace(/[^a-zA-Z0-9._/-]/g, '_')
    .replace(/\.\./g, '_');
  const tenant = (tenantCode || getActiveTenant() || 'shared').replace(/[^a-zA-Z0-9_-]/g, '_');
  if (clean.startsWith(`${tenant}/`)) {
    return clean;
  }
  return `${tenant}/${clean}`;
}

function splitLocalPath(localPath: string): { folderPath: string; fileName: string } {
  const clean = (localPath || '').replace(/^\/+|\/+$/g, '');
  const idx = clean.lastIndexOf('/');
  if (idx === -1) {
    return { folderPath: '', fileName: clean };
  }
  return {
    folderPath: clean.slice(0, idx),
    fileName: clean.slice(idx + 1),
  };
}

/**
 * getMediaCacheKey extracts a normalized, deterministic key for any upload ID or URL.
 */
export function getMediaCacheKey(uploadIdOrUrl: string): string {
  if (!uploadIdOrUrl) return '';
  const trimmed = uploadIdOrUrl.trim();
  if (trimmed.startsWith('data:') || trimmed.startsWith('blob:')) {
    return trimmed;
  }
  const relative = toRelativeMediaUrl(trimmed);
  return relative.split('?')[0];
}

function saveToMemoryMap(key: string, playableUrl: string): void {
  if (memoryBlobUrlMap.has(key)) {
    return;
  }

  if (memoryKeyOrder.length >= MAX_MEMORY_ITEMS) {
    const oldestKey = memoryKeyOrder.shift();
    if (oldestKey) {
      const oldUrl = memoryBlobUrlMap.get(oldestKey);
      if (oldUrl && oldUrl.startsWith('blob:')) {
        try {
          URL.revokeObjectURL(oldUrl);
        } catch {}
      }
      memoryBlobUrlMap.delete(oldestKey);
    }
  }

  memoryBlobUrlMap.set(key, playableUrl);
  memoryKeyOrder.push(key);
}

/**
 * getMemoryCachedUrl synchronously returns the in-memory URL if already resolved,
 * or null if not yet resolved.
 */
export function getMemoryCachedUrl(uploadIdOrUrl: string): string | null {
  if (!uploadIdOrUrl) return null;
  const key = getMediaCacheKey(uploadIdOrUrl);
  return memoryBlobUrlMap.get(key) || null;
}

async function ensureLegacyMediaMigrated(): Promise<void> {
  if (legacyMigrationPromise) return legacyMigrationPromise;

  legacyMigrationPromise = (async () => {
    try {
      const db = LocalDBFactory.getAppDB();
      const marker = await db.query<{ cache_key: string }>(
        `SELECT cache_key FROM media_cache WHERE cache_key = '__idb_migrated__' LIMIT 1`
      );
      if (marker.length > 0) {
        void deleteLegacyIndexedDB(IDB_NAME);
        void deleteLegacyIndexedDB(LEGACY_IDB_NAME);
        return;
      }

      const driver = getMediaFileDriver();
      const migrateOneDb = async (dbName: string): Promise<boolean> => {
        const legacy = await readLegacyIndexedDBStores(dbName, [IDB_STORE]);
        if (legacy === null) return false;
        const items = legacy[IDB_STORE] || [];
        for (const entry of items) {
          const item = entry.value;
          const k = String(item?.key || entry.key || '');
          const blob = item?.blob as Blob | undefined;
          if (!k || !blob || blob.size === 0) continue;

          const localPath = toSafeLocalPath(k);
          const { folderPath, fileName } = splitLocalPath(localPath);
          const buf = new Uint8Array(await blob.arrayBuffer());
          const url = await driver.writeFile(localPath, buf, blob.type || 'image/jpeg');
          if (url) {
            const now = Date.now();
            await db.execute(
              `INSERT OR IGNORE INTO media_cache
                (cache_key, tenant_code, local_path, folder_path, file_name, mime_type, size_bytes, created_at, last_accessed_at)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
              [
                k,
                getActiveTenant() || '',
                localPath,
                folderPath,
                fileName,
                blob.type || 'image/jpeg',
                blob.size,
                Number(item.timestamp || now),
                Number(item.lastAccessed || now),
              ]
            );
          }
        }
        return true;
      };

      const hadCurrent = await migrateOneDb(IDB_NAME);
      const hadLegacy = await migrateOneDb(LEGACY_IDB_NAME);

      await db.execute(
        `INSERT OR REPLACE INTO media_cache
          (cache_key, tenant_code, local_path, mime_type, size_bytes, created_at, last_accessed_at)
         VALUES ('__idb_migrated__', '', '', '', 0, ?, ?)`,
        [Date.now(), Date.now()]
      );

      if (hadCurrent) await deleteLegacyIndexedDB(IDB_NAME);
      if (hadLegacy) await deleteLegacyIndexedDB(LEGACY_IDB_NAME);
    } catch (err) {
      console.warn('[mediaCache] Legacy IndexedDB migration warning:', err);
    }
  })();

  return legacyMigrationPromise;
}

/**
 * Deterministic SQL-driven LRU eviction when total cached bytes exceed `maxBytes`.
 */
export async function evictMediaCacheIfNeeded(maxBytes: number = MAX_CACHE_BYTES): Promise<number> {
  try {
    const db = LocalDBFactory.getAppDB();
    const sumRows = await db.query<{ total: number }>(
      `SELECT COALESCE(SUM(size_bytes), 0) AS total FROM media_cache WHERE cache_key != '__idb_migrated__'`
    );
    let totalBytes = Number(sumRows[0]?.total || 0);
    if (totalBytes <= maxBytes) return 0;

    const driver = getMediaFileDriver();
    const targetBytes = Math.floor(maxBytes * 0.8);
    const oldest = await db.query<{ cache_key: string; local_path: string; size_bytes: number }>(
      `SELECT cache_key, local_path, size_bytes FROM media_cache
       WHERE cache_key != '__idb_migrated__'
       ORDER BY last_accessed_at ASC
       LIMIT 500`
    );

    const removedKeys: string[] = [];
    for (const row of oldest) {
      if (totalBytes <= targetBytes) break;
      await driver.deleteFile(row.local_path);
      removedKeys.push(row.cache_key);
      totalBytes -= Number(row.size_bytes || 0);

      const memUrl = memoryBlobUrlMap.get(row.cache_key);
      if (memUrl && memUrl.startsWith('blob:')) {
        try {
          URL.revokeObjectURL(memUrl);
        } catch {}
      }
      memoryBlobUrlMap.delete(row.cache_key);
    }

    if (removedKeys.length > 0) {
      await db.transaction(async (tx) => {
        for (const k of removedKeys) {
          await tx.execute(`DELETE FROM media_cache WHERE cache_key = ?`, [k]);
        }
      });
    }
    return removedKeys.length;
  } catch {
    return 0;
  }
}

export type MediaCacheSortField = 'last_accessed_at' | 'created_at' | 'size_bytes' | 'file_name';
export type MediaCacheSortDir = 'asc' | 'desc';

export interface CachedMediaEntry {
  cache_key: string;
  tenant_code: string;
  local_path: string;
  folder_path: string;
  file_name: string;
  mime_type: string;
  size_bytes: number;
  created_at: number;
  last_accessed_at: number;
}

export interface CachedMediaFolder {
  name: string;
  folderPath: string;
  fileCount: number;
  totalBytes: number;
}

async function backfillMediaTreeColumnsIfNeeded(): Promise<void> {
  const db = LocalDBFactory.getAppDB();
  const missing = await db.query<{ cache_key: string; local_path: string }>(
    `SELECT cache_key, local_path FROM media_cache
     WHERE cache_key != '__idb_migrated__' AND (file_name = '' OR file_name IS NULL)
     LIMIT 500`
  );
  if (missing.length === 0) return;
  await db.transaction(async (tx) => {
    for (const row of missing) {
      const { folderPath, fileName } = splitLocalPath(row.local_path);
      await tx.execute(
        `UPDATE media_cache SET folder_path = ?, file_name = ? WHERE cache_key = ?`,
        [folderPath, fileName, row.cache_key]
      );
    }
  });
}

/**
 * Lists cached media records from SQLite `media_cache` with directory, search, and sort support.
 */
export async function listCachedMedia(options?: {
  folderPath?: string;
  search?: string;
  sortBy?: MediaCacheSortField;
  sortDir?: MediaCacheSortDir;
  limit?: number;
  offset?: number;
}): Promise<CachedMediaEntry[]> {
  await ensureLegacyMediaMigrated();
  await backfillMediaTreeColumnsIfNeeded();
  const db = LocalDBFactory.getAppDB();
  const search = (options?.search || '').trim();
  const folderPath = options?.folderPath !== undefined ? options.folderPath.replace(/^\/+|\/+$/g, '') : undefined;
  const limit = Math.max(1, Math.min(200, options?.limit ?? 100));
  const offset = Math.max(0, options?.offset ?? 0);

  const allowedSort: Record<MediaCacheSortField, string> = {
    last_accessed_at: 'last_accessed_at',
    created_at: 'created_at',
    size_bytes: 'size_bytes',
    file_name: 'LOWER(file_name)',
  };
  const orderCol = allowedSort[options?.sortBy || 'last_accessed_at'] || 'last_accessed_at';
  const orderDir = options?.sortDir === 'asc' ? 'ASC' : 'DESC';

  const clauses: string[] = [`cache_key != '__idb_migrated__'`];
  const params: unknown[] = [];

  if (search) {
    const like = `%${search}%`;
    clauses.push(`(file_name LIKE ? OR folder_path LIKE ? OR cache_key LIKE ? OR local_path LIKE ?)`);
    params.push(like, like, like, like);
  } else if (folderPath !== undefined) {
    clauses.push(`folder_path = ?`);
    params.push(folderPath);
  }

  params.push(limit, offset);

  return db.query<CachedMediaEntry>(
    `SELECT cache_key, tenant_code, local_path, folder_path, file_name, mime_type, size_bytes, created_at, last_accessed_at
     FROM media_cache
     WHERE ${clauses.join(' AND ')}
     ORDER BY ${orderCol} ${orderDir}
     LIMIT ? OFFSET ?`,
    params
  );
}

/**
 * Lists immediate child folders under `parentFolder` with aggregate file counts & byte totals from SQLite.
 */
export async function listCachedMediaFolders(parentFolder: string = ''): Promise<CachedMediaFolder[]> {
  await ensureLegacyMediaMigrated();
  await backfillMediaTreeColumnsIfNeeded();
  const db = LocalDBFactory.getAppDB();
  const cleanParent = parentFolder.replace(/^\/+|\/+$/g, '');
  const prefix = cleanParent ? `${cleanParent}/` : '';

  const rows = cleanParent
    ? await db.query<{ folder_path: string; size_bytes: number }>(
        `SELECT folder_path, size_bytes FROM media_cache
         WHERE cache_key != '__idb_migrated__' AND folder_path LIKE ?`,
        [`${prefix}%`]
      )
    : await db.query<{ folder_path: string; size_bytes: number }>(
        `SELECT folder_path, size_bytes FROM media_cache
         WHERE cache_key != '__idb_migrated__' AND folder_path != ''`
      );

  const folderMap = new Map<string, CachedMediaFolder>();
  for (const row of rows) {
    const rel = cleanParent ? row.folder_path.slice(prefix.length) : row.folder_path;
    if (!rel) continue;
    const childName = rel.split('/')[0];
    if (!childName) continue;
    const childPath = prefix ? `${prefix}${childName}` : childName;
    const existing = folderMap.get(childPath) || {
      name: childName,
      folderPath: childPath,
      fileCount: 0,
      totalBytes: 0,
    };
    existing.fileCount += 1;
    existing.totalBytes += Number(row.size_bytes || 0);
    folderMap.set(childPath, existing);
  }

  return Array.from(folderMap.values()).sort((a, b) => a.name.localeCompare(b.name));
}

/**
 * Resolves a playable local URL for a `CachedMediaEntry` directly from the disk driver.
 */
export async function getCachedMediaPreviewUrl(localPath: string): Promise<string | null> {
  if (!localPath) return null;
  return getMediaFileDriver().readUrl(localPath);
}

/**
 * Returns live SQLite media cache statistics and active disk driver.
 */
export async function getMediaCacheStats(): Promise<{
  count: number;
  totalBytes: number;
  driver: string;
}> {
  await ensureLegacyMediaMigrated();
  const db = LocalDBFactory.getAppDB();
  const rows = await db.query<{ cnt: number; total: number }>(
    `SELECT COUNT(*) AS cnt, COALESCE(SUM(size_bytes), 0) AS total
     FROM media_cache WHERE cache_key != '__idb_migrated__'`
  );
  return {
    count: Number(rows[0]?.cnt || 0),
    totalBytes: Number(rows[0]?.total || 0),
    driver: getMediaFileDriver().name,
  };
}

/**
 * Removes a single cached media item from disk, SQLite index, memory, and CacheStorage.
 */
export async function removeCachedMedia(rawUrlOrId: string): Promise<void> {
  const key = getMediaCacheKey(rawUrlOrId);
  if (!key) return;

  const memUrl = memoryBlobUrlMap.get(key);
  if (memUrl && memUrl.startsWith('blob:')) {
    try {
      URL.revokeObjectURL(memUrl);
    } catch {}
  }
  memoryBlobUrlMap.delete(key);

  try {
    const db = LocalDBFactory.getAppDB();
    const rows = await db.query<{ local_path: string }>(
      `SELECT local_path FROM media_cache WHERE cache_key = ? LIMIT 1`,
      [key]
    );
    if (rows.length > 0 && rows[0].local_path) {
      await getMediaFileDriver().deleteFile(rows[0].local_path);
    }
    await db.execute(`DELETE FROM media_cache WHERE cache_key = ?`, [key]);
  } catch {}
}

async function saveBytesToDiskAndIndex(
  key: string,
  bytes: Uint8Array,
  mimeType: string,
  tenantCode?: string
): Promise<string | null> {
  const driver = getMediaFileDriver();
  const localPath = toSafeLocalPath(key, tenantCode);
  const { folderPath, fileName } = splitLocalPath(localPath);
  const playableUrl = await driver.writeFile(localPath, bytes, mimeType);
  if (!playableUrl) return null;

  const now = Date.now();
  try {
    const db = LocalDBFactory.getAppDB();
    await db.execute(
      `INSERT OR REPLACE INTO media_cache
        (cache_key, tenant_code, local_path, folder_path, file_name, mime_type, size_bytes, created_at, last_accessed_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        key,
        tenantCode || getActiveTenant() || '',
        localPath,
        folderPath,
        fileName,
        mimeType,
        bytes.byteLength,
        now,
        now,
      ]
    );
    void evictMediaCacheIfNeeded();
  } catch (err) {
    console.warn('[mediaCache] SQLite index update failed:', err);
  }

  return playableUrl;
}

/**
 * saveBlobToMediaCache writes raw bytes directly to the runtime disk driver
 * (Tauri $APPDATA / Capacitor Directory.Data / Browser OPFS) and indexes it in SQLite.
 */
export async function saveBlobToMediaCache(rawUrlOrId: string, blob: Blob): Promise<void> {
  if (!rawUrlOrId || !blob) return;
  const key = getMediaCacheKey(rawUrlOrId);
  if (!key) return;

  await ensureLegacyMediaMigrated();

  const bytes = new Uint8Array(await blob.arrayBuffer());
  const mimeType = blob.type || 'image/jpeg';
  const diskUrl = await saveBytesToDiskAndIndex(key, bytes, mimeType);
  const playableUrl = diskUrl || URL.createObjectURL(blob);
  saveToMemoryMap(key, playableUrl);
}

/**
 * getCachedMediaUrl retrieves a playable local URL for the specified media asset:
 * 1. In-memory Map (0ms)
 * 2. Deduplicated in-flight Promise
 * 3. SQLite `media_cache` index -> Disk file (`$APPDATA` / `Directory.Data` / OPFS)
 * 4. Web CacheStorage fallback (legacy compatibility)
 * 5. Network fetch -> persist to Disk + SQLite index -> return local URL
 */
export async function getCachedMediaUrl(
  rawUrl: string,
  options?: ResolveMediaOptions
): Promise<string> {
  if (!rawUrl) return '';
  const trimmed = rawUrl.trim();
  if (trimmed.startsWith('data:') || trimmed.startsWith('blob:')) {
    return trimmed;
  }

  const key = getMediaCacheKey(trimmed);
  if (memoryBlobUrlMap.has(key)) {
    return memoryBlobUrlMap.get(key)!;
  }

  if (inFlightPromises.has(key)) {
    return inFlightPromises.get(key)!;
  }

  const task = (async (): Promise<string> => {
    try {
      await ensureLegacyMediaMigrated();

      // 1. Check SQLite index + Disk Driver (Tauri AppData / Capacitor Data / Browser OPFS)
      try {
        const db = LocalDBFactory.getAppDB();
        const rows = await db.query<{ local_path: string }>(
          `SELECT local_path FROM media_cache WHERE cache_key = ? LIMIT 1`,
          [key]
        );
        if (rows.length > 0 && rows[0].local_path) {
          const diskUrl = await getMediaFileDriver().readUrl(rows[0].local_path);
          if (diskUrl) {
            saveToMemoryMap(key, diskUrl);
            void db.execute(
              `UPDATE media_cache SET last_accessed_at = ? WHERE cache_key = ?`,
              [Date.now(), key]
            );
            return diskUrl;
          }
          // File missing on disk — clean stale SQLite row
          void db.execute(`DELETE FROM media_cache WHERE cache_key = ?`, [key]);
        }
      } catch (diskErr) {
        console.warn('[mediaCache] Disk/SQLite lookup failed:', diskErr);
      }

      // 2. Check Web CacheStorage (if previously populated)
      const fakeUrl = `https://samwad.media.local${key.startsWith('/') ? key : '/' + key}`;
      if (typeof window !== 'undefined' && 'caches' in window) {
        try {
          const cache = await caches.open(MEDIA_CACHE_NAME);
          let match = await cache.match(fakeUrl);
          if (!match && LEGACY_MEDIA_CACHE_NAME) {
            try {
              const legacyCache = await caches.open(LEGACY_MEDIA_CACHE_NAME);
              match = await legacyCache.match(fakeUrl);
            } catch {}
          }
          if (match) {
            const blob = await match.blob();
            if (blob && blob.size > 0) {
              const bytes = new Uint8Array(await blob.arrayBuffer());
              const diskUrl = await saveBytesToDiskAndIndex(
                key,
                bytes,
                blob.type || 'image/jpeg',
                options?.tenant
              );
              const playable = diskUrl || URL.createObjectURL(blob);
              saveToMemoryMap(key, playable);
              return playable;
            }
          }
        } catch (err) {
          console.warn('[mediaCache] CacheStorage lookup failed:', err);
        }
      }

      // 3. Not in local caches — Fetch once from server
      const resolved = resolveMediaUrl(rawUrl, options);
      if (!resolved) return '';

      const response = await fetch(resolved);
      if (!response.ok) {
        return resolved;
      }

      const contentType = response.headers.get('content-type') || 'image/jpeg';
      const arrayBuffer = await response.arrayBuffer();
      if (!arrayBuffer || arrayBuffer.byteLength === 0) {
        return resolved;
      }

      const bytes = new Uint8Array(arrayBuffer);
      const diskUrl = await saveBytesToDiskAndIndex(key, bytes, contentType, options?.tenant);
      const playableUrl = diskUrl || URL.createObjectURL(new Blob([bytes], { type: contentType }));
      saveToMemoryMap(key, playableUrl);
      return playableUrl;
    } catch (err) {
      console.warn('[mediaCache] Network fetch failed, falling back to resolved URL:', err);
      return resolveMediaUrl(rawUrl, options);
    } finally {
      inFlightPromises.delete(key);
    }
  })();

  inFlightPromises.set(key, task);
  return task;
}

/**
 * preloadMediaUrl downloads and caches a single media item in the background.
 */
export async function preloadMediaUrl(
  rawUrl: string,
  options?: ResolveMediaOptions
): Promise<string> {
  return getCachedMediaUrl(rawUrl, options);
}

/**
 * preloadMediaBatch preloads an array of media URLs concurrently in the background.
 */
export async function preloadMediaBatch(
  rawUrls: string[],
  options?: ResolveMediaOptions,
  concurrency: number = 4
): Promise<void> {
  const uniqueUrls = Array.from(new Set(rawUrls.filter(Boolean))).filter((url) => {
    const key = getMediaCacheKey(url);
    return !key || !memoryBlobUrlMap.has(key);
  });
  if (uniqueUrls.length === 0) return;

  let index = 0;
  const workers = Array.from({ length: Math.min(concurrency, uniqueUrls.length) }, async () => {
    while (index < uniqueUrls.length) {
      const current = uniqueUrls[index++];
      try {
        await getCachedMediaUrl(current, options);
      } catch {}
    }
  });

  await Promise.all(workers);
}

/**
 * useCachedMediaUrl is a reactive hook for components rendering images.
 */
export function useCachedMediaUrl(
  rawUrl?: string,
  options?: ResolveMediaOptions
): string {
  const trimmed = (rawUrl || '').trim();
  const isInline =
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('/assets/') ||
    trimmed.startsWith('./assets/');
  const key = isInline || !trimmed ? '' : getMediaCacheKey(trimmed);
  const resolved = isInline || !trimmed ? trimmed : resolveMediaUrl(trimmed, options);
  const initialMemory = key ? memoryBlobUrlMap.get(key) || null : null;

  // Prefer local cache (Memory -> SQLite/OPFS -> CacheStorage) before ever hitting remote network.
  // While async disk/CacheStorage lookup is in flight, keep url empty so <img> does not fire an eager prod request.
  const [url, setUrl] = useState<string>(isInline ? trimmed : initialMemory || '');

  useEffect(() => {
    if (!trimmed || isInline) {
      setUrl(trimmed);
      return;
    }

    let isMounted = true;
    const mem = key ? memoryBlobUrlMap.get(key) : null;
    if (mem) {
      setUrl(mem);
      return;
    }

    setUrl(initialMemory || '');

    getCachedMediaUrl(trimmed, options)
      .then((cached) => {
        if (isMounted) {
          setUrl(cached || resolved);
        }
      })
      .catch(() => {
        if (isMounted) {
          setUrl(resolved);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [trimmed, key, resolved, isInline]);

  if (!trimmed) return '';
  if (isInline) return trimmed;
  return url;
}

export const useCachedMedia = useCachedMediaUrl;

/**
 * clearMediaCache wipes all in-memory URLs, disk files, SQLite index, CacheStorage, and legacy IDBs.
 */
export async function clearMediaCache(): Promise<void> {
  for (const blobUrl of memoryBlobUrlMap.values()) {
    if (blobUrl.startsWith('blob:')) {
      try {
        URL.revokeObjectURL(blobUrl);
      } catch {}
    }
  }
  memoryBlobUrlMap.clear();
  memoryKeyOrder.length = 0;

  await getMediaFileDriver().clearAll();

  try {
    const db = LocalDBFactory.getAppDB();
    await db.execute(`DELETE FROM media_cache`);
  } catch {}

  if (typeof window !== 'undefined' && 'caches' in window) {
    try {
      await caches.delete(MEDIA_CACHE_NAME);
      await caches.delete(LEGACY_MEDIA_CACHE_NAME);
    } catch {}
  }

  await deleteLegacyIndexedDB(IDB_NAME);
  await deleteLegacyIndexedDB(LEGACY_IDB_NAME);
}
