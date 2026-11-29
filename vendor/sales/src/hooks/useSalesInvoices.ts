import { useCallback } from 'react';
import { apiClient } from '@geeksman/core-ui';

export interface SalesPaymentSplitLinePayload {
  mode: string;
  amount: number;
  branch_bank_account_id?: string;
  party_bank_account_id?: string;
  reference?: string;
}

export interface ImmediateSalesPaymentInput {
  payment_mode: string;
  paid_amount: number;
  branch_bank_account_id?: string;
  party_bank_account_id?: string;
  reference?: string;
  notes?: string;
  split_lines?: SalesPaymentSplitLinePayload[];
}

export interface RecordSalesPaymentPayload {
  amount: number;
  payment_mode: string;
  payment_date?: string;
  branch_bank_account_id?: string;
  party_bank_account_id?: string;
  reference?: string;
  notes?: string;
  split_lines?: SalesPaymentSplitLinePayload[];
}

export interface SalesInvoiceSettlementSummary {
  invoice_id: number | string;
  invoice_number: string;
  total_amount: number;
  paid_amount: number;
  balance_amount: number;
  settlement_status: 'UNPAID' | 'PARTIALLY_PAID' | 'PAID' | string;
}

export interface UnifiedVoucherPosting {
  id: string;
  voucher_number: string;
  voucher_type: string;
  posting_date: string;
  status: string;
  narration: string;
  total_amount: number;
  lines: Array<{
    id: string;
    account_id: string;
    account_name?: string;
    account_code?: string;
    side: 'DEBIT' | 'CREDIT';
    amount: number;
    subledger_type?: string;
    subledger_id?: string;
    narration?: string;
  }>;
}

export async function fetchSalesInvoicesList(params?: Record<string, any>) {
  const res = await apiClient.get('/sales/salesinvoices', { params });
  return res.data;
}

export async function getSalesInvoiceById(invoiceId: string | number) {
  const res = await apiClient.get(`/sales/salesinvoices/${invoiceId}`);
  return res.data?.data;
}

export async function createSalesInvoice(payload: any, headers?: Record<string, string>) {
  const res = await apiClient.post('/sales/salesinvoices', payload, headers ? { headers } : undefined);
  return res.data?.data ?? res.data;
}

export async function updateSalesInvoice(invoiceId: string | number, payload: any) {
  const res = await apiClient.put(`/sales/salesinvoices/${invoiceId}`, payload);
  return res.data?.data;
}

export async function recordSalesInvoicePayment(invoiceId: string | number, payload: RecordSalesPaymentPayload) {
  const res = await apiClient.post(`/sales/salesinvoices/${invoiceId}/payments`, payload);
  return res.data?.data ?? res.data;
}

export async function getSalesInvoiceSettlement(invoiceId: string | number): Promise<SalesInvoiceSettlementSummary> {
  const res = await apiClient.get(`/sales/salesinvoices/${invoiceId}/settlement`);
  return res.data?.data;
}

export async function getSalesInvoicePostings(invoiceId: string | number): Promise<UnifiedVoucherPosting[]> {
  const res = await apiClient.get(`/sales/salesinvoices/${invoiceId}/postings`);
  return res.data?.data || [];
}

export function useSalesInvoicesApi() {
  const fetchList = useCallback((params?: Record<string, any>) => fetchSalesInvoicesList(params), []);
  const getById = useCallback((invoiceId: string | number) => getSalesInvoiceById(invoiceId), []);
  const create = useCallback((payload: any, headers?: Record<string, string>) => createSalesInvoice(payload, headers), []);
  const update = useCallback((invoiceId: string | number, payload: any) => updateSalesInvoice(invoiceId, payload), []);
  const recordPayment = useCallback(
    (invoiceId: string | number, payload: RecordSalesPaymentPayload) => recordSalesInvoicePayment(invoiceId, payload),
    []
  );
  const getSettlement = useCallback(
    (invoiceId: string | number) => getSalesInvoiceSettlement(invoiceId),
    []
  );
  const getPostings = useCallback(
    (invoiceId: string | number) => getSalesInvoicePostings(invoiceId),
    []
  );

  return {
    fetchSalesInvoicesList: fetchList,
    getSalesInvoiceById: getById,
    createSalesInvoice: create,
    updateSalesInvoice: update,
    recordSalesInvoicePayment: recordPayment,
    getSalesInvoiceSettlement: getSettlement,
    getSalesInvoicePostings: getPostings,
  };
}
