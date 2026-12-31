import { useState, useCallback } from 'react';
import { apiClient, useToast } from '@geeksman/core-ui';

export async function updateContactResource(endpoint: string, id: string, payload: any) {
  const subpath = endpoint.replace(/^\/+contacts\/?/, '').replace(/\/+$/, '') || 'contacts';
  const res = await apiClient.put(`/contacts/${subpath}/${id}`, payload);
  return res.data?.data || res.data;
}

export async function deleteContactResource(endpoint: string, id: string) {
  const subpath = endpoint.replace(/^\/+contacts\/?/, '').replace(/\/+$/, '') || 'contacts';
  const res = await apiClient.delete(`/contacts/${subpath}/${id}`);
  return res.data?.data || res.data;
}
import { extractCredentialErrorMessage } from '../utils/portalCredentials';

export interface ContactFetchParams {
  page?: number;
  limit?: number;
  search?: string;
  type?: string;
  status?: string;
  organisation_id?: string;
  sort_by?: string;
  order?: 'asc' | 'desc';
  [key: string]: any;
}

export interface UpdateCredentialsPayload {
  username?: string;
  password?: string;
  pin?: string;
  [key: string]: any;
}

export async function updatePersonCredentials(
  personId: string,
  payload: UpdateCredentialsPayload,
  options?: any
) {
  const res = await apiClient.put(`/contacts/persons/${personId}/credentials`, payload, options);
  return res.data?.data || res.data;
}

export async function fetchContactsList(params?: Record<string, any>) {
  const res = await apiClient.get('/contacts/contacts', { params });
  return Array.isArray(res.data?.data) ? res.data.data : (res.data?.data || res.data || []);
}

export async function fetchContactTypes(params?: any) {
  try {
    const res = await apiClient.get('/contacts/contact-types', {
      params: { status: 'ACTIVE', limit: 100, ...params },
    });
    return res.data?.data || res.data || [];
  } catch (err: any) {
    console.warn('Failed to fetch contact types:', err);
    return [];
  }
}

export const checkContactCodeExists = async (type: string, code: string): Promise<boolean> => {
  if (!code || !code.trim()) return false;
  try {
    const res = await apiClient.get('/contacts/validate-code', {
      params: { type, code: code.trim() },
    });
    return Boolean(res.data?.data?.exists);
  } catch (err) {
    console.error('Validate code failed:', err);
    return false;
  }
};

export function useContacts() {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const { showToast } = useToast();

  const fetchContacts = useCallback(async (endpoint: string = '/contacts/contacts', params?: ContactFetchParams) => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.get(endpoint, { params });
      return {
        data: res.data?.data || [],
        total: res.data?.pagination_data?.total_results || res.data?.pagination?.total_results || (res.data?.data?.length || 0),
        pagination: res.data?.pagination_data || res.data?.pagination || null,
        raw: res.data,
      };
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Failed to fetch contacts';
      setError(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const getContact = useCallback(async (id: string, endpoint: string = '/contacts/contacts') => {
    setLoading(true);
    setError(null);
    try {
      const base = endpoint.replace(/\/+$/, '');
      const res = await apiClient.get(`${base}/${id}`);
      return res.data?.data || res.data;
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Failed to get contact';
      setError(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const createContact = useCallback(async (endpoint: string = '/contacts/contacts', payload: any) => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.post(endpoint, payload);
      return res.data?.data || res.data;
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Failed to create contact';
      setError(msg);
      showToast(msg, 'error');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  const updateContact = useCallback(async (id: string, payload: any, endpoint: string = '/contacts/contacts') => {
    setLoading(true);
    setError(null);
    try {
      return await updateContactResource(endpoint, id, payload);
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Failed to update contact';
      setError(msg);
      showToast(msg, 'error');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  const deleteContact = useCallback(async (id: string, endpoint: string = '/contacts/contacts') => {
    setLoading(true);
    setError(null);
    try {
      return await deleteContactResource(endpoint, id);
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Failed to delete contact';
      setError(msg);
      showToast(msg, 'error');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  const updateCredentials = useCallback(async (personId: string, payload: UpdateCredentialsPayload) => {
    try {
      const data = await updatePersonCredentials(personId, payload);
      return data;
    } catch (err: any) {
      const msg = extractCredentialErrorMessage(err);
      showToast(msg, 'error');
      throw err;
    }
  }, [showToast]);

  const fetchContactTypesCallback = useCallback((params?: any) => {
    return fetchContactTypes(params);
  }, []);

  const searchByPhone = useCallback(async (phone: string) => {
    try {
      const res = await apiClient.get(`/contacts/search-by-phone?phone=${encodeURIComponent(phone.trim())}`);
      return res.data?.data || res.data;
    } catch (err: any) {
      console.warn('Search by phone failed:', err);
      throw err;
    }
  }, []);

  const getAutoLinkPreview = useCallback(async () => {
    try {
      const res = await apiClient.get('/contacts/auto-link/preview');
      return res.data?.data || res.data;
    } catch (err: any) {
      console.warn('Get auto-link preview failed:', err);
      throw err;
    }
  }, []);

  const executeAutoLink = useCallback(async (payload: any) => {
    try {
      const res = await apiClient.post('/contacts/auto-link/execute', payload);
      return res.data?.data || res.data;
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Auto-link execution failed';
      showToast(msg, 'error');
      throw err;
    }
  }, [showToast]);

  const validateCode = useCallback(async (type: string, code: string): Promise<boolean> => {
    return checkContactCodeExists(type, code);
  }, []);

  return {
    loading,
    error,
    fetchContacts,
    getContact,
    createContact,
    updateContact,
    deleteContact,
    updateCredentials,
    fetchContactTypes: fetchContactTypesCallback,
    searchByPhone,
    getAutoLinkPreview,
    executeAutoLink,
    validateCode,
  };
}
