import { useState, useCallback } from 'react';
import { apiClient } from '@geeksman/core-ui';

export interface RFQFormPayload {
  rfq_number: string;
  company_id: number;
  branch_id: number;
  requested_by: number;
  status: string;
}

export function useRFQForm() {
  const [loading, setLoading] = useState(false);

  const fetchRFQ = useCallback(async (id: string) => {
    setLoading(true);
    try {
      const res = await apiClient.get(`/rfq/rfqs/${id}`);
      return res.data?.data ?? null;
    } finally {
      setLoading(false);
    }
  }, []);

  const saveRFQ = useCallback(async (id: string | undefined, payload: RFQFormPayload): Promise<string> => {
    if (id) {
      await apiClient.put(`/rfq/rfqs/${id}`, payload);
      return id;
    }
    const res = await apiClient.post('/rfq/rfqs', payload);
    return String(res.data?.data?.id || 'new');
  }, []);

  return {
    loading,
    fetchRFQ,
    saveRFQ,
  };
}
