import React, { useMemo } from 'react';
import { Button, Column, DataTable, Input, Select, SelectOption } from '@geeksman/core-ui';
import { 
  Package, 
  ArrowDownLeft, 
  ArrowUpRight, 
  Layers, 
  RefreshCw, 
  Plus, 
  Search, 
  Calendar, 
  SlidersHorizontal,
  FileText,
  Barcode,
  ExternalLink,
  X
} from 'lucide-react';
import { 
  StockDimensionType, 
  StockLedgerSubView, 
  LedgerSummaryRow, 
  LedgerJournalEntry, 
  StockSummaryKPIs 
} from './StockLedgerView.types';

export interface StockLedgerDesktopProps {
  dimensionType: StockDimensionType;
  setDimensionType: (dim: StockDimensionType) => void;
  selectedAccountCode: string;
  setSelectedAccountCode: (code: string) => void;
  dimensionOptions: SelectOption[];
  ledgerOptions: SelectOption[];
  subView: StockLedgerSubView;
  setSubView: (v: StockLedgerSubView) => void;
  summaries: LedgerSummaryRow[];
  journalEntries: LedgerJournalEntry[];
  kpis: StockSummaryKPIs;
  loading: boolean;
  onRefresh: () => void;
  onOpenPostVoucher: () => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  variantIdFilter: string;
  setVariantIdFilter: (id: string) => void;
  variantsList: SelectOption[];
  dateFrom: string;
  setDateFrom: (d: string) => void;
  dateTo: string;
  setDateTo: (d: string) => void;
  selectedSerialRow: LedgerSummaryRow | null;
  setSelectedSerialRow: (row: LedgerSummaryRow | null) => void;
  onNavigateToPassport: (serialNo: string) => void;
}

import { StockLedgerSerialModal } from './StockLedgerSerialModal';
import { StockLedgerKPIStrip } from './StockLedgerKPIStrip';
import { StockLedgerDesktopToolbar } from './StockLedgerDesktopToolbar';
import { ledgerDesktopStyles as dStyles } from './StockLedgerView.styles';

export const StockLedgerDesktop: React.FC<StockLedgerDesktopProps> = ({
  dimensionType,
  setDimensionType,
  selectedAccountCode,
  setSelectedAccountCode,
  dimensionOptions,
  ledgerOptions,
  subView,
  setSubView,
  summaries,
  journalEntries,
  kpis,
  loading,
  onRefresh,
  onOpenPostVoucher,
  searchQuery,
  setSearchQuery,
  variantIdFilter,
  setVariantIdFilter,
  variantsList,
  dateFrom,
  setDateFrom,
  dateTo,
  setDateTo,
  selectedSerialRow,
  setSelectedSerialRow,
  onNavigateToPassport,
}) => {
  const formatVariantDisplay = (row: { variant_name?: string; product_name?: string; sku_code?: string; variant_id: string }) => {
    if (row.variant_name && row.variant_name !== row.variant_id) return row.variant_name;
    if (row.product_name && row.product_name !== row.variant_id) return row.product_name;
    if (row.sku_code) return row.sku_code;
    return row.variant_id ? `Item #${row.variant_id.slice(-8)}` : 'Unknown Item';
  };

  const formatQtyWithUnit = (qty: number, unit?: string) => {
    const num = qty.toLocaleString();
    return unit && unit.trim() ? `${num} ${unit.trim()}` : num;
  };

  const summaryColumns: Column<LedgerSummaryRow>[] = useMemo(() => [
    {
      key: 'variant_name',
      label: 'Item Variant / SKU',
      sortable: true,
      render: (_val, row) => (
        <div>
          <div style={dStyles.titleBold}>{formatVariantDisplay(row)}</div>
          {row.sku_code && <div style={dStyles.skuSub}>SKU: {row.sku_code}</div>}
        </div>
      ),
    },
    {
      key: 'batch_code',
      label: 'Batch Code',
      sortable: true,
      render: (_val, row) => (
        <span style={dStyles.batchBadge}>
          {row.batch_display_name || row.batch_code || 'DEFAULT'}
        </span>
      ),
    },
    {
      key: 'debit_qty',
      label: 'Total Inward (Debit)',
      align: 'right',
      sortable: true,
      render: (_val, row) => (
        <span style={dStyles.debitLight}>
          +{formatQtyWithUnit(row.debit_qty, row.unit)}
        </span>
      ),
    },
    {
      key: 'credit_qty',
      label: 'Total Outward (Credit)',
      align: 'right',
      sortable: true,
      render: (_val, row) => (
        <span style={dStyles.creditLight}>
          -{formatQtyWithUnit(row.credit_qty, row.unit)}
        </span>
      ),
    },
    {
      key: 'net_balance',
      label: 'Current Balance',
      align: 'right',
      sortable: true,
      render: (_val, row) => (
        <span style={{ fontWeight: '700', color: row.net_balance > 0 ? '#0f172a' : '#94a3b8' }}>
          {formatQtyWithUnit(row.net_balance, row.unit)}
        </span>
      ),
    },
    {
      key: 'serials_count',
      label: 'Serial Units',
      align: 'center',
      render: (_val, row) =>
        row.serials_count && row.serials_count > 0 ? (
          <button
            type="button"
            onClick={() => setSelectedSerialRow(row)}
            style={{
              border: '1px solid #bfdbfe',
              backgroundColor: '#eff6ff',
              color: '#2563eb',
              padding: '4px 10px',
              borderRadius: '6px',
              fontSize: '0.78rem',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <Barcode size={13} />
            View {row.serials_count} Serials
          </button>
        ) : (
          <span style={dStyles.mutedDash}>—</span>
        ),
    },
  ], [setSelectedSerialRow]);

  const journalColumns: Column<LedgerJournalEntry>[] = useMemo(() => [
    {
      key: 'voucher_number',
      label: 'Voucher No / Ref',
      sortable: true,
      render: (_val, entry) => (
        <span style={dStyles.voucherBlue}>
          {entry.voucher_number || `#${entry.voucher_id}`}
        </span>
      ),
    },
    {
      key: 'transaction_date',
      label: 'Date',
      sortable: true,
      render: (_val, entry) => (
        <span style={dStyles.dateCol}>
          {entry.transaction_date ? entry.transaction_date.slice(0, 16).replace('T', ' ') : '-'}
        </span>
      ),
    },
    {
      key: 'voucher_type',
      label: 'Type',
      render: (_val, entry) => (
        <span style={dStyles.typeBadge}>
          {entry.voucher_type}
        </span>
      ),
    },
    {
      key: 'variant_name',
      label: 'Item Variant',
      sortable: true,
      render: (_val, entry) => (
        <div>
          <div style={dStyles.titleMedium}>{formatVariantDisplay(entry)}</div>
          {entry.sku_code && <div style={dStyles.skuSubSm}>SKU: {entry.sku_code}</div>}
        </div>
      ),
    },
    {
      key: 'batch_code',
      label: 'Batch',
      render: (_val, entry) => (
        <span style={dStyles.monoSm}>{entry.batch_code || '-'}</span>
      ),
    },
    {
      key: 'debit_qty',
      label: 'Debit (Inward)',
      align: 'right',
      render: (_val, entry) => (
        <span style={dStyles.debitBold}>
          {entry.entry_type === 'DEBIT' ? `+${formatQtyWithUnit(entry.quantity, entry.unit)}` : '—'}
        </span>
      ),
    },
    {
      key: 'credit_qty',
      label: 'Credit (Outward)',
      align: 'right',
      render: (_val, entry) => (
        <span style={dStyles.creditBold}>
          {entry.entry_type === 'CREDIT' ? `-${formatQtyWithUnit(entry.quantity, entry.unit)}` : '—'}
        </span>
      ),
    },
    {
      key: 'running_balance',
      label: 'Running Balance',
      align: 'right',
      render: (_val, entry) => (
        <span style={dStyles.balBold}>
          {entry.running_balance !== undefined ? formatQtyWithUnit(entry.running_balance, entry.unit) : '—'}
        </span>
      ),
    },
    {
      key: 'narration',
      label: 'Narration',
      render: (_val, entry) => (
        <span style={dStyles.narration}>{entry.narration || '—'}</span>
      ),
    },
  ], []);

  return (
    <div style={dStyles.root}>
      <StockLedgerDesktopToolbar
        dimensionType={dimensionType}
        setDimensionType={setDimensionType}
        dimensionOptions={dimensionOptions}
        selectedAccountCode={selectedAccountCode}
        setSelectedAccountCode={setSelectedAccountCode}
        ledgerOptions={ledgerOptions}
        variantIdFilter={variantIdFilter}
        setVariantIdFilter={setVariantIdFilter}
        variantsList={variantsList}
        dateFrom={dateFrom}
        setDateFrom={setDateFrom}
        dateTo={dateTo}
        setDateTo={setDateTo}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        loading={loading}
        onRefresh={onRefresh}
        onOpenPostVoucher={onOpenPostVoucher}
      />

      <StockLedgerKPIStrip kpis={kpis} variant="desktop" />

      {/* Sub-View Navigation Tabs */}
      <div style={dStyles.tabRow}>
        <button
          type="button"
          onClick={() => setSubView('summary')}
          style={{
            padding: '0.65rem 0.25rem',
            border: 'none',
            borderBottom: subView === 'summary' ? '2.5px solid #2563eb' : '2.5px solid transparent',
            background: 'none',
            fontSize: '0.92rem',
            fontWeight: subView === 'summary' ? '700' : '500',
            color: subView === 'summary' ? '#2563eb' : '#64748b',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <Layers size={17} />
          Current Stock Summary (By Variant & Batch)
          <span style={{ backgroundColor: subView === 'summary' ? '#eff6ff' : '#f1f5f9', color: subView === 'summary' ? '#2563eb' : '#64748b', borderRadius: '10px', padding: '2px 8px', fontSize: '0.75rem' }}>
            {summaries.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSubView('journal')}
          style={{
            padding: '0.65rem 0.25rem',
            border: 'none',
            borderBottom: subView === 'journal' ? '2.5px solid #2563eb' : '2.5px solid transparent',
            background: 'none',
            fontSize: '0.92rem',
            fontWeight: subView === 'journal' ? '700' : '500',
            color: subView === 'journal' ? '#2563eb' : '#64748b',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <FileText size={17} />
          Detailed Voucher Journal (Running Balance)
          <span style={{ backgroundColor: subView === 'journal' ? '#eff6ff' : '#f1f5f9', color: subView === 'journal' ? '#2563eb' : '#64748b', borderRadius: '10px', padding: '2px 8px', fontSize: '0.75rem' }}>
            {journalEntries.length}
          </span>
        </button>
      </div>

      {/* Main Content Area powered by DataTable */}
      <div style={dStyles.tablePanel}>
        {subView === 'summary' ? (
          <DataTable
            columns={summaryColumns}
            data={summaries}
            loading={loading}
            searchVal={searchQuery}
            setSearchVal={setSearchQuery}
            hideSearch
            hideAutoActionColumn
            pageSize={25}
            onRowClick={(row) => {
              if (row.serials && row.serials.length > 0) setSelectedSerialRow(row);
              else if (row.batch_code && row.batch_code !== 'DEFAULT') setSearchQuery(row.batch_code);
            }}
          />
        ) : (
          <DataTable
            columns={journalColumns}
            data={journalEntries}
            loading={loading}
            searchVal={searchQuery}
            setSearchVal={setSearchQuery}
            hideSearch
            hideAutoActionColumn
            pageSize={25}
            onRowClick={(entry) => {
              if (entry.batch_code) setSearchQuery(entry.batch_code);
            }}
          />
        )}
      </div>

      <StockLedgerSerialModal
        row={selectedSerialRow}
        variant="desktop"
        onClose={() => setSelectedSerialRow(null)}
        onNavigateToPassport={onNavigateToPassport}
      />
    </div>
  );
};
