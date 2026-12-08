import { apiClient } from '@geeksman/core-ui';

export const fetchCatalogueBrands = (params?: Record<string, any>) =>
  apiClient.get('/catalogue/brands', { params });

export const fetchCatalogueCategories = (params?: Record<string, any>) =>
  apiClient.get('/catalogue/categories', { params });

export const fetchCatalogueGroups = (params?: Record<string, any>) =>
  apiClient.get('/catalogue/groups', { params });

export const fetchCatalogueHsnMasters = (params?: Record<string, any>) =>
  apiClient.get('/catalogue/hsn-masters', { params });

export const fetchCatalogueProducts = (params?: Record<string, any>) =>
  apiClient.get('/catalogue/products', { params });

export const fetchCatalogueProductById = (id: string) =>
  apiClient.get(`/catalogue/products/${id}`);

export const createCatalogueProduct = (payload: any) =>
  apiClient.post('/catalogue/products', payload);

export const updateCatalogueProduct = (id: string, payload: any) =>
  apiClient.put(`/catalogue/products/${id}`, payload);

export const createCatalogueAttribute = (payload: any) =>
  apiClient.post('/catalogue/attributes', payload);

export const fetchCatalogueAttributeById = (id: string) =>
  apiClient.get(`/catalogue/attributes/${id}`);

export const saveVariantSubscriptionRule = (variantId: string, payload: any) =>
  apiClient.post(`/catalogue/variants/${variantId}/subscription-rule`, payload);
