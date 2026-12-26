import { useState, useEffect } from 'react';
import { fetchCatalogueVariants, resolveMediaUrl } from '@geeksman/catalogue';

/**
 * Fetches subscription catalogue variants once and builds a map of
 * variant_id / product_id -> resolved image URL for WhatsApp chat DP avatars.
 */
export function useVariantPhotos(): Record<string, string> {
  const [photoMap, setPhotoMap] = useState<Record<string, string>>({});

  useEffect(() => {
    let cancelled = false;
    fetchCatalogueVariants({ product_type: 'subscription', limit: 200 })
      .then((list) => {
        if (cancelled || !Array.isArray(list)) return;
        const map: Record<string, string> = {};
        list.forEach((v: any) => {
          const rawImg =
            v?.image_url ||
            v?.image_paths?.[0] ||
            v?.thumbnail_url ||
            v?.product?.image_url ||
            v?.product?.image_paths?.[0] ||
            '';
          const resolved = rawImg ? resolveMediaUrl(rawImg) : '';
          if (resolved) {
            if (v?.id) map[String(v.id)] = resolved;
            const prodId = v?.product_id || v?.productId || v?.product?.id;
            if (prodId && !map[String(prodId)]) {
              map[String(prodId)] = resolved;
            }
          }
        });
        setPhotoMap(map);
      })
      .catch(() => {
        // Silent fallback to icon DP when catalogue images are unavailable
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return photoMap;
}
