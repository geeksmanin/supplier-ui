import { apiClient } from '@geeksman/core-ui';

export interface WhatsAppConnectionInfo {
  connection_id: string;
  phone_number: string;
  display_name?: string;
  status: string;
  last_seen_at?: string;
}

export function normalizeWaEndpoint(endpoint: string): string {
  let clean = endpoint.replace(/^\/api\/v1/, '');
  if (!clean.startsWith('/')) clean = '/' + clean;

  if (clean.startsWith('/whatsapp')) {
    return `/notification${clean}`;
  }
  if (!clean.startsWith('/notification/whatsapp')) {
    return `/notification/whatsapp${clean}`;
  }
  return clean;
}

export async function waApiGet(endpoint: string) {
  const primary = normalizeWaEndpoint(endpoint);
  try {
    return await apiClient.get(primary);
  } catch (err: any) {
    if (err.response?.status === 404) {
      const direct = primary.replace('/notification/whatsapp', '/whatsapp');
      if (direct !== primary) {
        try {
          return await apiClient.get(direct);
        } catch (err2: any) {
          if (err2.response?.status !== 404) throw err2;
        }
      }
    }
    throw err;
  }
}

export async function waApiPost(endpoint: string, data?: any) {
  const primary = normalizeWaEndpoint(endpoint);
  try {
    return await apiClient.post(primary, data);
  } catch (err: any) {
    if (err.response?.status === 404) {
      const direct = primary.replace('/notification/whatsapp', '/whatsapp');
      if (direct !== primary) {
        try {
          return await apiClient.post(direct, data);
        } catch (err2: any) {
          if (err2.response?.status !== 404) throw err2;
        }
      }
    }
    throw err;
  }
}

export async function waApiDelete(endpoint: string) {
  const primary = normalizeWaEndpoint(endpoint);
  try {
    return await apiClient.delete(primary);
  } catch (err: any) {
    if (err.response?.status === 404) {
      const direct = primary.replace('/notification/whatsapp', '/whatsapp');
      if (direct !== primary) {
        try {
          return await apiClient.delete(direct);
        } catch (err2: any) {
          if (err2.response?.status !== 404) throw err2;
        }
      }
    }
    throw err;
  }
}
