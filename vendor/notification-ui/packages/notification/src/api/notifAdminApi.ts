import { apiClient } from '@geeksman/core-ui';

export async function notifAdminGet(endpoint: string, params?: Record<string, any>) {
  let clean = endpoint.replace(/^\/api\/v1/, '');
  if (!clean.startsWith('/')) clean = '/' + clean;
  if (!clean.startsWith('/notification')) {
    clean = `/notification${clean}`;
  }

  try {
    return await apiClient.get(clean, { params });
  } catch (err: any) {
    if (err.response?.status === 404) {
      const direct = clean.replace('/notification', '');
      try {
        return await apiClient.get(direct, { params });
      } catch (err2: any) {
        if (err2.response?.status !== 404) throw err2;
      }
    }
    throw err;
  }
}

export async function notifAdminPost(endpoint: string, data?: any) {
  let clean = endpoint.replace(/^\/api\/v1/, '');
  if (!clean.startsWith('/')) clean = '/' + clean;
  if (!clean.startsWith('/notification')) {
    clean = `/notification${clean}`;
  }

  try {
    return await apiClient.post(clean, data);
  } catch (err: any) {
    if (err.response?.status === 404) {
      const direct = clean.replace('/notification', '');
      try {
        return await apiClient.post(direct, data);
      } catch (err2: any) {
        if (err2.response?.status !== 404) throw err2;
      }
    }
    throw err;
  }
}
