import { useState, useCallback } from 'react';
import { apiClient, useToast } from '@geeksman/core-ui';

export interface CustomerAddress {
  id?: string;
  type: 'BILLING' | 'SHIPPING' | string;
  is_default?: boolean;
  address_line1?: string;
  address_line2?: string;
  city?: string;
  state?: string;
  postal_code?: string;
  country?: string;
  phone?: string;
  gstin?: string;
  [key: string]: any;
}

import { loginCustomer as performCustomerLogin, logoutCustomer } from './useContactsAuth';

export interface CustomerLoginPayload {
  email: string;
  password: string;
  tenant_code?: string;
}

export function useCustomerContacts() {
  const [loading, setLoading] = useState(false);
  const [addresses, setAddresses] = useState<CustomerAddress[]>([]);
  const { showToast } = useToast();

  const loginCustomer = useCallback(async (payload: CustomerLoginPayload) => {
    setLoading(true);
    try {
      return await performCustomerLogin(payload);
    } catch (err: any) {
      console.error('[CustomerContacts] Login failed:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCustomerAddresses = useCallback(async (): Promise<CustomerAddress[]> => {
    setLoading(true);
    try {
      const res = await apiClient.get('/contacts/customer/addresses');
      const list = res.data?.data || res.data || [];
      setAddresses(list);
      return list;
    } catch (err) {
      console.error('[CustomerContacts] Failed to load addresses:', err);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const createCustomerAddress = useCallback(async (newAddr: Partial<CustomerAddress>): Promise<CustomerAddress | null> => {
    setLoading(true);
    try {
      const res = await apiClient.post('/contacts/customer/addresses', newAddr);
      const created = res.data?.data || res.data;
      await fetchCustomerAddresses();
      showToast('Address added successfully', 'success');
      return created;
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to create address';
      showToast(msg, 'error');
      console.error('[CustomerContacts] Failed to create address:', err);
      return null;
    } finally {
      setLoading(false);
    }
  }, [fetchCustomerAddresses, showToast]);

  const fetchOrganisationProfile = useCallback(async (orgId: string) => {
    setLoading(true);
    try {
      const res = await apiClient.get(`/contacts/customer/organisations/${orgId}`);
      return res.data?.data || res.data;
    } catch (err) {
      console.error('[CustomerContacts] Failed to fetch organisation profile:', err);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCustomerProfile = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('/contacts/customer/profile');
      return res.data?.data || res.data;
    } catch (err) {
      console.error('[CustomerContacts] Failed to fetch customer profile:', err);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    addresses,
    loginCustomer,
    logoutCustomer,
    fetchCustomerAddresses,
    createCustomerAddress,
    fetchOrganisationProfile,
    fetchCustomerProfile,
  };
}
