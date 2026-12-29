import { apiClient } from '@geeksman/core-ui';

export interface FetchCatalogueVariantsParams {
  search?: string;
  page?: number;
  limit?: number;
  category_id?: string;
  brand_id?: string;
  is_active?: boolean;
  [key: string]: any;
}

export async function fetchCatalogueVariants(paramsOrQuery: FetchCatalogueVariantsParams | string = {}): Promise<any> {
  try {
    const params = typeof paramsOrQuery === 'string'
      ? { search: paramsOrQuery.trim(), limit: 50 }
      : paramsOrQuery;

    const res = await apiClient.get('/catalogue/variants', { params })
      .catch(() => apiClient.get('/api/v1/catalogue/variants', { params }))
      .catch(() => null);

    return res?.data;
  } catch (err) {
    console.warn('Failed to fetch catalogue variants from catalogue service:', err);
    return null;
  }
}

export async function deleteCatalogueVariant(id: string | number): Promise<any> {
  return apiClient.delete(`/api/v1/catalogue/variants/${id}`);
}

export async function fetchCatalogueVariantById(variantId: string | number): Promise<any> {
  try {
    if (!variantId) return null;
    const cleanId = String(variantId).trim();
    const res = await fetchCatalogueVariants({ ids: cleanId, limit: 1 });
    const val = res?.data?.data || res?.data || (Array.isArray(res) ? res : []);
    if (Array.isArray(val)) {
      return val[0] || null;
    }
    return val || null;
  } catch (err) {
    console.warn(`Failed to fetch variant ${variantId} from catalogue service:`, err);
    return null;
  }
}
