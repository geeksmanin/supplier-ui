import { useCallback, useMemo } from 'react';
import { apiClient } from '@geeksman/core-ui';

export interface AttributeValueItem {
  id: string | number;
  attribute_id?: string | number;
  value: string;
  parent_value_id?: string | null;
}

export interface AttributeItem {
  id: string | number;
  name: string;
  description?: string;
  parent_attribute_id?: string | null;
  values?: AttributeValueItem[];
}

export interface PaginatedValuesResult {
  items: AttributeValueItem[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

export const fetchCatalogueAttributes = (limit = 100) =>
  apiClient.get('/catalogue/attributes', { params: { limit } });

export const fetchCatalogueAttributeById = (id: string | number) =>
  apiClient.get(`/catalogue/attributes/${id}`);

export const createCatalogueAttribute = (payload: Record<string, unknown>) =>
  apiClient.post('/catalogue/attributes', payload);

export const useAttributesRepo = () => {
  const listAttributes = useCallback(async (): Promise<AttributeItem[]> => {
    const res = await fetchCatalogueAttributes(100);
    return res.data?.data || [];
  }, []);

  const getAttributeById = useCallback(async (id: string | number) => {
    const res = await fetchCatalogueAttributeById(id);
    return res.data?.data;
  }, []);

  const listAttributeValues = useCallback(
    async (attributeId: string | number, page = 1, limit = 50, search = ''): Promise<PaginatedValuesResult> => {
      const res = await apiClient.get(`/catalogue/attributes/${attributeId}/values`, {
        params: { page, limit, search: search.trim() || undefined },
      });
      return res.data?.data || { items: [], total: 0, page, limit, total_pages: 1 };
    },
    []
  );

  const createAttribute = useCallback(async (payload: Record<string, unknown>) => {
    const res = await createCatalogueAttribute(payload);
    return res;
  }, []);

  const updateAttribute = useCallback(async (id: string | number, payload: Record<string, unknown>) => {
    await apiClient.put(`/catalogue/attributes/${id}`, payload);
  }, []);

  const removeAttribute = useCallback(async (id: string | number) => {
    await apiClient.delete(`/catalogue/attributes/${id}`);
  }, []);

  const createAttributeValue = useCallback(async (payload: Record<string, unknown>) => {
    await apiClient.post('/catalogue/attributes/values', payload);
  }, []);

  const removeAttributeValue = useCallback(async (id: string | number) => {
    await apiClient.delete(`/catalogue/attributes/values/${id}`);
  }, []);

  return useMemo(
    () => ({
      listAttributes,
      getAttributeById,
      listAttributeValues,
      createAttribute,
      updateAttribute,
      removeAttribute,
      createAttributeValue,
      removeAttributeValue,
    }),
    [
      listAttributes,
      getAttributeById,
      listAttributeValues,
      createAttribute,
      updateAttribute,
      removeAttribute,
      createAttributeValue,
      removeAttributeValue,
    ]
  );
};
