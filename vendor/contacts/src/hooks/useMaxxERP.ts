import { useState, useCallback } from 'react';
import { apiClient, useToast, UIRegistry } from '@geeksman/core-ui';

export function useMaxxERP() {
  const loading = false;
  const { showToast } = useToast();

  const fetchSyncStatus = useCallback(async () => {
    try {
      const bridgeFn = UIRegistry.getPartyDataBridge().fetchMaxxSyncStatus;
      if (!bridgeFn) return null;
      return await bridgeFn();
    } catch (err) {
      console.warn('fetchSyncStatus error:', err);
      return null;
    }
  }, []);

  const importMaxxOrganisations = useCallback(async (formData: FormData) => {
    try {
      const res = await apiClient.post('/integrations/sync/maxxerp/import/organisations', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return res.data;
    } catch (err) {
      console.error('importMaxxOrganisations error:', err);
      throw err;
    }
  }, []);

  const searchMaxxByMobile = useCallback(async (mobile: string) => {
    try {
      const res = await apiClient.post('/integrations/sync/maxxerp/organisations/search-by-mobile', {
        mobile,
      });
      return res.data?.data || res.data || [];
    } catch (err) {
      console.error('searchMaxxByMobile error:', err);
      throw err;
    }
  }, []);

  const triggerMaxxSync = useCallback(async (payload: any) => {
    try {
      const res = await apiClient.post('/integrations/sync/maxxerp', payload);
      return res.data?.data || res.data;
    } catch (err) {
      console.error('triggerMaxxSync error:', err);
      throw err;
    }
  }, []);

  const submitMaxxEnquiries = useCallback(async (payload: any) => {
    try {
      const res = await apiClient.post('/integrations/sync/maxxerp/enquiries', payload);
      return res.data?.data || res.data;
    } catch (err) {
      console.error('submitMaxxEnquiries error:', err);
      throw err;
    }
  }, []);

  return {
    loading,
    fetchSyncStatus,
    importMaxxOrganisations,
    searchMaxxByMobile,
    triggerMaxxSync,
    submitMaxxEnquiries,
  };
}
