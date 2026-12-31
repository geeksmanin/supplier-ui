import { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '@geeksman/core-ui';
import { WarehouseSummaryMetrics } from '../components/WarehouseHub.types';

export interface UseWarehouseHubResult {
  loading: boolean;
  metrics: WarehouseSummaryMetrics;
  recentGRNs: any[];
  refetch: () => Promise<void>;
  onNavigate: (path: string) => void;
}

export function useWarehouseHub(limit = 5): UseWarehouseHubResult {
  const navigate = useNavigate();
  const [loading, setLoading] = useState<boolean>(false);
  const [metrics, setMetrics] = useState<WarehouseSummaryMetrics>({});
  const [recentGRNs, setRecentGRNs] = useState<any[]>([]);

  const refetch = useCallback(async () => {
    setLoading(true);
    try {
      const [grnRes] = await Promise.all([
        apiClient.get('/inventory/grns', { params: { limit } }).catch(() => null),
      ]);

      const grnData = grnRes?.data?.data || [];
      const grnList = Array.isArray(grnData) ? grnData : [];

      setRecentGRNs(grnList);
      setMetrics({
        totalGRNs: grnList.length,
        pendingGRNApproval: grnList.filter((g: any) => g.status === 'pending_approval').length,
      });
    } catch (err) {
      console.error('Failed to load warehouse hub data:', err);
    } finally {
      setLoading(false);
    }
  }, [limit]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return {
    loading,
    metrics,
    recentGRNs,
    refetch,
    onNavigate: navigate,
  };
}
