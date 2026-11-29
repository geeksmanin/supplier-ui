import { useState, useCallback } from 'react';
import { apiClient, useImportService } from '@geeksman/core-ui';

export function useEntityImport(customClient?: any) {
  const [loading, setLoading] = useState(false);
  const client = customClient || apiClient;
  const {
    fetchImportHistory: coreFetchHistory,
    validateImport: coreValidateImport,
    uploadImport: coreUploadImport,
    commitImport: coreCommitImport,
    fetchJobProgress: coreFetchJobProgress,
  } = useImportService(client);

  const fetchImportHistory = useCallback(async (entityType?: string) => {
    try {
      return await coreFetchHistory(entityType);
    } catch (err) {
      console.warn('fetchImportHistory failed:', err);
      return [];
    }
  }, [coreFetchHistory]);

  const validateImport = useCallback(async (payload: any) => {
    return coreValidateImport(payload);
  }, [coreValidateImport]);

  const fetchJobProgress = useCallback(async (jobId: string) => {
    return coreFetchJobProgress(jobId);
  }, [coreFetchJobProgress]);

  const uploadImport = useCallback(async (payload: any, config?: any) => {
    return coreUploadImport(payload, config);
  }, [coreUploadImport]);

  const retryFailedJob = useCallback(async (jobId: string) => {
    try {
      const res = await client.post(`/import/jobs/${jobId}/retry-failed`);
      return res.data?.data || res.data;
    } catch (err) {
      console.error('retryFailedJob failed:', err);
      throw err;
    }
  }, [client]);

  const commitImport = useCallback(async (payload: any) => {
    return coreCommitImport(payload);
  }, [coreCommitImport]);

  return {
    loading,
    fetchImportHistory,
    validateImport,
    fetchJobProgress,
    uploadImport,
    retryFailedJob,
    commitImport,
  };
}
