/**
 * Runtime-aware local file storage driver for cached media assets.
 *
 * - Tauri Desktop: stores raw files under `$APPDATA/media_cache/...` via `plugin:fs`
 *   and serves them via `convertFileSrc` (zero Blob reconstruction).
 * - Capacitor Android/iOS: stores raw files under `Directory.Data/media_cache/...`
 *   via `Capacitor.Plugins.Filesystem` and serves via `Capacitor.convertFileSrc`.
 * - Browser Web: stores raw files in OPFS (`/media_cache/...` via `navigator.storage.getDirectory()`)
 *   and reads disk-backed `File` handles via `URL.createObjectURL(file)`.
 */

export type MediaDriverName = 'tauri' | 'capacitor' | 'opfs' | 'none';

export interface MediaFileDriver {
  readonly name: MediaDriverName;
  writeFile(relPath: string, bytes: Uint8Array, mimeType?: string): Promise<string | null>;
  readUrl(relPath: string): Promise<string | null>;
  deleteFile(relPath: string): Promise<void>;
  clearAll(): Promise<void>;
}

const ROOT_DIR = 'media_cache';

function normalizeRelPath(relPath: string): string {
  return relPath.replace(/^\/+/, '').replace(/\.\./g, '_');
}

function uint8ToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

// ---------------------------------------------------------------------------
// 1. OPFS Driver (Browser Web & Fallback)
// ---------------------------------------------------------------------------
export class OpfsMediaFileDriver implements MediaFileDriver {
  readonly name: MediaDriverName = 'opfs';

  static isAvailable(): boolean {
    return (
      typeof navigator !== 'undefined' &&
      typeof navigator.storage?.getDirectory === 'function'
    );
  }

  private async getRootDir(create = true): Promise<FileSystemDirectoryHandle> {
    const root = await navigator.storage.getDirectory();
    return root.getDirectoryHandle(ROOT_DIR, { create });
  }

  private async resolveParentDir(
    relPath: string,
    create: boolean
  ): Promise<{ dir: FileSystemDirectoryHandle; fileName: string }> {
    const parts = normalizeRelPath(relPath).split('/').filter(Boolean);
    const fileName = parts.pop() || 'file';
    let dir = await this.getRootDir(create);
    for (const part of parts) {
      dir = await dir.getDirectoryHandle(part, { create });
    }
    return { dir, fileName };
  }

  async writeFile(relPath: string, bytes: Uint8Array, mimeType?: string): Promise<string | null> {
    if (!OpfsMediaFileDriver.isAvailable()) return null;
    try {
      const { dir, fileName } = await this.resolveParentDir(relPath, true);
      const handle = await dir.getFileHandle(fileName, { create: true });
      const writable = await handle.createWritable();
      await writable.write(bytes as unknown as BufferSource);
      await writable.close();
      const file = await handle.getFile();
      const typedFile = mimeType && !file.type ? new File([file], fileName, { type: mimeType }) : file;
      return URL.createObjectURL(typedFile);
    } catch {
      return null;
    }
  }

  async readUrl(relPath: string): Promise<string | null> {
    if (!OpfsMediaFileDriver.isAvailable()) return null;
    try {
      const { dir, fileName } = await this.resolveParentDir(relPath, false);
      const handle = await dir.getFileHandle(fileName, { create: false });
      const file = await handle.getFile();
      if (!file || file.size === 0) return null;
      return URL.createObjectURL(file);
    } catch {
      return null;
    }
  }

  async deleteFile(relPath: string): Promise<void> {
    if (!OpfsMediaFileDriver.isAvailable()) return;
    try {
      const { dir, fileName } = await this.resolveParentDir(relPath, false);
      await dir.removeEntry(fileName);
    } catch {
      // Ignore missing files
    }
  }

  async clearAll(): Promise<void> {
    if (!OpfsMediaFileDriver.isAvailable()) return;
    try {
      const root = await navigator.storage.getDirectory();
      await root.removeEntry(ROOT_DIR, { recursive: true });
    } catch {
      // Ignore if directory does not exist
    }
  }
}

// ---------------------------------------------------------------------------
// 2. Capacitor Native Filesystem Driver (Android / iOS APK)
// ---------------------------------------------------------------------------
export class CapacitorMediaFileDriver implements MediaFileDriver {
  readonly name: MediaDriverName = 'capacitor';
  private fallback = new OpfsMediaFileDriver();

  static isAvailable(): boolean {
    if (typeof window === 'undefined') return false;
    const cap = (window as any).Capacitor;
    return Boolean(
      cap?.isNativePlatform?.() &&
      cap?.Plugins?.Filesystem &&
      typeof cap?.convertFileSrc === 'function'
    );
  }

  private get fs(): any {
    return (window as any).Capacitor?.Plugins?.Filesystem;
  }

  private get fullRelPathPrefix(): string {
    return ROOT_DIR;
  }

  async writeFile(relPath: string, bytes: Uint8Array, mimeType?: string): Promise<string | null> {
    if (!CapacitorMediaFileDriver.isAvailable()) {
      return this.fallback.writeFile(relPath, bytes, mimeType);
    }
    try {
      const path = `${this.fullRelPathPrefix}/${normalizeRelPath(relPath)}`;
      const res = await this.fs.writeFile({
        path,
        data: uint8ToBase64(bytes),
        directory: 'DATA',
        recursive: true,
      });
      const uri = res?.uri;
      if (uri) {
        return (window as any).Capacitor.convertFileSrc(uri);
      }
      return await this.readUrl(relPath);
    } catch {
      return this.fallback.writeFile(relPath, bytes, mimeType);
    }
  }

  async readUrl(relPath: string): Promise<string | null> {
    if (!CapacitorMediaFileDriver.isAvailable()) {
      return this.fallback.readUrl(relPath);
    }
    try {
      const path = `${this.fullRelPathPrefix}/${normalizeRelPath(relPath)}`;
      await this.fs.stat({ path, directory: 'DATA' });
      const uriRes = await this.fs.getUri({ path, directory: 'DATA' });
      if (uriRes?.uri) {
        return (window as any).Capacitor.convertFileSrc(uriRes.uri);
      }
      return null;
    } catch {
      return this.fallback.readUrl(relPath);
    }
  }

  async deleteFile(relPath: string): Promise<void> {
    if (!CapacitorMediaFileDriver.isAvailable()) {
      return this.fallback.deleteFile(relPath);
    }
    try {
      const path = `${this.fullRelPathPrefix}/${normalizeRelPath(relPath)}`;
      await this.fs.deleteFile({ path, directory: 'DATA' });
    } catch {
      await this.fallback.deleteFile(relPath);
    }
  }

  async clearAll(): Promise<void> {
    if (CapacitorMediaFileDriver.isAvailable()) {
      try {
        await this.fs.rmdir({ path: this.fullRelPathPrefix, directory: 'DATA', recursive: true });
      } catch {}
    }
    await this.fallback.clearAll();
  }
}

// ---------------------------------------------------------------------------
// 3. Tauri Desktop Filesystem Driver ($APPDATA/media_cache)
// ---------------------------------------------------------------------------
export class TauriMediaFileDriver implements MediaFileDriver {
  readonly name: MediaDriverName = 'tauri';
  private fallback = new OpfsMediaFileDriver();
  private appDataDirPromise: Promise<string | null> | null = null;

  static isAvailable(): boolean {
    if (typeof window === 'undefined') return false;
    const tauri = (window as any).__TAURI_INTERNALS__;
    return Boolean(tauri && typeof tauri.invoke === 'function');
  }

  private async getAppDataDir(): Promise<string | null> {
    if (!this.appDataDirPromise) {
      this.appDataDirPromise = (async () => {
        try {
          const invoke = (window as any).__TAURI_INTERNALS__?.invoke;
          if (!invoke) return null;
          const dir = await invoke('plugin:path|resolve_directory', { directory: 'AppData' });
          return typeof dir === 'string' ? dir.replace(/\/+$/, '') : null;
        } catch {
          return null;
        }
      })();
    }
    return this.appDataDirPromise;
  }

  private toAssetUrl(absPath: string): string {
    const tauri = (window as any).__TAURI_INTERNALS__;
    if (typeof tauri?.convertFileSrc === 'function') {
      return tauri.convertFileSrc(absPath, 'asset');
    }
    return `https://asset.localhost/${encodeURIComponent(absPath)}`;
  }

  async writeFile(relPath: string, bytes: Uint8Array, mimeType?: string): Promise<string | null> {
    const appData = await this.getAppDataDir();
    const invoke = (window as any).__TAURI_INTERNALS__?.invoke;
    if (!appData || !invoke) {
      return this.fallback.writeFile(relPath, bytes, mimeType);
    }
    try {
      const clean = normalizeRelPath(relPath);
      const absPath = `${appData}/${ROOT_DIR}/${clean}`;
      const parentDir = absPath.slice(0, absPath.lastIndexOf('/'));
      await invoke('plugin:fs|mkdir', { path: parentDir, options: { recursive: true } });
      await invoke('plugin:fs|write_file', bytes, { headers: { path: encodeURIComponent(absPath) } });
      return this.toAssetUrl(absPath);
    } catch {
      return this.fallback.writeFile(relPath, bytes, mimeType);
    }
  }

  async readUrl(relPath: string): Promise<string | null> {
    const appData = await this.getAppDataDir();
    const invoke = (window as any).__TAURI_INTERNALS__?.invoke;
    if (!appData || !invoke) {
      return this.fallback.readUrl(relPath);
    }
    try {
      const absPath = `${appData}/${ROOT_DIR}/${normalizeRelPath(relPath)}`;
      const exists = await invoke('plugin:fs|exists', { path: absPath });
      if (exists) {
        return this.toAssetUrl(absPath);
      }
      return this.fallback.readUrl(relPath);
    } catch {
      return this.fallback.readUrl(relPath);
    }
  }

  async deleteFile(relPath: string): Promise<void> {
    const appData = await this.getAppDataDir();
    const invoke = (window as any).__TAURI_INTERNALS__?.invoke;
    if (appData && invoke) {
      try {
        const absPath = `${appData}/${ROOT_DIR}/${normalizeRelPath(relPath)}`;
        await invoke('plugin:fs|remove', { path: absPath });
      } catch {}
    }
    await this.fallback.deleteFile(relPath);
  }

  async clearAll(): Promise<void> {
    const appData = await this.getAppDataDir();
    const invoke = (window as any).__TAURI_INTERNALS__?.invoke;
    if (appData && invoke) {
      try {
        await invoke('plugin:fs|remove', {
          path: `${appData}/${ROOT_DIR}`,
          options: { recursive: true },
        });
      } catch {}
    }
    await this.fallback.clearAll();
  }
}

// ---------------------------------------------------------------------------
// Driver Selector Singleton
// ---------------------------------------------------------------------------
let cachedDriver: MediaFileDriver | null = null;

export function getMediaFileDriver(): MediaFileDriver {
  if (cachedDriver) return cachedDriver;
  if (TauriMediaFileDriver.isAvailable()) {
    cachedDriver = new TauriMediaFileDriver();
  } else if (CapacitorMediaFileDriver.isAvailable()) {
    cachedDriver = new CapacitorMediaFileDriver();
  } else if (OpfsMediaFileDriver.isAvailable()) {
    cachedDriver = new OpfsMediaFileDriver();
  } else {
    cachedDriver = {
      name: 'none',
      writeFile: async () => null,
      readUrl: async () => null,
      deleteFile: async () => {},
      clearAll: async () => {},
    };
  }
  return cachedDriver;
}
