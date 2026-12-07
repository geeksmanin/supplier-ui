import { useCallback } from 'react';
import { apiClient } from '../api/client';

export function useImportService(customClient?: any) {
  const client = customClient || apiClient;

  const fetchImportHistory = useCallback(async (entityType?: string) => {
    try {
      const url = entityType ? `/import/history?entity_type=${encodeURIComponent(entityType)}` : '/import/history';
      const res = await client.get(url);
      return res.data?.data || res.data || [];
    } catch (err) {
      console.warn('fetchImportHistory failed:', err);
      throw err;
    }
  }, [client]);

  const validateImport = useCallback(async (payload: any) => {
    try {
      const res = await client.post('/import/validate', payload);
      return res.data?.data || res.data || res;
    } catch (err) {
      console.error('validateImport failed:', err);
      throw err;
    }
  }, [client]);

  const uploadImport = useCallback(async (payload: any, config?: any) => {
    try {
      const res = await client.post('/import/upload', payload, config || {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return res.data?.data || res.data || res;
    } catch (err) {
      console.error('uploadImport failed:', err);
      throw err;
    }
  }, [client]);

  const commitImport = useCallback(async (payload: any) => {
    try {
      const res = await client.post('/import/commit', payload);
      return res.data?.data || res.data || res;
    } catch (err) {
      console.error('commitImport failed:', err);
      throw err;
    }
  }, [client]);

  const fetchImportTemplate = useCallback(async (entityType: string) => {
    const res = await client.get(`/import/templates/${entityType}?format=json`);
    return res.data?.data;
  }, [client]);

  const fetchJobProgress = useCallback(async (jobId: string) => {
    try {
      const res = await client.get(`/import/jobs/${jobId}/progress`);
      return res.data?.data || res.data;
    } catch (err) {
      console.error('fetchJobProgress failed:', err);
      throw err;
    }
  }, [client]);

  return {
    fetchImportHistory,
    validateImport,
    uploadImport,
    commitImport,
    fetchImportTemplate,
    fetchJobProgress,
  };
}
