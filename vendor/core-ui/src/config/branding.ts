import { apiClient } from '../api/client';

/**
 * Fetches backend version metadata from the core /version endpoint.
 */
export async function fetchBackendVersion(): Promise<any> {
  const res = await apiClient.get('/version');
  return res.data?.data || res.data;
}
