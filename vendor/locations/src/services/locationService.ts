import { apiClient, createApiClient, fetchLocationsList } from '@geeksman/core-ui';
import type { FetchLocationsOptions } from '@geeksman/core-ui';

export { fetchLocationsList };
export type { FetchLocationsOptions };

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
