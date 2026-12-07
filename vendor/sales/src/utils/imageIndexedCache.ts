/**
 * Media & Image Persistent Cache Utility
 * Leverages the browser's Cache API (falling back to memory) to ensure product and
 * variant images are not repeatedly requested across renders.
 */

const CACHE_NAME = 'geeksman-media-cache-v1';

export const getCachedImageUrl = async (url: string): Promise<string> => {
  if (!url || typeof window === 'undefined' || !('caches' in window)) {
    return url;
  }

  try {
    const cache = await caches.open(CACHE_NAME);
    const cachedResponse = await cache.match(url);

    if (cachedResponse) {
      const blob = await cachedResponse.blob();
      return URL.createObjectURL(blob);
    }

    // Fetch and store in cache
    const response = await fetch(url, { mode: 'cors' });
    if (response.ok) {
      await cache.put(url, response.clone());
      const blob = await response.blob();
      return URL.createObjectURL(blob);
    }
  } catch (err) {
    // Silently fallback to original URL on network/CORS failure
  }

  return url;
};

export const clearMediaCache = async (): Promise<boolean> => {
  if (typeof window !== 'undefined' && 'caches' in window) {
    try {
      return await caches.delete(CACHE_NAME);
    } catch (e) {
      return false;
    }
  }
  return false;
};
