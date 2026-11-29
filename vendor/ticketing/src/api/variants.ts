import { apiClient } from '@geeksman/core-ui';

export interface CatalogueVariant {
  id: string;
  name: string;
  sku?: string;
}

const toVariant = (v: Record<string, unknown>): CatalogueVariant => ({
  id: String(v.id ?? v.subscription_id ?? ''),
  name: String(
    v.name ??
    v.subscription_name ??
    v.product_name ??
    v.variant_name ??
    v.title ??
    '',
  ),
  sku: v.sku_code ? String(v.sku_code) : v.sku ? String(v.sku) : undefined,
});

export async function fetchVariants(params?: {
  search?: string;
  limit?: number;
  page?: number;
}): Promise<CatalogueVariant[]> {
  const res = await apiClient.get('/catalogue/variants', {
    params: {
      limit: params?.limit ?? 100,
      page: params?.page ?? 1,
      search: params?.search || undefined,
    },
  });
  const data = res.data?.data;
  if (!Array.isArray(data)) return [];
  return data.map((v: Record<string, unknown>) => toVariant(v));
}

export async function fetchVariantById(id: string): Promise<CatalogueVariant | null> {
  if (!id) return null;
  try {
    const res = await apiClient.get(`/catalogue/variants/${id}`);
    const v = res.data?.data;
    if (!v) return null;
    return toVariant(v as Record<string, unknown>);
  } catch {
    return null;
  }
}

export async function resolveVariantNames(ids: string[]): Promise<Map<string, string>> {
  const unique = [...new Set(ids.filter(Boolean))];
  const map = new Map<string, string>();
  if (!unique.length) return map;

  try {
    const variants = await fetchVariants({ limit: 500 });
    variants.forEach((v) => map.set(v.id, v.name));
  } catch {
    // fall through to per-id lookup
  }

  await Promise.all(
    unique
      .filter((id) => !map.has(id))
      .map(async (id) => {
        const variant = await fetchVariantById(id);
        if (variant) map.set(id, variant.name);
      }),
  );

  return map;
}
