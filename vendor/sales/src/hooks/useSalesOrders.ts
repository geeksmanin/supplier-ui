import { useCallback } from 'react';
import { apiClient } from '@geeksman/core-ui';

export interface SalesOrderPayload {
  order: Record<string, any>;
  lines: any[];
  order_number?: string;
}

export async function fetchSalesOrdersList(params?: Record<string, any>) {
  const res = await apiClient.get('/sales/salesorders', { params });
  return res.data;
}

export async function fetchSalesOrderById(id: string | number) {
  const res = await apiClient.get(`/sales/salesorders/${id}`);
  return res.data;
}

export async function createSalesOrderRecord(payload: any) {
  const res = await apiClient.post('/sales/salesorders', payload);
  return res.data;
}

export async function updateSalesOrderRecord(id: string | number, payload: any) {
  const res = await apiClient.put(`/sales/salesorders/${id}`, payload);
  return res.data;
}

export function useSalesOrders() {
  const fetchSalesOrders = useCallback((params?: Record<string, any>) => fetchSalesOrdersList(params), []);
  const createSalesOrder = useCallback((payload: any) => createSalesOrderRecord(payload), []);
  const updateSalesOrder = useCallback((id: string | number, payload: any) => updateSalesOrderRecord(id, payload), []);

  return {
    fetchSalesOrders,
    createSalesOrder,
    updateSalesOrder,
  };
}
