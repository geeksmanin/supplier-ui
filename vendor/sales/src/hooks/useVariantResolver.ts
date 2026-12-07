import { useCallback } from 'react';
import { apiClient } from '@geeksman/core-ui';

export interface LineToResolve {
  id?: string | number;
  variant_id?: string;
  sku?: string;
  product_name_snapshot?: string;
}

export function useVariantResolver() {
  const resolveVariants = useCallback(async (linesToResolve: LineToResolve[]) => {
    const results = await Promise.allSettled(
      linesToResolve.map(async (line) => {
        if (line.variant_id && line.variant_id !== '0' && line.variant_id !== 'undefined') {
          try {
            const vRes = await apiClient.get(`/catalogue/variants/${line.variant_id}`);
            const vData = vRes.data?.data || vRes.data;
            if (vData) return { line, variant: vData };
          } catch {}
        }
        if (line.sku) {
          try {
            const sRes = await apiClient.get('/catalogue/variants', { params: { search: line.sku, limit: 5 } });
            const list = sRes.data?.data || sRes.data || [];
            const matched = Array.isArray(list) ? list.find((v: any) => String(v.sku_code || v.sku) === String(line.sku)) : null;
            if (matched) return { line, variant: matched };
          } catch {}
        }
        return null;
      })
    );

    const resolvedVariants: any[] = [];
    const nameMap: Record<string, string> = {};

    results.forEach(r => {
      if (r.status === 'fulfilled' && r.value) {
        const { line, variant } = r.value;
        resolvedVariants.push(variant);
        const pName = variant.product?.name || variant.product_name || variant.name;
        if (pName) {
          if (line.id) nameMap[String(line.id)] = pName;
          if (line.variant_id) nameMap[String(line.variant_id)] = pName;
          if (line.sku) nameMap[String(line.sku)] = pName;
        }
      }
    });

    return { resolvedVariants, nameMap };
  }, []);

  return { resolveVariants };
}
