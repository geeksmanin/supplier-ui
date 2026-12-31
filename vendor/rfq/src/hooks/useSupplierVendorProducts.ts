import { useCallback } from 'react';
import { apiClient } from '@geeksman/core-ui';

export const fetchVendorProducts = (params?: Record<string, any>) =>
  apiClient.get('/rfq/vendor-products', { params });

export const fetchVendorProductById = (id: string | number) =>
  apiClient.get(`/rfq/vendor-products/${id}`);

export const createVendorProduct = (payload: any) =>
  apiClient.post('/rfq/vendor-products', payload);

export const updateVendorProduct = (id: string | number, payload: any) =>
  apiClient.put(`/rfq/vendor-products/${id}`, payload);

export const placeMarketplaceOrder = (payload: any) =>
  apiClient.post('/rfq/orders', payload);

export function useSupplierVendorProducts() {
  const getVendorProducts = useCallback(
    (params?: Record<string, any>) => fetchVendorProducts(params),
    []
  );

  const getVendorProductById = useCallback(
    (id: string | number) => fetchVendorProductById(id),
    []
  );

  const saveVendorProduct = useCallback(
    (id: string | number | undefined, payload: any) =>
      id ? updateVendorProduct(id, payload) : createVendorProduct(payload),
    []
  );

  const submitMarketplaceOrder = useCallback(
    (payload: any) => placeMarketplaceOrder(payload),
    []
  );

  return {
    getVendorProducts,
    getVendorProductById,
    saveVendorProduct,
    submitMarketplaceOrder,
  };
}
