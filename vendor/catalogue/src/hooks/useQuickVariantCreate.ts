import { useState, useEffect, useCallback } from 'react';
import { apiClient, useToast } from '@geeksman/core-ui';

export interface AttributeValueOption {
  id: string;
  value: string;
  code?: string;
}

export interface CatalogueAttribute {
  id: string;
  name: string;
  values?: AttributeValueOption[];
}

export interface QuickVariantPayload {
  product_id: string;
  name: string;
  sku_code?: string;
  mrp?: number;
  sale_price?: number;
  attributes: Record<string, string>;
  status: string;
}

export const fetchCatalogueAttributes = (limit = 100) =>
  apiClient.get('/catalogue/attributes', { params: { limit } });

export const createCatalogueVariant = (payload: any) =>
  apiClient.post('/catalogue/variants', payload);

export const useQuickVariantCreate = (isOpen: boolean) => {
  const { showToast } = useToast();
  const [attributesList, setAttributesList] = useState<CatalogueAttribute[]>([]);
  const [loadingAttributes, setLoadingAttributes] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const fetchAttributes = useCallback(async () => {
    setLoadingAttributes(true);
    try {
      const res = await fetchCatalogueAttributes(100);
      if (res.data && Array.isArray(res.data.data)) {
        setAttributesList(res.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch attributes:', err);
    } finally {
      setLoadingAttributes(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen && attributesList.length === 0) {
      fetchAttributes();
    }
  }, [isOpen, attributesList.length, fetchAttributes]);

  const createVariant = useCallback(
    async (payload: QuickVariantPayload): Promise<any | null> => {
      setSubmitting(true);
      try {
        const res = await createCatalogueVariant(payload);
        const created = res.data?.data;
        if (created?.id) {
          showToast('Variant created successfully', 'success');
          return created;
        }
        showToast('Variant created', 'success');
        return created || null;
      } catch (err: any) {
        console.error('Failed to create variant:', err);
        showToast(err?.response?.data?.message || 'Failed to create variant', 'error');
        return null;
      } finally {
        setSubmitting(false);
      }
    },
    [showToast]
  );

  return {
    attributesList,
    loadingAttributes,
    submitting,
    createVariant,
  };
};
