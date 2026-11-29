import { apiClient } from '@geeksman/core-ui';

export async function fetchCatalogueCurrencies(params: Record<string, any> = { limit: 100 }): Promise<any> {
  const res = await apiClient.get('/catalogue/currencies', { params });
  return res.data;
}

export async function createCatalogueCurrency(payload: Record<string, any>): Promise<any> {
  const res = await apiClient.post('/catalogue/currencies', payload);
  return res.data;
}

export async function updateCatalogueCurrency(id: number | string, payload: Record<string, any>): Promise<any> {
  const res = await apiClient.put(`/catalogue/currencies/${id}`, payload);
  return res.data;
}

export async function deleteCatalogueCurrency(id: number | string): Promise<any> {
  const res = await apiClient.delete(`/catalogue/currencies/${id}`);
  return res.data;
}

export async function setBaseCatalogueCurrency(id: number | string): Promise<any> {
  const res = await apiClient.post(`/catalogue/currencies/${id}/set-base`);
  return res.data;
}
