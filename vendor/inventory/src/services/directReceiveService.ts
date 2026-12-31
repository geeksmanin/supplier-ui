import { apiClient } from '@geeksman/core-ui';

export interface DirectReceivePayload {
  po_id?: string;
  po_number?: string;
  supplier_id?: string;
  supplier_name?: string;
  variant_id: string;
  location_id: string;
  quantity: number;
  batch_code?: string;
  cost_price?: number;
  mfg_date?: string;
  expiry_date?: string;
  rejection_reason?: string;
  serial_numbers?: string[];
  narration?: string;
}

export async function submitDirectReceive(payload: DirectReceivePayload): Promise<any> {
  return apiClient.post('/inventory/receiving/direct-receive', payload);
}
