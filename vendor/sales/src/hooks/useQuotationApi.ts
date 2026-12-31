import { apiClient } from '@geeksman/core-ui';

export const getQuotationById = (id: string | number) =>
  apiClient.get(`/sales/quotations/${id}`);

export const searchQuotations = (params: Record<string, any>) =>
  apiClient.get('/sales/quotations', { params });

export const convertQuotationToOrder = (id: string | number, payload: any) =>
  apiClient.post(`/sales/quotations/${id}/convert-to-order`, payload);

export const updateQuotationById = (id: string | number, payload: any) =>
  apiClient.put(`/sales/quotations/${id}`, payload);

export const createQuotation = (payload: any) =>
  apiClient.post('/sales/quotations', payload);
