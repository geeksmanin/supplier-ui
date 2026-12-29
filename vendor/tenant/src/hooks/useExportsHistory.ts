import { useState, useEffect } from 'react';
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

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get('/crm/exports');
      if (res.data) {
        setJobs(res.data);
      }
    } catch (err) {
      console.error('Failed to fetch exports history:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  useEffect(() => {
    const hasRunningJobs = jobs.some(j => j.status === 'pending' || j.status === 'processing');
    if (!hasRunningJobs) return;

    const interval = setInterval(async () => {
      try {
        const res = await apiClient.get('/crm/exports');
        if (res.data) {
          setJobs(res.data);
        }
      } catch (err) {
        console.error('Polling exports failed:', err);
      }
    }, 4000);

    return () => clearInterval(interval);
  }, [jobs]);

  return { jobs, loading, fetchJobs };
}
