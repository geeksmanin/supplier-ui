import { useEffect, useState, useCallback } from 'react';
import { useRefreshOnVisible } from '@geeksman/core-ui';
import { useCRMAnalytics } from '../../hooks/useCRMAnalytics';
import type { AnalyticsData, ObservatoryLog } from './CRMAnalyticsDashboard.types';

export function useCRMAnalyticsDashboard() {
  const { fetchAnalytics, fetchObservatoryLogs } = useCRMAnalytics();
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [logs, setLogs] = useState<ObservatoryLog[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isLive, setIsLive] = useState<boolean>(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [analyticsData, logsData] = await Promise.all([
        fetchAnalytics(),
        fetchObservatoryLogs(25),
      ]);
      setAnalytics(analyticsData);
      setLogs(logsData);
    } catch (err: any) {
      console.error('Failed to load CRM dashboard data:', err);
      setError(err?.message || 'Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  }, [fetchAnalytics, fetchObservatoryLogs]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (!isLive) return;
    const interval = setInterval(() => {
      loadData();
    }, 10000);
    return () => clearInterval(interval);
  }, [isLive, loadData]);

  useRefreshOnVisible(() => {
    loadData();
  });

  const handleToggleLive = useCallback(() => {
    setIsLive((prev) => !prev);
  }, []);

  return {
    analytics,
    logs,
    loading,
    error,
    isLive,
    handleToggleLive,
    loadData,
  };
}
