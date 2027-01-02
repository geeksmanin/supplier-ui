import { useState, useEffect, useCallback } from 'react';
import { apiClient } from '@geeksman/core-ui';

export interface ExportJob {
  id: string;
  entity_type: string;
  format: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  error_message?: string;
  file_path?: string;
  file_size: number;
  filters?: string;
  created_at: string;
  completed_at?: string;
}

export function useExportsHistory() {
  const [jobs, setJobs] = useState<ExportJob[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchJobs = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await apiClient.get('/crm/exports');
      const raw = res.data?.data ?? res.data;
      setJobs(Array.isArray(raw) ? raw : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch exports history');
      setJobs([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  useEffect(() => {
    const hasRunningJobs = jobs.some((j) => j.status === 'pending' || j.status === 'processing');
    if (!hasRunningJobs) return;

    const interval = setInterval(async () => {
      try {
        const res = await apiClient.get('/crm/exports');
        const raw = res.data?.data ?? res.data;
        if (Array.isArray(raw)) {
          setJobs(raw);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Polling exports failed');
      }
    }, 4000);

    return () => clearInterval(interval);
  }, [jobs]);

  const downloadExportFile = useCallback((filePath: string) => {
    let downloadUrl = filePath || '';
    if (downloadUrl.startsWith('/api/v1/')) {
      const base = apiClient.defaults.baseURL || '';
      if (base.includes('/api/v1')) {
        const origin = base.substring(0, base.indexOf('/api/v1'));
        downloadUrl = origin + downloadUrl;
      } else if (base.startsWith('http')) {
        downloadUrl = base.replace(/\/+$/, '') + downloadUrl;
      }
    }
    const link = document.createElement('a');
    link.href = downloadUrl;
    const fileName = downloadUrl.substring(downloadUrl.lastIndexOf('/') + 1);
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, []);

  return { jobs, loading, error, fetchJobs, downloadExportFile };
}
