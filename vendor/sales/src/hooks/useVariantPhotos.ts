import { useState, useEffect } from 'react';
import { fetchCatalogueVariants, useCatalogue, resolveMediaUrl } from '@geeksman/catalogue';
import { useOrganisations } from '@geeksman/contacts';

function extractImageCandidate(obj: any): string {
  if (!obj) return '';
  if (typeof obj === 'string') return obj;
  const direct =
    obj.image_url ||
    obj.thumbnail_url ||
    obj.thumbnail ||
    obj.logo_url ||
    obj.logo ||
    (Array.isArray(obj.image_paths) && obj.image_paths[0]) ||
    (Array.isArray(obj.media_paths) && obj.media_paths[0]) ||
    (Array.isArray(obj.images) && (typeof obj.images[0] === 'string' ? obj.images[0] : obj.images[0]?.url || obj.images[0]?.path)) ||
    '';
  return direct ? String(direct) : '';
}

function normalizeNameKey(name?: string): string {
  return (name || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
}

/**
 * Fetches catalogue products & variants plus customer organisations and builds
 * a lookup map keyed by variant_id, product_id, normalized plan/variant name,
 * and `org:<customer_id>` so every subscription row resolves its variant/product
 * photo (or customer organisation logo) for the WhatsApp DP.
 */
export function useVariantPhotos(): Record<string, string> {
  const [photoMap, setPhotoMap] = useState<Record<string, string>>({});
  const { fetchProducts } = useCatalogue({ limit: 200 });
  const { organisations } = useOrganisations({ limit: 500 });

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetchProducts('', 1, false).catch(() => []),
      fetchCatalogueVariants({ limit: 200 }).catch(() => null),
    ]).then(([productsList, variantsRes]) => {
      if (cancelled) return;
      const map: Record<string, string> = {};

      const addEntry = (key: string | undefined, url: string) => {
        if (key && url && !map[key]) {
          map[key] = url;
        }
      };

      // 1. Index from /catalogue/products (includes nested variants & image_paths)
      const products = Array.isArray(productsList) ? productsList : [];
      products.forEach((p: any) => {
        const prodImgRaw = extractImageCandidate(p);
        const prodImg = prodImgRaw ? resolveMediaUrl(prodImgRaw) : '';
        if (prodImg) {
          addEntry(String(p.id), prodImg);
          if (p.variant_id) addEntry(String(p.variant_id), prodImg);
          if (p.name) addEntry(`name:${normalizeNameKey(p.name)}`, prodImg);
        }

        const nestedVariants = Array.isArray(p.variants) ? p.variants : Array.isArray(p.Variants) ? p.Variants : [];
        nestedVariants.forEach((v: any) => {
          const vImgRaw = extractImageCandidate(v) || prodImgRaw;
          const vImg = vImgRaw ? resolveMediaUrl(vImgRaw) : '';
          if (!vImg) return;
          if (v?.id) addEntry(String(v.id), vImg);
          if (v?.variant_id) addEntry(String(v.variant_id), vImg);
          if (v?.name) addEntry(`name:${normalizeNameKey(v.name)}`, vImg);
          if (p?.name && v?.name) {
            addEntry(`name:${normalizeNameKey(`${p.name} ${v.name}`)}`, vImg);
          }
        });
      });

      // 2. Supplement from /catalogue/variants
      if (variantsRes) {
        const raw = variantsRes?.data?.data ?? variantsRes?.data ?? variantsRes?.items ?? variantsRes;
        const vList = Array.isArray(raw) ? raw : [];
        vList.forEach((v: any) => {
          const rawImg = extractImageCandidate(v) || extractImageCandidate(v?.product);
          const resolved = rawImg ? resolveMediaUrl(rawImg) : '';
          if (!resolved) return;
          if (v?.id) addEntry(String(v.id), resolved);
          if (v?.variant_id) addEntry(String(v.variant_id), resolved);
          const prodId = v?.product_id || v?.productId || v?.product?.id;
          if (prodId) addEntry(String(prodId), resolved);
          if (v?.name) addEntry(`name:${normalizeNameKey(v.name)}`, resolved);
        });
      }

      // 3. Index customer organisation logos as fallback DP
      (Array.isArray(organisations) ? organisations : []).forEach((org: any) => {
        const rawLogo = extractImageCandidate(org);
        const resolved = rawLogo ? resolveMediaUrl(rawLogo) : '';
        if (resolved && org?.id) {
          addEntry(`org:${String(org.id)}`, resolved);
        }
      });

      setPhotoMap(map);
    });

    return () => {
      cancelled = true;
    };
  }, [fetchProducts, organisations]);

  return photoMap;
}
