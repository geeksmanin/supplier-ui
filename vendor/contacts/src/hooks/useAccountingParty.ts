import { useState, useCallback } from 'react';
import { apiClient, useToast, UIRegistry } from '@geeksman/core-ui';

export function useAccountingParty() {
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();

  const ensurePartyAccount = useCallback(async (payload: { party_id: string; party_name: string; party_type?: string }) => {
    try {
      const res = await apiClient.post('/payments/accounting/party/ensure', payload);
      return res.data?.data || res.data;
    } catch (err) {
      console.warn('ensurePartyAccount warning:', err);
      return null;
    }
  }, []);

  const fetchCatalogueVariants = useCallback(async (limit: number = 100) => {
    try {
      const bridgeFn = UIRegistry.getPartyDataBridge().fetchCatalogueVariants;
      if (!bridgeFn) return [];
      return (await bridgeFn(limit)) || [];
    } catch (err) {
      console.error('fetchCatalogueVariants error:', err);
      return [];
    }
  }, []);

  const fetchPartyStatement = useCallback(async (params: any) => {
    setLoading(true);
    try {
      const res = await apiClient.get('/payments/accounting/party/statement', { params });
      return res.data?.data || null;
    } catch (err: any) {
      console.error('fetchPartyStatement error:', err);
      showToast(err.response?.data?.message || 'Failed to load party statement', 'error');
      return null;
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  const fetchLedgerStatement = useCallback(async (params: any) => {
    setLoading(true);
    try {
      const res = await apiClient.get('/payments/accounting/ledger/statement', { params });
      return res.data?.data || null;
    } catch (err: any) {
      console.error('fetchLedgerStatement error:', err);
      showToast(err.response?.data?.message || 'Failed to load ledger statement', 'error');
      return null;
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  const getExportUrl = useCallback((params: URLSearchParams) => {
    const baseURL = apiClient.defaults.baseURL || '/api/v1';
    return `${baseURL}/payments/accounting/reports/export?${params.toString()}`;
  }, []);

  return {
    loading,
    ensurePartyAccount,
    fetchCatalogueVariants,
    fetchPartyStatement,
    fetchLedgerStatement,
    getExportUrl,
  };
}
