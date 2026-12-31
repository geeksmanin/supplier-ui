import { useState, useCallback } from 'react';
import { apiClient, useToast, uploadMediaFile } from '@geeksman/core-ui';
import { fetchContactsList } from './useContacts';
import { organisationService } from '../components/organisations/services/organisationService';

export function useCRMLeads() {
  const [loading, setLoading] = useState(false);
  const [leads, setLeads] = useState<any[]>([]);
  const { showToast } = useToast();

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('/crm/leads');
      const list = res.data?.data || res.data || [];
      setLeads(list);
      return list;
    } catch (err: any) {
      console.error('Failed to fetch leads:', err);
      showToast(err.response?.data?.message || 'Failed to fetch leads', 'error');
      return [];
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  const fetchOrganisations = useCallback(async () => {
    try {
      return await organisationService.fetchOrganisations();
    } catch (err) {
      console.error('Failed to fetch organisations:', err);
      return [];
    }
  }, []);

  const fetchStaffContacts = useCallback(async () => {
    try {
      return await fetchContactsList({ role: 'EMPLOYEE', limit: 200 });
    } catch (err) {
      console.error('Failed to fetch staff contacts:', err);
      return [];
    }
  }, []);

  const fetchLeadById = useCallback(async (leadId: string | number) => {
    const res = await apiClient.get(`/crm/leads/${leadId}`);
    return res.data?.data || res.data;
  }, []);

  const createOrUpdateLead = useCallback(async (payload: any) => {
    try {
      const res = await apiClient.post('/crm/leads', payload);
      return res.data?.data || res.data;
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to save lead';
      showToast(msg, 'error');
      throw err;
    }
  }, [showToast]);

  const updateLead = useCallback(async (leadId: string | number, payload: any) => {
    const res = await apiClient.put(`/crm/leads/${leadId}`, payload);
    return res.data?.data || res.data;
  }, []);

  const convertLead = useCallback(async (leadId: string, payload: any) => {
    try {
      const res = await apiClient.post(`/crm/leads/${leadId}/convert`, payload);
      return res.data?.data || res.data;
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to convert lead';
      showToast(msg, 'error');
      throw err;
    }
  }, [showToast]);

  const exportLeads = useCallback(async (payload: any) => {
    try {
      const res = await apiClient.post('/crm/leads/export', payload);
      return res.data?.data || res.data;
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Export failed';
      showToast(msg, 'error');
      throw err;
    }
  }, [showToast]);

  const uploadLeadAttachment = useCallback(async (formData: FormData) => {
    try {
      const file = formData.get('file') as File | null;
      const bucket = String(formData.get('bucket') || 'crm_leads');
      if (!file) throw new Error('No file provided');
      const url = await uploadMediaFile(file, bucket);
      return { url };
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Upload failed';
      showToast(msg, 'error');
      throw err;
    }
  }, [showToast]);

  return {
    loading,
    leads,
    fetchLeads,
    fetchLeadById,
    fetchOrganisations,
    fetchStaffContacts,
    createOrUpdateLead,
    updateLead,
    convertLead,
    exportLeads,
    uploadLeadAttachment,
  };
}
