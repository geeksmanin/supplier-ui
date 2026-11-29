import { useState, useCallback } from 'react';
import { apiClient } from '@geeksman/core-ui';

export function useCRMAnalytics() {
  const [loading, setLoading] = useState(false);
  const [analytics, setAnalytics] = useState<any>(null);
  const [logs, setLogs] = useState<any[]>([]);

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('/crm/analytics');
      const data = res.data?.data || res.data;
      setAnalytics(data);
      return data;
    } catch (err) {
      console.error('Failed to fetch CRM analytics:', err);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchObservatoryLogs = useCallback(async (limit: number = 25) => {
    try {
      const res = await apiClient.get(`/crm/observatory/logs?limit=${limit}`);
      const list = res.data?.data || res.data || [];
      setLogs(list);
      return list;
    } catch (err) {
      console.error('Failed to fetch observatory logs:', err);
      return [];
    }
  }, []);

  return {
    loading,
    analytics,
    logs,
    fetchAnalytics,
    fetchObservatoryLogs,
  };
}
