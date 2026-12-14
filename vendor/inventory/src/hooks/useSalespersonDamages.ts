import { useCallback } from 'react';
import { apiClient } from '@geeksman/core-ui';

export interface SalespersonDamageItem {
  id: number;
  damage_number: string;
  sales_person_id: string;
  sales_person_name?: string;
  variant_id: string;
  product_id?: string;
  product_name?: string;
  sku?: string;
  batch_code: string;
  from_location_id: string;
  damage_location_id: string;
  quantity: number;
  cost_price: number;
  total_loss: number;
  damage_date: string;
  reason: string;
  remarks?: string;
  reference_invoice_number?: string;
  status: 'APPROVED' | 'CANCELLED';
}

export interface ProductDamageAnalysisRow {
  variant_id: string;
  product_id: string;
  product_name: string;
  sku: string;
  damage_count: number;
  total_quantity: number;
  total_loss: number;
  top_reason: string;
}

export interface RecordSalespersonDamageInput {
  sales_person_id: string;
  sales_person_name?: string;
  variant_id: string;
  product_id?: string;
  product_name?: string;
  sku?: string;
  batch_code?: string;
  from_location_id: string;
  quantity: number;
  cost_price: number;
  damage_date?: string;
  reason: string;
  remarks?: string;
  reference_invoice_number?: string;
}

export function useSalespersonDamages() {
  const fetchDamages = useCallback(async (params: Record<string, string>): Promise<SalespersonDamageItem[]> => {
    const res = await apiClient.get('/inventory/salesperson-damages', { params: { ...params, limit: '100' } });
    const data = res?.data?.data || {};
    return Array.isArray(data.items) ? data.items : [];
  }, []);

  const fetchProductDamageAnalysis = useCallback(async (params: Record<string, string>): Promise<ProductDamageAnalysisRow[]> => {
    const res = await apiClient.get('/inventory/salesperson-damages/product-analysis', { params });
    const data = res?.data?.data || [];
    return Array.isArray(data) ? data : [];
  }, []);

  const createSalespersonDamage = useCallback(async (input: RecordSalespersonDamageInput) => {
    const res = await apiClient.post('/inventory/salesperson-damages', input);
    return res?.data?.data;
  }, []);

  const cancelSalespersonDamage = useCallback(async (id: number, reason: string) => {
    await apiClient.post(`/inventory/salesperson-damages/${id}/cancel`, { reason });
  }, []);

  return {
    fetchDamages,
    fetchProductDamageAnalysis,
    createSalespersonDamage,
    cancelSalespersonDamage,
  };
}
