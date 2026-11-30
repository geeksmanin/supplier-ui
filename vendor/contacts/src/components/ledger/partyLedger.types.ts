export type PartyVoucherType =
  | 'OPENING_BALANCE'
  | 'SALES_INVOICE'
  | 'PURCHASE_BILL'
  | 'RECEIPT'
  | 'PAYMENT'
  | 'DEBIT_NOTE'
  | 'CREDIT_NOTE'
  | 'REVERSAL';

export type PartyEntryType = 'DEBIT' | 'CREDIT';
export type PartyBalanceType = 'RECEIVABLE' | 'PAYABLE' | 'SETTLED';
export type PartyVoucherStatus = 'POSTED' | 'VOIDED';
export type PartyLedgerTarget = 'PARTY_LEDGER' | 'PARTY_CONTRA';

export interface PartyBalanceResponse {
  organisation_id: string;
  organisation_name?: string;
  organisation_code?: string;
  organisation_type_id?: string;
  organisation_type?: string;
  total_debit: number;
  total_credit: number;
  net_balance: number;
  balance_type: PartyBalanceType;
  last_transaction_date?: string | null;
}

export interface PartyStatementRow {
  id: number;
  voucher_id: number;
  voucher_number: string;
  voucher_type: PartyVoucherType;
  transaction_date: string;
  entry_type: PartyEntryType;
  debit: number;
  credit: number;
  running_balance: number;
  balance_type: PartyBalanceType;
  reference?: string;
  narration?: string;
  branch_code?: string;
}

export interface PartyStatementResponse {
  organisation_id: string;
  organisation_name?: string;
  organisation_code?: string;
  organisation_type?: string;
  opening_balance_bf: number;
  opening_balance_type: PartyBalanceType;
  period_debit: number;
  period_credit: number;
  closing_balance: number;
  closing_balance_type: PartyBalanceType;
  entries: PartyStatementRow[];
  total: number;
  page: number;
  limit: number;
}

export interface PartyVoucherEntryItem {
  id: number;
  voucher_id: number;
  voucher_number: string;
  voucher_type: PartyVoucherType;
  ledger_target: PartyLedgerTarget;
  organisation_id?: string;
  account_code: string;
  entry_type: PartyEntryType;
  amount: number;
  transaction_date: string;
  reference?: string;
  narration?: string;
  branch_code?: string;
}

export interface PartyVoucherHeaderSummary {
  voucher_id: number;
  voucher_number: string;
  voucher_type: PartyVoucherType;
  status: PartyVoucherStatus;
  total_debit: number;
  total_credit: number;
  reference?: string;
  narration?: string;
  transaction_date: string;
}

export interface VoucherReferenceEntriesResponse {
  reference?: string;
  voucher_id?: number;
  vouchers: PartyVoucherHeaderSummary[];
  entries: PartyVoucherEntryItem[];
  total: number;
}

export interface PostOpeningBalanceRequest {
  entry_type: PartyEntryType;
  amount: number;
  transaction_date?: string;
  reference?: string;
  narration?: string;
}

export interface PostPartyEntryRequest {
  organisation_id?: string;
  voucher_type: PartyVoucherType;
  entry_type?: PartyEntryType;
  amount: number;
  transaction_date?: string;
  reference?: string;
  contra_account?: string;
  narration?: string;
  branch_code?: string;
}

export interface VoidPartyVoucherRequest {
  reason?: string;
}

export interface PartyVoucherResponse {
  voucher_id: number;
  voucher_number: string;
  voucher_type: PartyVoucherType;
  organisation_id: string;
  entry_type: PartyEntryType;
  amount: number;
  transaction_date: string;
  reference?: string;
  narration?: string;
  branch_code?: string;
  status: PartyVoucherStatus;
  idempotent_hit?: boolean;
}

export interface PartyLedgerListFilter {
  search?: string;
  organisation_type?: string;
  organisation_type_id?: string;
  balance_type?: PartyBalanceType | '';
  branch_code?: string;
  page?: number;
  limit?: number;
}

export interface PartyStatementFilter {
  from_date?: string;
  to_date?: string;
  voucher_type?: PartyVoucherType | '';
  branch_code?: string;
  page?: number;
  limit?: number;
}

export interface PartyLedgerListResult {
  items: PartyBalanceResponse[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const VOUCHER_TYPE_OPTIONS: Array<{ value: PartyVoucherType; label: string; defaultDirection: PartyEntryType; defaultContra: string }> = [
  { value: 'SALES_INVOICE', label: 'Sales Invoice', defaultDirection: 'DEBIT', defaultContra: 'SALES' },
  { value: 'RECEIPT', label: 'Receipt (Collection)', defaultDirection: 'CREDIT', defaultContra: 'RECEIPT' },
  { value: 'PURCHASE_BILL', label: 'Purchase Bill', defaultDirection: 'CREDIT', defaultContra: 'PURCHASE' },
  { value: 'PAYMENT', label: 'Payment (Payout)', defaultDirection: 'DEBIT', defaultContra: 'PAYMENT' },
  { value: 'DEBIT_NOTE', label: 'Debit Note', defaultDirection: 'DEBIT', defaultContra: 'ADJUSTMENT' },
  { value: 'CREDIT_NOTE', label: 'Credit Note', defaultDirection: 'CREDIT', defaultContra: 'ADJUSTMENT' },
];

export const BALANCE_TYPE_OPTIONS: Array<{ value: string; label: string }> = [
  { value: '', label: 'All Balances' },
  { value: 'RECEIVABLE', label: 'Receivable (Dr)' },
  { value: 'PAYABLE', label: 'Payable (Cr)' },
  { value: 'SETTLED', label: 'Settled (₹0)' },
];

export const ORG_TYPE_FILTER_OPTIONS: Array<{ value: string; label: string }> = [
  { value: '', label: 'All Parties' },
  { value: 'CUSTOMER', label: 'Customers' },
  { value: 'SUPPLIER', label: 'Suppliers' },
  { value: 'VENDOR', label: 'Vendors' },
];

export function formatINR(amount: number | undefined | null): string {
  const num = typeof amount === 'number' && !Number.isNaN(amount) ? Math.abs(amount) : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(num);
}

export function formatLedgerDate(iso?: string | null): string {
  if (!iso) return '—';
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  return dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function balanceBadgePalette(type?: PartyBalanceType): { bg: string; color: string; label: string } {
  if (type === 'RECEIVABLE') {
    return { bg: 'var(--color-success-bg, #ecfdf5)', color: 'var(--color-success, #047857)', label: 'RECEIVABLE (Dr)' };
  }
  if (type === 'PAYABLE') {
    return { bg: 'var(--color-danger-bg, #fef2f2)', color: 'var(--color-danger, #b91c1c)', label: 'PAYABLE (Cr)' };
  }
  return { bg: 'var(--color-surface-subtle, #f1f5f9)', color: 'var(--color-text-muted, #475569)', label: 'SETTLED' };
}
