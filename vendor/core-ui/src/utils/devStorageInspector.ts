import * as mediaCacheMod from './mediaCache';

const { MEDIA_CACHE_NAME, LEGACY_MEDIA_CACHE_NAME } = mediaCacheMod;

export interface OpfsFileEntry {
  path: string;
  name: string;
  size: number;
  lastModified: number;
  isSqlite: boolean;
  kind: 'db' | 'wal' | 'shm' | 'media' | 'other';
}

export interface OpfsInspectionResult {
  supported: boolean;
  files: OpfsFileEntry[];
  totalBytes: number;
  sqliteBytes: number;
  mediaBytes: number;
  storageQuota?: {
    usage: number;
    quota: number;
  };
  error?: string;
}

export interface IndexedDbInfo {
  name: string;
  version: number;
  stores: Array<{ name: string; count: number }>;
}

export interface SqliteTableInfo {
  name: string;
  type: 'table' | 'view';
  rowCount: number;
}

export interface SqliteQueryResult {
  columns: string[];
  rows: Record<string, unknown>[];
  durationMs: number;
  error?: string;
}

export interface CachedMediaEntry {
  id: string;
  key: string;
  source: 'indexeddb' | 'cachestorage' | 'opfs';
  cacheName: string;
  mimeType: string;
  size: number;
  timestamp?: number;
}

export interface MediaCacheInspectionResult {
  entries: CachedMediaEntry[];
  totalBytes: number;
  idbBytes: number;
  cacheBytes: number;
  idbCount: number;
  cacheCount: number;
  error?: string;
}

export interface ServiceWorkerInspection {
  supported: boolean;
  controllerUrl: string | null;
  registrations: Array<{
    scope: string;
    activeScript: string | null;
    waitingScript: string | null;
    installingScript: string | null;
  }>;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  let idx = 0;
  let val = bytes;
  while (val >= 1024 && idx < units.length - 1) {
    val /= 1024;
    idx += 1;
  }
  return `${val >= 10 || idx === 0 ? val.toFixed(0) : val.toFixed(2)} ${units[idx]}`;
}

function classifyOpfsFile(path: string, name: string): { isSqlite: boolean; kind: OpfsFileEntry['kind'] } {
  const lower = name.toLowerCase();
  if (lower.endsWith('.db') || lower.endsWith('.sqlite') || lower.endsWith('.sqlite3')) {
    return { isSqlite: true, kind: 'db' };
  }
  if (lower.endsWith('-wal') || lower.endsWith('.wal')) {
    return { isSqlite: true, kind: 'wal' };
  }
  if (lower.endsWith('-shm') || lower.endsWith('.shm')) {
    return { isSqlite: true, kind: 'shm' };
  }
  if (
    path.toLowerCase().includes('media') ||
    /\.(png|jpe?g|webp|gif|svg|mp4|webm|pdf|mp3|ogg|wav)$/i.test(lower)
  ) {
    return { isSqlite: false, kind: 'media' };
  }
  return { isSqlite: false, kind: 'other' };
}

async function walkOpfsDirectory(
  dirHandle: FileSystemDirectoryHandle,
  prefix: string,
  out: OpfsFileEntry[]
): Promise<void> {
  const iter = (dirHandle as any).entries?.();
  if (!iter) return;
  for await (const [name, handle] of iter as AsyncIterable<[string, FileSystemHandle]>) {
    const fullPath = prefix ? `${prefix}/${name}` : name;
    if (handle.kind === 'directory') {
      await walkOpfsDirectory(handle as FileSystemDirectoryHandle, fullPath, out);
    } else if (handle.kind === 'file') {
      try {
        const file = await (handle as FileSystemFileHandle).getFile();
        const { isSqlite, kind } = classifyOpfsFile(fullPath, name);
        out.push({
          path: fullPath,
          name,
          size: file.size,
          lastModified: file.lastModified,
          isSqlite,
          kind,
        });
      } catch {
        const { isSqlite, kind } = classifyOpfsFile(fullPath, name);
        out.push({
          path: fullPath,
          name,
          size: 0,
          lastModified: 0,
          isSqlite,
          kind,
        });
      }
    }
  }
}

export async function inspectOpfsFiles(): Promise<OpfsInspectionResult> {
  const result: OpfsInspectionResult = {
    supported: typeof navigator !== 'undefined' && Boolean(navigator.storage?.getDirectory),
    files: [],
    totalBytes: 0,
    sqliteBytes: 0,
    mediaBytes: 0,
  };

  if (typeof navigator !== 'undefined' && navigator.storage?.estimate) {
    try {
      const est = await navigator.storage.estimate();
      result.storageQuota = {
        usage: est.usage || 0,
        quota: est.quota || 0,
      };
    } catch {
      // Ignore estimate errors
    }
  }

  if (!result.supported) {
    return result;
  }

  try {
    const root = await navigator.storage.getDirectory();
    await walkOpfsDirectory(root, '', result.files);
    result.files.sort((a, b) => b.size - a.size);
    for (const f of result.files) {
      result.totalBytes += f.size;
      if (f.isSqlite) result.sqliteBytes += f.size;
      if (f.kind === 'media') result.mediaBytes += f.size;
    }
  } catch (err: any) {
    result.error = err?.message || 'Unable to inspect OPFS directory';
  }

  return result;
}

export async function inspectIndexedDBs(): Promise<IndexedDbInfo[]> {
  if (typeof window === 'undefined' || !window.indexedDB) return [];
  const listFn = (window.indexedDB as any).databases;
  if (typeof listFn !== 'function') return [];

  try {
    const dbs: Array<{ name?: string; version?: number }> = await listFn.call(window.indexedDB);
    const results: IndexedDbInfo[] = [];

    for (const dbMeta of dbs) {
      if (!dbMeta.name) continue;
      const info: IndexedDbInfo = {
        name: dbMeta.name,
        version: dbMeta.version || 1,
        stores: [],
      };
      try {
        const db = await new Promise<IDBDatabase>((resolve, reject) => {
          const req = window.indexedDB.open(dbMeta.name!);
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => reject(req.error);
          req.onblocked = () => reject(new Error('IndexedDB blocked'));
        });
        const storeNames = Array.from(db.objectStoreNames);
        for (const storeName of storeNames) {
          try {
            const count = await new Promise<number>((resolve) => {
              const tx = db.transaction(storeName, 'readonly');
              const req = tx.objectStore(storeName).count();
              req.onsuccess = () => resolve(req.result || 0);
              req.onerror = () => resolve(0);
            });
            info.stores.push({ name: storeName, count });
          } catch {
            info.stores.push({ name: storeName, count: 0 });
          }
        }
        db.close();
      } catch {
        // Ignore locked/unreadable DB
      }
      results.push(info);
    }

    return results;
  } catch {
    return [];
  }
}

type PromiserFn = (type: string, args?: Record<string, unknown>) => Promise<any>;
let cachedPromiser: PromiserFn | null = null;

async function getSqlitePromiser(): Promise<PromiserFn> {
  if (cachedPromiser) return cachedPromiser;
  const mod = await import('@sqlite.org/sqlite-wasm' as string);
  const factory = (mod as any).sqlite3Worker1Promiser || (mod as any).default?.sqlite3Worker1Promiser;
  if (typeof factory !== 'function') {
    throw new Error('@sqlite.org/sqlite-wasm sqlite3Worker1Promiser is not available in this bundle');
  }
  const promiser: PromiserFn = await new Promise((resolve, reject) => {
    const p = factory({
      onready: () => resolve(p),
      onerror: (err: any) => reject(err instanceof Error ? err : new Error(String(err))),
    });
  });
  cachedPromiser = promiser;
  return promiser;
}

export async function listOpfsSqliteTables(opfsPath: string): Promise<{ tables: SqliteTableInfo[]; error?: string }> {
  try {
    const promiser = await getSqlitePromiser();
    const uri = `file:${opfsPath.startsWith('/') ? opfsPath : `/${opfsPath}`}?vfs=opfs`;
    const openRes = await promiser('open', { filename: uri });
    const dbId = openRes?.dbId;
    try {
      const masterRows: Array<{ name: string; type: 'table' | 'view' }> = [];
      await promiser('exec', {
        dbId,
        sql: "SELECT name, type FROM sqlite_master WHERE type IN ('table', 'view') AND name NOT LIKE 'sqlite_%' ORDER BY name",
        rowMode: 'object',
        callback: (ev: any) => {
          if (ev?.row) masterRows.push(ev.row);
        },
      });

      const tables: SqliteTableInfo[] = [];
      for (const tbl of masterRows) {
        let rowCount = 0;
        try {
          const safeName = tbl.name.replace(/"/g, '""');
          await promiser('exec', {
            dbId,
            sql: `SELECT COUNT(*) AS cnt FROM "${safeName}"`,
            rowMode: 'object',
            callback: (ev: any) => {
              if (ev?.row && typeof ev.row.cnt === 'number') {
                rowCount = ev.row.cnt;
              }
            },
          });
        } catch {
          rowCount = -1;
        }
        tables.push({ name: tbl.name, type: tbl.type, rowCount });
      }
      return { tables };
    } finally {
      if (dbId) {
        await promiser('close', { dbId }).catch(() => {});
      }
    }
  } catch (err: any) {
    return { tables: [], error: err?.message || 'Failed to open SQLite OPFS file' };
  }
}

export async function runOpfsSqliteQuery(opfsPath: string, sql: string): Promise<SqliteQueryResult> {
  const start = performance.now();
  try {
    const promiser = await getSqlitePromiser();
    const uri = `file:${opfsPath.startsWith('/') ? opfsPath : `/${opfsPath}`}?vfs=opfs`;
    const openRes = await promiser('open', { filename: uri });
    const dbId = openRes?.dbId;
    try {
      const rows: Record<string, unknown>[] = [];
      let columns: string[] = [];
      await promiser('exec', {
        dbId,
        sql,
        rowMode: 'object',
        columnNames: columns,
        callback: (ev: any) => {
          if (ev?.columnNames && columns.length === 0) {
            columns = ev.columnNames;
          }
          if (ev?.row) {
            rows.push(ev.row);
            if (columns.length === 0) {
              columns = Object.keys(ev.row);
            }
          }
        },
      });
      return {
        columns,
        rows: rows.slice(0, 200),
        durationMs: Math.round(performance.now() - start),
      };
    } finally {
      if (dbId) {
        await promiser('close', { dbId }).catch(() => {});
      }
    }
  } catch (err: any) {
    return {
      columns: [],
      rows: [],
      durationMs: Math.round(performance.now() - start),
      error: err?.message || 'Query execution failed',
    };
  }
}

export async function inspectMediaCache(): Promise<MediaCacheInspectionResult> {
  const entries: CachedMediaEntry[] = [];
  let idbBytes = 0;
  let cacheBytes = 0;
  let idbCount = 0;
  let cacheCount = 0;

  // 0. Reuse Samwad/core-ui OPFS MediaCache driver if available in this build
  const listCachedMediaFn = (mediaCacheMod as any).listCachedMedia;
  if (typeof listCachedMediaFn === 'function') {
    try {
      const opfsItems: any[] = await listCachedMediaFn({ limit: 200, offset: 0 });
      for (const item of opfsItems) {
        const size = Number(item?.size_bytes || item?.size || 0);
        idbBytes += size;
        idbCount += 1;
        entries.push({
          id: `opfs-media:${item.cache_key || item.local_path}`,
          key: String(item.cache_key || item.local_path || ''),
          source: 'indexeddb',
          cacheName: 'OPFS MediaCache',
          mimeType: item.mime_type || 'application/octet-stream',
          size,
          timestamp: item.last_accessed_at,
        });
      }
    } catch {
      // Fallback to IDB/CacheStorage below
    }
  }

  // 1. Inspect GeeksmanMediaCacheDB in IndexedDB
  if (typeof window !== 'undefined' && window.indexedDB) {
    try {
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const req = window.indexedDB.open('GeeksmanMediaCacheDB', 1);
        req.onupgradeneeded = () => {
          if (!req.result.objectStoreNames.contains('media_items')) {
            req.result.createObjectStore('media_items', { keyPath: 'key' });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });

      if (db.objectStoreNames.contains('media_items')) {
        const items = await new Promise<any[]>((resolve) => {
          const tx = db.transaction('media_items', 'readonly');
          const req = tx.objectStore('media_items').getAll();
          req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
          req.onerror = () => resolve([]);
        });

        for (const item of items) {
          const size = item?.blob?.size || item?.size || 0;
          const mimeType = item?.blob?.type || item?.mimeType || 'application/octet-stream';
          idbBytes += size;
          idbCount += 1;
          entries.push({
            id: `idb:${item.key}`,
            key: String(item.key || ''),
            source: 'indexeddb',
            cacheName: 'GeeksmanMediaCacheDB',
            mimeType,
            size,
            timestamp: item.lastAccessedAt || item.createdAt,
          });
        }
      }
      db.close();
    } catch {
      // Ignore if IDB unavailable
    }
  }

  // 2. Inspect CacheStorage buckets
  if (typeof window !== 'undefined' && 'caches' in window) {
    try {
      const cacheNames = await caches.keys();
      const targetNames = cacheNames.length > 0 ? cacheNames : [MEDIA_CACHE_NAME, LEGACY_MEDIA_CACHE_NAME];
      for (const cacheName of targetNames) {
        try {
          const cache = await caches.open(cacheName);
          const requests = await cache.keys();
          for (const req of requests) {
            const resp = await cache.match(req);
            let size = 0;
            let mimeType = 'application/octet-stream';
            if (resp) {
              mimeType = resp.headers.get('content-type') || mimeType;
              const contentLen = Number(resp.headers.get('content-length') || 0);
              if (contentLen > 0) {
                size = contentLen;
              } else {
                try {
                  const blob = await resp.clone().blob();
                  size = blob.size;
                  if (blob.type) mimeType = blob.type;
                } catch {
                  size = 0;
                }
              }
            }
            cacheBytes += size;
            cacheCount += 1;
            entries.push({
              id: `cache:${cacheName}:${req.url}`,
              key: req.url,
              source: 'cachestorage',
              cacheName,
              mimeType,
              size,
            });
          }
        } catch {
          // Ignore single cache errors
        }
      }
    } catch {
      // Ignore CacheStorage unavailable
    }
  }

  // 3. Inspect OPFS media_cache files (e.g. .webp, .png, .jpg)
  if (typeof navigator !== 'undefined' && navigator.storage?.getDirectory) {
    try {
      const opfsRes = await inspectOpfsFiles();
      for (const f of opfsRes.files) {
        if (f.kind !== 'media') continue;
        const lower = f.name.toLowerCase();
        let mimeType = 'application/octet-stream';
        if (lower.endsWith('.webp')) mimeType = 'image/webp';
        else if (lower.endsWith('.png')) mimeType = 'image/png';
        else if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) mimeType = 'image/jpeg';
        else if (lower.endsWith('.gif')) mimeType = 'image/gif';
        else if (lower.endsWith('.svg')) mimeType = 'image/svg+xml';
        else if (lower.endsWith('.mp4')) mimeType = 'video/mp4';
        else if (lower.endsWith('.webm')) mimeType = 'video/webm';
        else if (lower.endsWith('.pdf')) mimeType = 'application/pdf';
        cacheBytes += f.size;
        cacheCount += 1;
        entries.push({
          id: `opfs:${f.path}`,
          key: f.path,
          source: 'opfs',
          cacheName: 'OPFS',
          mimeType,
          size: f.size,
          timestamp: f.lastModified,
        });
      }
    } catch {
      // Ignore OPFS unavailable
    }
  }

  entries.sort((a, b) => b.size - a.size);
  return {
    entries,
    totalBytes: idbBytes + cacheBytes,
    idbBytes,
    cacheBytes,
    idbCount,
    cacheCount,
  };
}

export async function deleteMediaCacheItem(entry: CachedMediaEntry): Promise<void> {
  if (entry.source === 'indexeddb' && typeof window !== 'undefined' && window.indexedDB) {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const req = window.indexedDB.open('GeeksmanMediaCacheDB', 1);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    if (db.objectStoreNames.contains('media_items')) {
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction('media_items', 'readwrite');
        const req = tx.objectStore('media_items').delete(entry.key);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
    }
    db.close();
  } else if (entry.source === 'cachestorage' && typeof window !== 'undefined' && 'caches' in window) {
    const cache = await caches.open(entry.cacheName);
    await cache.delete(entry.key);
  } else if (entry.source === 'opfs' && typeof navigator !== 'undefined' && navigator.storage?.getDirectory) {
    const parts = entry.key.split('/').filter(Boolean);
    if (parts.length > 0) {
      let dir = await navigator.storage.getDirectory();
      for (let i = 0; i < parts.length - 1; i++) {
        dir = await dir.getDirectoryHandle(parts[i]);
      }
      await dir.removeEntry(parts[parts.length - 1]);
    }
  }
}

export async function getMediaCachePreviewUrl(entry: CachedMediaEntry): Promise<string | null> {
  try {
    if (entry.source === 'indexeddb' && typeof window !== 'undefined' && window.indexedDB) {
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const req = window.indexedDB.open('GeeksmanMediaCacheDB', 1);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
      const record = await new Promise<any>((resolve) => {
        const tx = db.transaction('media_items', 'readonly');
        const req = tx.objectStore('media_items').get(entry.key);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      });
      db.close();
      if (record?.blob instanceof Blob) {
        return URL.createObjectURL(record.blob);
      }
    } else if (entry.source === 'cachestorage' && typeof window !== 'undefined' && 'caches' in window) {
      const cache = await caches.open(entry.cacheName);
      const resp = await cache.match(entry.key);
      if (resp) {
        const blob = await resp.blob();
        return URL.createObjectURL(blob);
      }
    } else if (entry.source === 'opfs' && typeof navigator !== 'undefined' && navigator.storage?.getDirectory) {
      const parts = entry.key.split('/').filter(Boolean);
      if (parts.length > 0) {
        let dir = await navigator.storage.getDirectory();
        for (let i = 0; i < parts.length - 1; i++) {
          dir = await dir.getDirectoryHandle(parts[i]);
        }
        const fh = await dir.getFileHandle(parts[parts.length - 1]);
        const file = await fh.getFile();
        const blob = file.type ? file : new Blob([file], { type: entry.mimeType || 'image/webp' });
        return URL.createObjectURL(blob);
      }
    }
  } catch {
    return null;
  }
  return null;
}

export async function inspectServiceWorkers(): Promise<ServiceWorkerInspection> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
    return { supported: false, controllerUrl: null, registrations: [] };
  }
  try {
    const regs = await navigator.serviceWorker.getRegistrations();
    return {
      supported: true,
      controllerUrl: navigator.serviceWorker.controller?.scriptURL || null,
      registrations: regs.map((r) => ({
        scope: r.scope,
        activeScript: r.active?.scriptURL || null,
        waitingScript: r.waiting?.scriptURL || null,
        installingScript: r.installing?.scriptURL || null,
      })),
    };
  } catch {
    return { supported: true, controllerUrl: null, registrations: [] };
  }
}
