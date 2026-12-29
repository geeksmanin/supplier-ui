export type StockDimensionType = 'LOCATIONS' | 'SUPPLIERS' | 'CUSTOMERS' | 'PO_INCOMING';
export type StockLedgerSubView = 'summary' | 'journal';

export interface LedgerSummaryRow {
  variant_id: string;
  variant_name?: string;
  product_name?: string;
  sku_code?: string;
  unit?: string;
  batch_code: string;
  batch_display_name?: string;
  batch_id?: number;
  debit_qty: number;
  credit_qty: number;
  net_balance: number;
  serials_count?: number;
  serials?: string[];
}

export interface LedgerJournalEntry {
  id: number | string;
  voucher_id: string | number;
  voucher_number: string;
  voucher_type: string;
  transaction_date: string;
  entry_type: 'DEBIT' | 'CREDIT';
  account_code: string;
  variant_id: string;
  variant_name?: string;
  product_name?: string;
  sku_code?: string;
  unit?: string;
  batch_code?: string;
  quantity: number;
  running_balance?: number;
  narration?: string;
  serial_numbers?: string[];
}

export interface StockSummaryKPIs {
  totalStock: number;
  totalInward: number;
  totalOutward: number;
  activeBatches: number;
  unitLabel?: string;
}

export interface SerialInspectionTarget {
  variant_id: string;
  variant_name?: string;
  batch_code?: string;
  account_code?: string;
}

export interface StockLedgerSerialModalViewProps {
  row: LedgerSummaryRow;
  totalCount: number;
  onClose: () => void;
  onNavigateToPassport: (serialNo: string) => void;
}
