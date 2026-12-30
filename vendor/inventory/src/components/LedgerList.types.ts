export type LedgerMode = 'by-item' | 'by-location';

const LEDGER_SOURCE_GRN = 'grn' as const;
const LEDGER_SOURCE_INVENTORY_ORDER = 'inventory_order' as const;

export const formatLedgerSourceLabel = (source: string): string => {
  switch (source) {
    case LEDGER_SOURCE_GRN:
      return 'GRN';
    case LEDGER_SOURCE_INVENTORY_ORDER:
      return 'Inventory Order';
    default:
      return source || '-';
  }
};

export const formatLedgerSourceDisplayId = (row: {
  metadata?: Record<string, unknown>;
  Metadata?: Record<string, unknown>;
}): string => {
  const meta = row.metadata || row.Metadata || {};
  const num = meta.source_number;
  if (typeof num === 'string' && num.trim()) return num.trim();
  return '-';
};

export interface TransactionLedgerLine {
  id: number;
  variant_id: string;
  batch_id: number | null;
  qc_status: string;
  current_location_id: string | null;
  prev_location_id: string | null;
  current_location_root_id: string | null;
  prev_location_root_id: string | null;
  prev_qty: number;
  after_qty: number;
  source: string;
  source_id: string;
  transaction_type: string;
  created_by: string | null;
  updated_by?: string | null;
  created_at: string;
  metadata?: Record<string, unknown>;
  /** Legacy JSON key before Audit.Metadata gained a lowercase json tag */
  Metadata?: Record<string, unknown>;
  variant_name?: string;
}

export const buildVariantSelectLabel = (v: { id?: string | number; name?: string; sku_code?: string }): string => {
  const sku = v.sku_code || '';
  const name = v.name || '';
  if (sku && name) return `${sku} — ${name}`;
  return sku || name || String(v.id ?? '');
};
