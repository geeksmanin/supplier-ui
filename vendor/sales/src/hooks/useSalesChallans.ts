import { apiClient } from '@geeksman/core-ui';

export async function fetchSalesChallansList(params?: Record<string, any>) {
  const res = await apiClient.get('/sales/saleschallans', { params });
  return res.data;
}

export async function fetchSalesChallanById(id: string | number) {
  const res = await apiClient.get(`/sales/saleschallans/${id}`);
  return res.data;
}

export async function deleteSalesChallan(id: string | number) {
  const res = await apiClient.delete(`/sales/saleschallans/${id}`);
  return res.data;
}
