export interface SalesOrder {
  id: number;
  order_number: string;
  company_id: string;
  branch_id: string;
  business_code?: string;
  customer_id: string;
  customer_name_snapshot: string;
  status: string;
  fulfillment_status?: string;
  payment_status?: string;
  hold_reason?: string;
  hold_notes?: string;
  hold_placed_at?: string;
  hold_placed_by?: string;
  currency_code: string;
  exchange_rate: number;
  subtotal: number;
  discount_amount: number;
  tax_amount: number;
  shipping_amount: number;
  total_amount: number;
  notes?: string;
  order_date: string;
  expected_delivery_date?: string;
  created_at: string;
  updated_at: string;
  items?: any[];
}

export const SALES_ORDER_STATUS_TABS = [
  { label: 'All Orders', value: '' },
  { label: 'New', value: 'NEW', color: '#1d4ed8', bg: '#eff6ff', border: '#bfdbfe' },
  { label: 'On Hold', value: 'ON_HOLD', color: '#b45309', bg: '#fffbeb', border: '#fde68a' },
  { label: 'Processing', value: 'PROCESSING', color: '#7e22ce', bg: '#faf5ff', border: '#e9d5ff' },
  { label: 'Completed', value: 'COMPLETED', color: '#047857', bg: '#ecfdf5', border: '#a7f3d0' },
  { label: 'Cancelled', value: 'CANCELLED', color: '#b91c1c', bg: '#fef2f2', border: '#fecaca' },
];

export const getStatusBadgeStyle = (status: string) => {
  switch (status) {
    case 'NEW': return { bg: '#eff6ff', color: '#1d4ed8', border: '#bfdbfe' };
    case 'ON_HOLD': return { bg: '#fffbeb', color: '#b45309', border: '#fde68a' };
    case 'PROCESSING': return { bg: '#faf5ff', color: '#7e22ce', border: '#e9d5ff' };
    case 'COMPLETED': return { bg: '#ecfdf5', color: '#047857', border: '#a7f3d0' };
    case 'CANCELLED': return { bg: '#fef2f2', color: '#b91c1c', border: '#fecaca' };
    default: return { bg: '#f1f5f9', color: '#475569', border: '#e2e8f0' };
  }
};
