import { useCallback, useEffect, useState } from 'react';
import {
  clearMediaCache,
  getCachedMediaPreviewUrl,
  getMediaCacheStats,
  listCachedMedia,
  listCachedMediaFolders,
  removeCachedMedia,
  type CachedMediaEntry,
  type CachedMediaFolder,
  type MediaCacheSortDir,
  type MediaCacheSortField,
} from '@geeksman/core-ui';

export interface MediaCacheItemWithPreview extends CachedMediaEntry {
  previewUrl?: string | null;
}

const PAGE_SIZE = 100;

export function useMediaCacheExplorer() {
  const [currentFolder, setCurrentFolder] = useState<string>('');
  const [showRecents, setShowRecents] = useState<boolean>(false);
  const [folders, setFolders] = useState<CachedMediaFolder[]>([]);
  const [items, setItems] = useState<MediaCacheItemWithPreview[]>([]);
  const [stats, setStats] = useState<{ count: number; totalBytes: number; driver: string }>({
    count: 0,
    totalBytes: 0,
    driver: 'opfs',
  });
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<MediaCacheSortField>('last_accessed_at');
  const [sortDir, setSortDir] = useState<MediaCacheSortDir>('desc');
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);

  const enrichRows = useCallback(async (rows: CachedMediaEntry[]): Promise<MediaCacheItemWithPreview[]> => {
    return Promise.all(
      rows.map(async (row) => {
        let previewUrl: string | null = null;
        if (row.mime_type.startsWith('image/')) {
          try {
            previewUrl = await getCachedMediaPreviewUrl(row.local_path);
          } catch {
            previewUrl = null;
          }
        }
        return { ...row, previewUrl };
      })
    );
  }, []);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    try {
      const q = search.trim();
      const isFlatFeed = Boolean(q) || showRecents;
      const [nextStats, nextFolders, rows] = await Promise.all([
        getMediaCacheStats(),
        isFlatFeed ? Promise.resolve([]) : listCachedMediaFolders(currentFolder),
        listCachedMedia({
          folderPath: isFlatFeed ? undefined : currentFolder,
          search: q || undefined,
          sortBy,
          sortDir,
          limit: PAGE_SIZE,
          offset: 0,
        }),
      ]);
      setStats(nextStats);
      setFolders(nextFolders);
      setHasMore(rows.length === PAGE_SIZE);
      setItems(await enrichRows(rows));
    } catch (err) {
      console.warn('[useMediaCacheExplorer] Failed to load cached media:', err);
    } finally {
      setIsLoading(false);
    }
  }, [currentFolder, showRecents, search, sortBy, sortDir, enrichRows]);

  const loadMore = useCallback(async () => {
    if (isLoading || isLoadingMore || !hasMore) return;
    setIsLoadingMore(true);
    try {
      const q = search.trim();
      const isFlatFeed = Boolean(q) || showRecents;
      const rows = await listCachedMedia({
        folderPath: isFlatFeed ? undefined : currentFolder,
        search: q || undefined,
        sortBy,
        sortDir,
        limit: PAGE_SIZE,
        offset: items.length,
      });
      setHasMore(rows.length === PAGE_SIZE);
      const enriched = await enrichRows(rows);
      setItems((prev) => {
        const seen = new Set(prev.map((p) => p.cache_key));
        return [...prev, ...enriched.filter((e) => !seen.has(e.cache_key))];
      });
    } catch (err) {
      console.warn('[useMediaCacheExplorer] Failed to load more cached media:', err);
    } finally {
      setIsLoadingMore(false);
    }
  }, [isLoading, isLoadingMore, hasMore, search, showRecents, currentFolder, sortBy, sortDir, items.length, enrichRows]);

  const navigateToFolder = useCallback((folderPath: string) => {
    setShowRecents(false);
    setCurrentFolder(folderPath);
  }, []);

  const openRecents = useCallback(() => {
    setShowRecents(true);
    setSortBy('last_accessed_at');
    setSortDir('desc');
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const removeItem = useCallback(
    async (cacheKey: string) => {
      await removeCachedMedia(cacheKey);
      await refresh();
    },
    [refresh]
  );

  const clearAll = useCallback(async () => {
    await clearMediaCache();
    setCurrentFolder('');
    await refresh();
  }, [refresh]);

  return {
    currentFolder,
    setCurrentFolder: navigateToFolder,
    showRecents,
    openRecents,
    folders,
    items,
    stats,
    search,
    setSearch,
    sortBy,
    setSortBy,
    sortDir,
    setSortDir,
    isLoading,
    isLoadingMore,
    hasMore,
    refresh,
    loadMore,
    removeItem,
    clearAll,
  };
}
