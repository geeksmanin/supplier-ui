import { useState, useCallback } from 'react';
import { apiClient, useToast } from '@geeksman/core-ui';
import { extractCredentialErrorMessage } from '../utils/portalCredentials';
import { updatePersonCredentials as updatePersonCredsAPI } from './useContacts';

export function useCustomer360() {
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();

  const fetchCustomer360 = useCallback(async (id: string) => {
    setLoading(true);
    try {
      const res = await apiClient.get(`/crm/customer/${id}/360`);
      return res.data?.data || res.data;
    } catch (err) {
      console.error('Failed to fetch customer 360:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchErpHistory = useCallback(async (customerId: string) => {
    try {
      const res = await apiClient.get(`/crm/customer/${customerId}/erp-history`);
      return res.data?.data || res.data || null;
    } catch (err) {
      console.error('Failed to fetch ERP history:', err);
      return null;
    }
  }, []);

  const fetchCrmActivities = useCallback(async (customerId: string) => {
    try {
      const res = await apiClient.get(`/crm/customer/${customerId}/activities`);
      return res.data?.data || res.data || [];
    } catch (err) {
      console.error('Failed to fetch CRM activities:', err);
      return [];
    }
  }, []);

  const fetchCommLogs = useCallback(async (customerId: string) => {
    try {
      const res = await apiClient.get(`/crm/customer/${customerId}/logs`);
      return res.data?.data || res.data || [];
    } catch (err) {
      console.error('Failed to fetch communication logs:', err);
      return [];
    }
  }, []);

  const updatePersonCredentials = useCallback(
    async (personId: string, payload: { phone?: string; email?: string; password?: string }) => {
      try {
        const res = await updatePersonCredsAPI(personId, payload);
        showToast('Login credentials updated successfully', 'success');
        return res;
      } catch (err: any) {
        const msg = extractCredentialErrorMessage(err);
        showToast(msg, 'error');
        throw err;
      }
    },
    [showToast]
  );

  return {
    loading,
    fetchCustomer360,
    fetchErpHistory,
    fetchCrmActivities,
    fetchCommLogs,
    updatePersonCredentials,
  };
}
