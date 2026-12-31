import { useState, useCallback } from 'react';
import { apiClient, useToast, fetchFormConfiguration, saveFormConfiguration } from '@geeksman/core-ui';
import { checkContactCodeExists, updateContactResource, deleteContactResource } from './useContacts';

export interface PicklistFetchParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  code?: string;
  name?: string;
  description?: string;
  [key: string]: any;
}

export function usePicklistMaster() {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const { showToast } = useToast();

  const validateCode = useCallback(async (type: string, code: string): Promise<boolean> => {
    return checkContactCodeExists(type, code);
  }, []);

  const fetchPicklist = useCallback(async (endpoint: string, params?: PicklistFetchParams) => {
    setLoading(true);
    setError(null);
    try {
      const fullEndpoint = endpoint.startsWith('/') ? endpoint : `/contacts/${endpoint}`;
      const res = await apiClient.get(fullEndpoint, { params });
      const raw = res.data?.data !== undefined ? res.data?.data : res.data;
      const pagination = res.data?.pagination;
      const total =
        pagination?.total_results ??
        pagination?.totalResults ??
        (Array.isArray(raw) ? raw.length : 0);

      if (Array.isArray(raw)) {
        (raw as any).data = raw;
        (raw as any).total = total;
        (raw as any).pagination = pagination;
        return raw;
      }
      return raw || [];
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Failed to fetch picklist';
      setError(msg);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const createItem = useCallback(async (endpoint: string, payload: any) => {
    try {
      const fullEndpoint = endpoint.startsWith('/') ? endpoint : `/contacts/${endpoint}`;
      const res = await apiClient.post(fullEndpoint, payload);
      return res.data?.data || res.data;
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Failed to create item';
      showToast(msg, 'error');
      throw err;
    }
  }, [showToast]);

  const updateItem = useCallback(async (endpoint: string, id: string, payload: any) => {
    try {
      return await updateContactResource(endpoint, id, payload);
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Failed to update item';
      showToast(msg, 'error');
      throw err;
    }
  }, [showToast]);

  const deleteItem = useCallback(async (endpoint: string, id: string) => {
    try {
      return await deleteContactResource(endpoint, id);
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Failed to delete item';
      showToast(msg, 'error');
      throw err;
    }
  }, [showToast]);

  const fetchFormConfig = useCallback(async (formKey: string) => {
    try {
      return await fetchFormConfiguration(formKey);
    } catch (err: any) {
      if (err.response?.status !== 404) {
        console.warn(`Failed to load form configuration for ${formKey}:`, err);
      }
      return null;
    }
  }, []);

  const saveFormConfig = useCallback(async (formKey: string, config: any) => {
    try {
      return await saveFormConfiguration(formKey, config);
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Failed to save configuration';
      showToast(msg, 'error');
      throw err;
    }
  }, [showToast]);

  return {
    loading,
    error,
    validateCode,
    fetchPicklist,
    createItem,
    updateItem,
    deleteItem,
    fetchFormConfig,
    saveFormConfig,
  };
}
