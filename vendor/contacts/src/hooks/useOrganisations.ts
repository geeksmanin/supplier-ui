import { useState, useCallback } from 'react';
import { apiClient, useToast, UIRegistry } from '@geeksman/core-ui';
import { organisationService } from '../components/organisations/services/organisationService';
import { checkContactCodeExists, useContacts } from './useContacts';

export interface OrganisationFetchParams {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  type?: string;
  group?: string;
  industry?: string;
  status?: string;
  sort_by?: string;
  order?: 'asc' | 'desc';
  [key: string]: any;
}

export interface OrganisationContactsFetchParams {
  page?: number;
  limit?: number;
  search?: string;
  [key: string]: any;
}

export function useOrganisations() {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const { showToast } = useToast();
  const { fetchContacts } = useContacts();

  const fetchOrganisations = useCallback(async (params?: OrganisationFetchParams) => {
    setLoading(true);
    setError(null);
    try {
      const res = await organisationService.fetchOrganisationsResponse(params);
      return {
        data: res.data?.data || [],
        total: res.data?.pagination_data?.total_results || res.data?.pagination?.total_results || (res.data?.data?.length || 0),
        pagination: res.data?.pagination_data || res.data?.pagination || null,
        raw: res.data,
      };
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Failed to fetch organisations';
      setError(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const getOrganisation = useCallback(async (id: string): Promise<any> => {
    setLoading(true);
    setError(null);
    try {
      return await organisationService.getOrganisationById(id);
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Failed to get organisation';
      setError(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const createOrganisation = useCallback(async (payload: any) => {
    setLoading(true);
    setError(null);
    try {
      return await organisationService.createOrganisation(payload);
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Failed to create organisation';
      setError(msg);
      showToast(msg, 'error');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  const updateOrganisation = useCallback(async (id: string, payload: any) => {
    setLoading(true);
    setError(null);
    try {
      return await organisationService.updateOrganisation(id, payload);
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Failed to update organisation';
      setError(msg);
      showToast(msg, 'error');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  const deleteOrganisation = useCallback(async (id: string, options?: any) => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.delete(`/contacts/organisations/${id}`, {
        data: options,
      });
      return res.data?.data || res.data;
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Failed to delete organisation';
      setError(msg);
      showToast(msg, 'error');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  const fetchOrganisationContacts = useCallback(async (id: string, params?: OrganisationContactsFetchParams) => {
    try {
      return await organisationService.getOrganisationContacts(id, params);
    } catch (err: any) {
      console.warn(`Failed to fetch contacts for organisation ${id}:`, err);
      return [];
    }
  }, []);

  const fetchOrganisationAddresses = useCallback(async (id: string) => {
    try {
      return await organisationService.getOrganisationAddresses(id);
    } catch (err: any) {
      console.warn(`Failed to fetch addresses for organisation ${id}:`, err);
      return [];
    }
  }, []);

  const fetchOrganisationChildren = useCallback(async (id: string) => {
    try {
      const res = await apiClient.get(`/contacts/organisations/${id}/children`);
      return res.data?.data || res.data || [];
    } catch (err: any) {
      console.warn(`Failed to fetch children for organisation ${id}:`, err);
      return [];
    }
  }, []);

  const fetchTenantProfile = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.get('/contacts/organisations/profile');
      return res.data?.data || res.data;
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Failed to load tenant profile';
      setError(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateTenantProfile = useCallback(async (payload: any) => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.put('/contacts/organisations/profile', payload);
      return res.data?.data || res.data;
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Failed to update tenant profile';
      setError(msg);
      showToast(msg, 'error');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  const fetchStatutory = useCallback(async (id: string) => {
    try {
      const res = await apiClient.get(`/contacts/organisations/${id}/statutory`);
      return res.data?.data || res.data;
    } catch (err: any) {
      console.warn(`Failed to fetch statutory for organisation ${id}:`, err);
      return null;
    }
  }, []);

  const updateStatutory = useCallback(async (id: string, payload: any) => {
    try {
      const res = await apiClient.put(`/contacts/organisations/${id}/statutory`, payload);
      return res.data?.data || res.data;
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Failed to update statutory details';
      showToast(msg, 'error');
      throw err;
    }
  }, [showToast]);

  const fetchSubscriptions = useCallback(async (orgId: string) => {
    try {
      const bridge = UIRegistry.getPartyDataBridge();
      if (bridge.fetchSubscriptions) {
        return await bridge.fetchSubscriptions(orgId);
      }
      return [];
    } catch (err: any) {
      console.warn('Failed to load subscriptions:', err);
      return [];
    }
  }, []);

  const fetchSalesOrders = useCallback(async (orgId: string, params?: any) => {
    try {
      const bridge = UIRegistry.getPartyDataBridge();
      if (bridge.fetchSalesOrders) {
        return await bridge.fetchSalesOrders(orgId, params);
      }
      return [];
    } catch (err: any) {
      console.warn('Failed to fetch sales orders:', err);
      return [];
    }
  }, []);

  const fetchSalesInvoices = useCallback(async (orgId: string, params?: any) => {
    try {
      const bridge = UIRegistry.getPartyDataBridge();
      if (bridge.fetchSalesInvoices) {
        return await bridge.fetchSalesInvoices(orgId, params);
      }
      return [];
    } catch (err: any) {
      console.warn('Failed to fetch sales invoices:', err);
      return [];
    }
  }, []);

  const fetchSalesChallans = useCallback(async (orgId: string, params?: any) => {
    try {
      const bridge = UIRegistry.getPartyDataBridge();
      if (bridge.fetchSalesChallans) {
        return await bridge.fetchSalesChallans(orgId, params);
      }
      return [];
    } catch (err: any) {
      console.warn('Failed to fetch sales challans:', err);
      return [];
    }
  }, []);

  const fetchAccountingMappings = useCallback(async () => {
    try {
      const bridge = UIRegistry.getPartyDataBridge();
      if (bridge.fetchAccountingMappings) {
        return await bridge.fetchAccountingMappings();
      }
      return [];
    } catch (err: any) {
      console.warn('Failed to fetch accounting mappings:', err);
      return [];
    }
  }, []);

  const fetchAccountingJournalLines = useCallback(async (params: any) => {
    try {
      const bridge = UIRegistry.getPartyDataBridge();
      if (bridge.fetchAccountingJournalLines) {
        return await bridge.fetchAccountingJournalLines(params);
      }
      return [];
    } catch (err: any) {
      console.warn('Failed to fetch journal lines:', err);
      return [];
    }
  }, []);

  const fetchAccountingLedgerStatement = useCallback(async (params: any) => {
    try {
      const bridge = UIRegistry.getPartyDataBridge();
      if (bridge.fetchAccountingLedgerStatement) {
        return await bridge.fetchAccountingLedgerStatement(params);
      }
      return null;
    } catch (err: any) {
      console.warn('Failed to fetch ledger statement:', err);
      return null;
    }
  }, []);

  const validateCode = useCallback(async (type: string, code: string): Promise<boolean> => {
    return await checkContactCodeExists(type, code);
  }, []);

  const searchContactsByPhone = useCallback(async (phone: string) => {
    try {
      const res = await apiClient.get('/contacts/contacts/search-by-phone', {
        params: { phone },
      });
      const payload = res.data?.data || res.data;
      if (Array.isArray(payload)) return payload;
      if (Array.isArray(payload?.contacts)) return payload.contacts;
      return [];
    } catch (err: any) {
      console.warn('Failed to search contacts by phone:', err);
      return [];
    }
  }, []);

  const searchContacts = useCallback(async (query: string, limit: number = 30) => {
    try {
      const result = await fetchContacts('/contacts/contacts', {
        search: query,
        limit,
      });
      return result?.data || [];
    } catch (err: any) {
      console.warn('Failed to search contacts:', err);
      return [];
    }
  }, [fetchContacts]);

  return {
    loading,
    error,
    fetchOrganisations,
    getOrganisation,
    createOrganisation,
    updateOrganisation,
    deleteOrganisation,
    fetchOrganisationContacts,
    fetchOrganisationAddresses,
    fetchOrganisationChildren,
    fetchTenantProfile,
    updateTenantProfile,
    fetchStatutory,
    updateStatutory,
    fetchSubscriptions,
    fetchSalesOrders,
    fetchSalesInvoices,
    fetchSalesChallans,
    fetchAccountingMappings,
    fetchAccountingJournalLines,
    fetchAccountingLedgerStatement,
    validateCode,
    searchContactsByPhone,
    searchContacts,
  };
}
