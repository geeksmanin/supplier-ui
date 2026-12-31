import { apiClient } from '@geeksman/core-ui';

export async function loginWithCredentials(payload: {
  tenant_code: string;
  email: string;
  password: string;
}) {
  const response = await apiClient.post('/users/login', payload);
  return response.data?.data;
}
