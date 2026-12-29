export interface ExportProgress {
  fetched: number;
  total?: number;
  page: number;
}

type ExportProgressListener = (progress: ExportProgress | null) => void;
const progressListeners = new Set<ExportProgressListener>();

export function subscribeExportProgress(listener: ExportProgressListener): () => void {
  progressListeners.add(listener);
  return () => {
    progressListeners.delete(listener);
  };
}

function emitExportProgress(progress: ExportProgress | null) {
  progressListeners.forEach((listener) => {
    try {
      listener(progress);
    } catch {
      // Ignore listener errors so export never aborts on UI callback failure
    }
  });
}

/**
 * Fetches all pages from a paginated backend endpoint while preserving active filters.
 * Continues until `total` items are collected (when provided) or an incomplete/empty page is returned.
 * Emits live page/row progress to subscribed DataTable instances and optional `onProgress` callback.
 */
export async function fetchAllPaginated<T = any>(
  fetchPage: (page: number, limit: number) => Promise<{ items: T[]; total?: number }>,
  pageSize = 200,
  maxRows = 50000,
  onProgress?: (progress: ExportProgress) => void
): Promise<T[]> {
  const all: T[] = [];
  let page = 1;
  try {
    while (all.length < maxRows) {
      const { items, total } = await fetchPage(page, pageSize);
      if (!items || items.length === 0) {
        break;
      }
      all.push(...items);
      const progress: ExportProgress = { fetched: all.length, total, page };
      emitExportProgress(progress);
      onProgress?.(progress);
      if (total !== undefined) {
        if (all.length >= total) {
          break;
        }
      } else if (items.length < pageSize) {
        break;
      }
      page++;
    }
    return all;
  } finally {
    emitExportProgress(null);
  }
}
