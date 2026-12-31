import { apiClient, createApiClient } from '@geeksman/core-ui';

export interface CoreLocationItem {
  id: string;
  code?: string;
  name?: string;
  business_code?: string;
  parent_id?: string | null;
  role?: string;
  is_sellable?: boolean;
  [key: string]: any;
}

export interface FetchLocationsOptions {
  limit?: number;
  search?: string;
  is_sellable?: boolean;
}

export async function fetchLocationsList(options: FetchLocationsOptions = {}): Promise<CoreLocationItem[]> {
  try {
    const res = await apiClient.get('/locations', {
      params: {
        limit: options.limit ?? 1000,
        ...(options.search ? { search: options.search } : {}),
        ...(options.is_sellable !== undefined ? { is_sellable: options.is_sellable } : {}),
      },
    });
    return res.data?.data || res.data || [];
  } catch {
    return [];
  }
}

const locClient = createApiClient({ suffix: '/locations' });

export async function fetchLocationTree() {
  return apiClient.get('/locations/tree');
}

export async function fetchLocationTypes(params: { page?: number; limit?: number; search?: string } = {}) {
  return locClient.get('/location-types', { params });
}

export async function fetchLocationById(id: string) {
  return apiClient.get(`/locations/${id}`);
}

export async function searchLocations(params: Record<string, any>) {
  return apiClient.get('/locations/search', { params });
}

export async function createLocation(data: Record<string, any>) {
  return apiClient.post('/locations', data);
}

export async function updateLocation(id: string, data: Record<string, any>) {
  return apiClient.put(`/locations/${id}`, data);
}

export async function deleteLocationById(id: string) {
  return apiClient.delete(`/locations/${id}`);
}
