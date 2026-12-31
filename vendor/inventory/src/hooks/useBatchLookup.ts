import { apiClient } from '@geeksman/core-ui';

export interface BatchLookupOption {
  id: number;
  name: string;
}

export async function fetchBatchesByEntity(params: {
  entity_type: string;
  entity_id: string | number;
  page?: number;
  limit?: number;
}): Promise<BatchLookupOption[]> {
  const res = await apiClient.get('/batch/batchs', {
    params: {
      page: params.page ?? 1,
      limit: params.limit ?? 100,
      entity_type: params.entity_type,
      entity_id: String(params.entity_id),
    },
  });
  return res.data?.data
    ? (Array.isArray(res.data.data) ? res.data.data : [res.data.data]) as BatchLookupOption[]
    : [];
}

export async function createBatchForEntity(payload: Record<string, any>): Promise<BatchLookupOption | null> {
  const res = await apiClient.post('/batch/batchs', payload);
  return (res.data?.data || res.data || null) as BatchLookupOption | null;
}
