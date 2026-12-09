import { apiClient } from '@geeksman/core-ui';

export interface PosQuickWalkinPayload {
  phone: string;
  name: string;
  address: string;
  city?: string;
  state?: string;
  pincode?: string;
  gst_registered: boolean;
  gstin?: string;
  legal_name?: string;
}

export async function createQuickWalkinCustomer(payload: PosQuickWalkinPayload): Promise<any> {
  const res = await apiClient.post('/contacts/quick-walkin', payload);
  return res.data?.data || res.data;
}
