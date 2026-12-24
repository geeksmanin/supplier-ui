import { useState, useCallback } from 'react';
import {
  apiClient,
  VariantPricingResponse,
  UpsertVariantBatchPricingInput,
} from '@geeksman/core-ui';

export function useVariantBatchPricing() {
  const [loading, setLoading] = useState(false);

  const checkDuplicateBarcode = useCallback(
    async (code: string, excludeVariantId?: string): Promise<{ exists: boolean; conflictOwnerId?: string }> => {
      const trimmed = code.trim();
      if (!trimmed) return { exists: false };
      try {
        const res = await apiClient.get('/catalogue/barcodes/check', {
          params: {
            code: trimmed,
            exclude_variant_id: excludeVariantId || undefined,
          },
        });
        const data = res?.data?.data;
        return {
          exists: Boolean(data?.exists),
          conflictOwnerId: data?.conflict_owner_id,
        };
      } catch {
        return { exists: false };
      }
    },
    []
  );

  const fetchVariantPricing = useCallback(async (variantId: string): Promise<VariantPricingResponse | null> => {
    if (!variantId) return null;
    setLoading(true);
    try {
      const res = await apiClient.get(`/pricing/variant/${encodeURIComponent(variantId)}`);
      return res?.data?.data || null;
    } catch {
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const upsertVariantBatchPricing = useCallback(
    async (variantId: string, payload: UpsertVariantBatchPricingInput): Promise<VariantPricingResponse> => {
      setLoading(true);
      try {
        const res = await apiClient.put(`/pricing/variant/${encodeURIComponent(variantId)}/batch`, payload);
        return res?.data?.data;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  return {
    loading,
    checkDuplicateBarcode,
    fetchVariantPricing,
    upsertVariantBatchPricing,
  };
}

