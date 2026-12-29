import React, { useState } from 'react';
import { DataListMobile, Select, SelectOption } from '@geeksman/core-ui';
import { 
  Package, 
  ArrowDownLeft, 
  ArrowUpRight, 
  Layers, 
  Plus, 
  Search, 
  Filter, 
  X, 
  Barcode, 
  ExternalLink,
  FileText
} from 'lucide-react';
import { 
  StockDimensionType, 
  StockLedgerSubView, 
  LedgerSummaryRow, 
  LedgerJournalEntry, 
  StockSummaryKPIs 
} from './StockLedgerView.types';

export interface StockLedgerMobileProps {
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
import { ledgerMobileStyles as mStyles } from './StockLedgerView.styles';

export const StockLedgerMobile: React.FC<StockLedgerMobileProps> = ({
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
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [visibleSummaryCount, setVisibleSummaryCount] = useState(15);
  const [visibleJournalCount, setVisibleJournalCount] = useState(15);

  return (
    <div style={mStyles.root}>
      {/* Single Top Search Bar with Filter Icon (Rule 11) */}
      <div style={mStyles.searchRow}>
        <div style={mStyles.searchWrap}>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search items, vouchers..."
            style={{
              width: '100%',
              height: '42px',
              padding: '0 12px 0 36px',
              borderRadius: '12px',
              border: '1px solid #cbd5e1',
              backgroundColor: '#ffffff',
              fontSize: '0.88rem',
              boxSizing: 'border-box',
              outline: 'none',
            }}
          />
          <Search size={16} style={mStyles.searchIcon} />
        </div>

        {/* Filter Trigger Button (Clean Frameless Icon - Rule 11) */}
        <button
          type="button"
          onClick={() => setFilterDrawerOpen(true)}
          style={{
            height: '42px',
            width: '42px',
            borderRadius: '12px',
            border: '1px solid #cbd5e1',
            backgroundColor: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            color: '#2563eb',
          }}
        >
          <Filter size={18} />
        </button>
      </div>

      {/* Active Filter Chips */}
      <div style={mStyles.pillRow}>
        <span style={mStyles.pillActive}>
          {dimensionType}: {ledgerOptions.find(o => o.value === selectedAccountCode)?.label || selectedAccountCode || 'All'}
        </span>
        {variantIdFilter && (
          <span style={mStyles.pillDefault}>
            Item: {variantIdFilter}
          </span>
        )}
      </div>

      <StockLedgerKPIStrip kpis={kpis} variant="mobile" />

      {/* Sub-View Navigation Tabs */}
      <div style={mStyles.tabRow}>
        <button
          type="button"
          onClick={() => setSubView('summary')}
          style={{
            flex: 1,
            padding: '10px 4px',
            border: 'none',
            borderBottom: subView === 'summary' ? '2px solid #2563eb' : '2px solid transparent',
            background: 'none',
            fontSize: '0.85rem',
            fontWeight: subView === 'summary' ? '700' : '500',
            color: subView === 'summary' ? '#2563eb' : '#64748b',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            cursor: 'pointer',
          }}
        >
          <Layers size={15} />
          Summary ({summaries.length})
        </button>
        <button
          type="button"
          onClick={() => setSubView('journal')}
          style={{
            flex: 1,
            padding: '10px 4px',
            border: 'none',
            borderBottom: subView === 'journal' ? '2px solid #2563eb' : '2px solid transparent',
            background: 'none',
            fontSize: '0.85rem',
            fontWeight: subView === 'journal' ? '700' : '500',
            color: subView === 'journal' ? '#2563eb' : '#64748b',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            cursor: 'pointer',
          }}
        >
          <FileText size={15} />
          Journal ({journalEntries.length})
        </button>
      </div>

      {/* List Items Powered by DataListMobile */}
      {subView === 'summary' ? (
        <DataListMobile
          items={summaries.slice(0, visibleSummaryCount)}
          loading={loading}
          keyExtractor={(row) => `${row.variant_id}-${row.batch_code}-${row.batch_id || 0}`}
          cardProps={(row) => {
            const title =
              (row.variant_name && row.variant_name !== row.variant_id ? row.variant_name : '') ||
              (row.product_name && row.product_name !== row.variant_id ? row.product_name : '') ||
              row.sku_code ||
              `Item #${(row.variant_id || '').slice(-8)}`;
            const unitSuffix = row.unit && row.unit.trim() ? ` ${row.unit.trim()}` : '';
            return {
              title,
              subtitle: row.sku_code ? `SKU: ${row.sku_code}` : undefined,
              badge: {
                label: row.batch_display_name || row.batch_code || 'DEFAULT',
                color: '#334155',
                bg: '#f1f5f9',
              },
              attributes: [
                { label: 'Inward', value: `+${row.debit_qty.toLocaleString()}${unitSuffix}` },
                { label: 'Outward', value: `-${row.credit_qty.toLocaleString()}${unitSuffix}` },
              ],
              footerLeft: (
                <span style={mStyles.titleBold}>
                  {row.net_balance.toLocaleString()}
                  {unitSuffix}
                </span>
              ),
              actions:
                row.serials_count && row.serials_count > 0
                  ? [
                      {
                        label: `Serials (${row.serials_count})`,
                        onClick: () => setSelectedSerialRow(row),
                        icon: <Barcode size={14} />,
                        variant: 'secondary' as const,
                      },
                    ]
                  : undefined,
            };
          }}
          emptyState={{
            title: 'No stock holdings found',
            description: 'Try changing the location or item filter.',
          }}
          pagination={
            visibleSummaryCount < summaries.length
              ? {
                  hasMore: true,
                  totalCount: summaries.length,
                  onLoadMore: () => setVisibleSummaryCount((prev) => prev + 15),
                }
              : undefined
          }
        />
      ) : (
        <DataListMobile
          items={journalEntries.slice(0, visibleJournalCount)}
          loading={loading}
          keyExtractor={(entry) => `${entry.id || entry.voucher_id}-${entry.variant_id}-${entry.batch_code || ''}`}
          cardProps={(entry) => {
            const title = entry.voucher_number || `#${entry.voucher_id}`;
            const itemName =
              (entry.variant_name && entry.variant_name !== entry.variant_id ? entry.variant_name : '') ||
              entry.sku_code ||
              `Item #${(entry.variant_id || '').slice(-8)}`;
            const unitSuffix = entry.unit && entry.unit.trim() ? ` ${entry.unit.trim()}` : '';
            return {
              title,
              subtitle: itemName,
              badge: {
                label: entry.voucher_type,
                color: '#475569',
                bg: '#f1f5f9',
              },
              attributes: [
                { label: 'Date', value: entry.transaction_date ? entry.transaction_date.slice(0, 10) : '-' },
                ...(entry.batch_code ? [{ label: 'Batch', value: entry.batch_code }] : []),
              ],
              footerLeft: (
                <span style={{ fontWeight: '700', color: entry.entry_type === 'DEBIT' ? '#16a34a' : '#d97706' }}>
                  {entry.entry_type === 'DEBIT' ? `+${entry.quantity}` : `-${entry.quantity}`}
                  {unitSuffix}
                </span>
              ),
              footerRight: entry.narration ? (
                <span style={mStyles.narration}>{entry.narration}</span>
              ) : undefined,
            };
          }}
          emptyState={{
            title: 'No voucher journal entries found',
            description: 'Try adjusting the date range or search query.',
          }}
          pagination={
            visibleJournalCount < journalEntries.length
              ? {
                  hasMore: true,
                  totalCount: journalEntries.length,
                  onLoadMore: () => setVisibleJournalCount((prev) => prev + 15),
                }
              : undefined
          }
        />
      )}

      {/* Floating Action Button (FAB) for Post Stock Voucher (Strict Rule 11) */}
      <button
        type="button"
        onClick={onOpenPostVoucher}
        aria-label="Post Stock Voucher"
        style={{
          position: 'fixed',
          bottom: '84px',
          right: '20px',
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          backgroundColor: '#2563eb',
          color: '#ffffff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 8px 20px -4px rgba(37, 99, 235, 0.45)',
          border: 'none',
          cursor: 'pointer',
          zIndex: 900,
        }}
      >
        <Plus size={26} />
      </button>

      {/* Mobile Bottom Sheet Filter Drawer (Strict Rule 11) */}
      {filterDrawerOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.6)',
            backdropFilter: 'blur(3px)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-end',
            zIndex: 9999,
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setFilterDrawerOpen(false);
          }}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '24px 24px 0 0',
              padding: '1.25rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
              maxHeight: '80vh',
              overflowY: 'auto',
              boxShadow: '0 -10px 25px rgba(0,0,0,0.1)',
            }}
          >
            <div style={mStyles.sheetHeader}>
              <h3 style={mStyles.sheetTitle}>Filter Stock Ledgers</h3>
              <button
                type="button"
                onClick={() => setFilterDrawerOpen(false)}
                style={{ border: 'none', background: '#f1f5f9', borderRadius: '8px', padding: '6px', cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>

            <div>
              <label style={mStyles.fieldLabel}>
                Dimension Type
              </label>
              <Select
                options={dimensionOptions}
                value={dimensionType}
                onChange={(val) => setDimensionType(val as StockDimensionType)}
              />
            </div>

            <div>
              <label style={mStyles.fieldLabel}>
                Specific Ledger Account
              </label>
              <Select
                options={ledgerOptions}
                value={selectedAccountCode}
                onChange={(val) => setSelectedAccountCode(String(val))}
              />
            </div>

            <div>
              <label style={mStyles.fieldLabel}>
                Item Variant
              </label>
              <Select
                options={[{ value: '', label: 'All Items' }, ...variantsList]}
                value={variantIdFilter}
                onChange={(val) => setVariantIdFilter(String(val))}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div>
                <label style={mStyles.fieldLabel}>
                  Date From
                </label>
                <input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  style={{ width: '100%', height: '40px', padding: '0 8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }}
                />
              </div>
              <div>
                <label style={mStyles.fieldLabel}>Date To</label>
                <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} style={mStyles.dateInput} />
              </div>
            </div>

            <button
              type="button"
              onClick={() => { onRefresh(); setFilterDrawerOpen(false); }}
              style={mStyles.applyBtn}
            >
              Apply Filters
            </button>
          </div>
        </div>
      )}

      <StockLedgerSerialModal
        row={selectedSerialRow}
        variant="mobile"
        onClose={() => setSelectedSerialRow(null)}
        onNavigateToPassport={(sn) => { onNavigateToPassport(sn); setSelectedSerialRow(null); }}
      />
    </div>
  );
};
