import { useState, useCallback } from 'react';
import { apiClient, useToast, setCurrentUser, getCurrentUser } from '@geeksman/core-ui';

export interface CustomerAddress {
  id?: string;
  type: 'BILLING' | 'SHIPPING' | string;
  label?: string;
  attention?: string;
  is_default?: boolean;
  address_line1?: string;
  address_line2?: string;
  district?: string;
  city?: string;
  state?: string;
  postal_code?: string;
  country?: string;
  phone?: string;
  gstin?: string;
  [key: string]: any;
}

export interface CustomerContactPhone {
  id?: string;
  phone: string;
  is_primary?: boolean;
}

export interface CustomerContactEmail {
  id?: string;
  email: string;
  is_primary?: boolean;
}

export interface CustomerContactDocument {
  id?: string;
  name: string;
  document_type: string;
  file_id: string;
  file_url?: string;
  number?: string;
  notes?: string;
  created_at?: string;
}

export interface CustomerBankAccount {
  id?: string;
  bank_name: string;
  account_holder_name?: string;
  account_holder?: string;
  account_number: string;
  ifsc_code?: string;
  ifsc?: string;
  branch_name?: string;
  account_type?: string;
  upi_id?: string;
  is_primary?: boolean;
  is_active?: boolean;
}

export interface CustomerLinkedOrganisation {
  id?: string;
  organisation_id: string;
  designation?: string;
  department?: string;
  is_primary?: boolean;
  is_poc?: boolean;
  organisation?: {
    id?: string;
    name?: string;
    code?: string;
    tax_number?: string;
  };
}

export interface CustomerProfileData {
  id: string;
  code?: string;
  display_name: string;
  legal_name?: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  phone?: string;
  mobile?: string;
  website?: string;
  language?: string;
  currency?: string;
  photo?: string;
  gender?: string;
  date_of_birth?: string;
  anniversary?: string;
  religion?: string;
  profession?: string;
  notes?: string;
  status?: string;
  contact_type?: string;
  organisation_id?: string;
  phones?: CustomerContactPhone[];
  emails?: CustomerContactEmail[];
  addresses?: CustomerAddress[];
  documents?: CustomerContactDocument[];
  bank_accounts?: CustomerBankAccount[];
  organisation_contacts?: CustomerLinkedOrganisation[];
  [key: string]: any;
}

export interface CustomerProfileUpdatePayload {
  display_name?: string;
  legal_name?: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  phone?: string;
  mobile?: string;
  website?: string;
  language?: string;
  currency?: string;
  photo?: string;
  gender?: string;
  date_of_birth?: string;
  anniversary?: string;
  religion?: string;
  profession?: string;
  notes?: string;
  phones?: CustomerContactPhone[];
  emails?: CustomerContactEmail[];
  addresses?: Partial<CustomerAddress>[];
  documents?: Partial<CustomerContactDocument>[];
  bank_accounts?: CustomerBankAccount[];
}

import { loginCustomer as performCustomerLogin, logoutCustomer } from './useContactsAuth';

export interface CustomerLoginPayload {
  email: string;
  password: string;
  tenant_code?: string;
}

function syncUpdatedProfileToSession(updated: CustomerProfileData): void {
  if (typeof window === 'undefined' || !updated) return;
  const current = getCurrentUser();
  setCurrentUser({
    userId: updated.id || current.userId,
    userName: updated.display_name || current.userName,
    userEmail: updated.email || current.userEmail,
    tenantCode: current.tenantCode,
  });
  try {
    const rawUser = localStorage.getItem('user');
    const parsed = rawUser ? JSON.parse(rawUser) : {};
    const nextUser = {
      ...parsed,
      id: updated.id || parsed.id,
      name: updated.display_name || parsed.name,
      email: updated.email ?? parsed.email,
      photo: updated.photo ?? parsed.photo ?? '',
    };
    localStorage.setItem('user', JSON.stringify(nextUser));
  } catch {
    // Ignore storage parse failure
  }
  window.dispatchEvent(new CustomEvent('customer-profile-updated', { detail: updated }));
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

  const updateCustomerAddress = useCallback(async (id: string, addr: Partial<CustomerAddress>): Promise<CustomerAddress | null> => {
    setLoading(true);
    try {
      const res = await apiClient.put(`/contacts/customer/addresses/${id}`, addr);
      const updated = res.data?.data || res.data;
      await fetchCustomerAddresses();
      showToast('Address updated successfully', 'success');
      return updated;
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to update address';
      showToast(msg, 'error');
      console.error('[CustomerContacts] Failed to update address:', err);
      return null;
    } finally {
      setLoading(false);
    }
  }, [fetchCustomerAddresses, showToast]);

  const deleteCustomerAddress = useCallback(async (id: string): Promise<boolean> => {
    setLoading(true);
    try {
      await apiClient.delete(`/contacts/customer/addresses/${id}`);
      await fetchCustomerAddresses();
      showToast('Address deleted successfully', 'success');
      return true;
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to delete address';
      showToast(msg, 'error');
      console.error('[CustomerContacts] Failed to delete address:', err);
      return false;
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

  const fetchCustomerProfile = useCallback(async (): Promise<CustomerProfileData | null> => {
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

  const updateCustomerProfile = useCallback(async (payload: CustomerProfileUpdatePayload): Promise<CustomerProfileData | null> => {
    setLoading(true);
    try {
      const res = await apiClient.put('/contacts/customer/profile', payload);
      const updated: CustomerProfileData = res.data?.data || res.data;
      syncUpdatedProfileToSession(updated);
      showToast('Profile updated successfully', 'success');
      return updated;
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to update profile';
      showToast(msg, 'error');
      console.error('[CustomerContacts] Failed to update customer profile:', err);
      return null;
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  const setCustomerPassword = useCallback(async (password: string): Promise<boolean> => {
    setLoading(true);
    try {
      await apiClient.put('/contacts/customer/password', { password });
      showToast('Password set successfully', 'success');
      return true;
    } catch (err: any) {
      const msg = err.response?.data?.error?.message || err.response?.data?.message || 'Failed to update password';
      showToast(msg, 'error');
      return false;
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  return {
    loading,
    addresses,
    loginCustomer,
    logoutCustomer,
    fetchCustomerAddresses,
    createCustomerAddress,
    updateCustomerAddress,
    deleteCustomerAddress,
    fetchOrganisationProfile,
    fetchCustomerProfile,
    setCustomerPassword,
    updateCustomerProfile,
  };
}
