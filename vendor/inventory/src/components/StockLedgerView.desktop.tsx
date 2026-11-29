import React from 'react';
import { Button, DataTable, Input, Select, SelectOption } from '@geeksman/core-ui';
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
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', width: '100%', padding: '1.25rem 2rem' }}>
      {/* Integrated Filter Toolbar (Zero Redundant Header Banners - Rule 8 & 10) */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '0.85rem',
          backgroundColor: '#ffffff',
          borderRadius: '14px',
          padding: '1.1rem 1.25rem',
          border: '1px solid #e2e8f0',
          boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
        }}
      >
        {/* Tier 1 & Tier 2 Ledger Selectors + Action Controls */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: 1, minWidth: '400px' }}>
            {/* Dimension Type (Tier 1) */}
            <div style={{ width: '180px' }}>
              <Select
                options={dimensionOptions}
                value={dimensionType}
                onChange={(val) => setDimensionType(val as StockDimensionType)}
                placeholder="Dimension..."
              />
            </div>

            {/* Specific Ledger Account (Tier 2) */}
            <div style={{ flex: 1, minWidth: '240px' }}>
              <Select
                options={ledgerOptions}
                value={selectedAccountCode}
                onChange={(val) => setSelectedAccountCode(String(val))}
                placeholder={`Select ${dimensionType.toLowerCase()} ledger...`}
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <Button
              variant="secondary"
              onClick={onRefresh}
              disabled={loading}
              style={{ display: 'flex', alignItems: 'center', gap: '6px', borderRadius: '8px', height: '38px' }}
            >
              <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
              Refresh
            </Button>
            <Button
              variant="primary"
              onClick={onOpenPostVoucher}
              style={{ display: 'flex', alignItems: 'center', gap: '6px', borderRadius: '8px', height: '38px', fontWeight: '600' }}
            >
              <Plus size={16} />
              Post Stock Voucher
            </Button>
          </div>
        </div>

        {/* Secondary Filter Row: Variant / SKU, Date Range, Search */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          {/* Variant Filter */}
          <div style={{ width: '220px' }}>
            <Select
              options={[{ value: '', label: 'All Items / SKUs' }, ...variantsList]}
              value={variantIdFilter}
              onChange={(val) => setVariantIdFilter(String(val))}
              placeholder="Filter by item..."
            />
          </div>

          {/* Date Range */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '0.8rem', color: '#64748b' }}>From:</span>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              style={{
                height: '36px',
                padding: '0 8px',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                fontSize: '0.82rem',
                outline: 'none',
              }}
            />
            <span style={{ fontSize: '0.8rem', color: '#64748b' }}>To:</span>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              style={{
                height: '36px',
                padding: '0 8px',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                fontSize: '0.82rem',
                outline: 'none',
              }}
            />
          </div>

          {/* Free-text Search */}
          <div style={{ flex: 1, minWidth: '180px', position: 'relative' }}>
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search voucher number, item, or narration..."
              style={{ paddingLeft: '32px' }}
            />
            <Search size={15} style={{ position: 'absolute', left: '10px', top: '10px', color: '#94a3b8' }} />
          </div>
        </div>
      </div>

      {/* Compact Inline Summary Strip — replaces 4 separate KPI cards (Rule 8: no unnecessary banners) */}
      {(kpis.totalStock > 0 || kpis.totalInward > 0 || kpis.totalOutward > 0) && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: '0',
          backgroundColor: '#ffffff', borderRadius: '10px',
          border: '1px solid #e2e8f0', overflow: 'hidden',
          boxShadow: '0 1px 2px rgba(0,0,0,0.02)',
        }}>
          {[
            { label: 'On-Hand', value: `${kpis.totalStock.toLocaleString()} Nos`, color: '#2563eb', bg: '#eff6ff', icon: <Package size={14} color="#2563eb" /> },
            { label: 'Inward', value: `+${kpis.totalInward.toLocaleString()} Nos`, color: '#16a34a', bg: '#f0fdf4', icon: <ArrowDownLeft size={14} color="#16a34a" /> },
            { label: 'Outward', value: `-${kpis.totalOutward.toLocaleString()} Nos`, color: '#d97706', bg: '#fffbeb', icon: <ArrowUpRight size={14} color="#d97706" /> },
            { label: 'Batches', value: `${kpis.activeBatches} Active`, color: '#7c3aed', bg: '#f5f3ff', icon: <Layers size={14} color="#7c3aed" /> },
          ].map((stat, i) => (
            <div key={i} style={{
              flex: 1, display: 'flex', alignItems: 'center', gap: '0.6rem',
              padding: '0.65rem 1rem',
              borderRight: i < 3 ? '1px solid #e2e8f0' : 'none',
            }}>
              <div style={{ width: '28px', height: '28px', borderRadius: '7px', backgroundColor: stat.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                {stat.icon}
              </div>
              <div>
                <div style={{ fontSize: '0.65rem', color: '#94a3b8', fontWeight: '500', letterSpacing: '0.04em', textTransform: 'uppercase' }}>{stat.label}</div>
                <div style={{ fontSize: '0.92rem', fontWeight: '700', color: stat.color, whiteSpace: 'nowrap' }}>{stat.value}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Sub-View Navigation Tabs */}
      <div style={{ display: 'flex', borderBottom: '1px solid #e2e8f0', gap: '2rem' }}>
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

      {/* Main Content Area */}
      <div style={{ backgroundColor: '#ffffff', borderRadius: '14px', border: '1px solid #e2e8f0', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
        {subView === 'summary' ? (
          /* Table A: Stock Summary Table */
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.86rem' }}>
              <thead>
                <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569', fontWeight: '600' }}>
                  <th style={{ padding: '12px 16px' }}>Item Variant / SKU</th>
                  <th style={{ padding: '12px 16px' }}>Batch Code</th>
                  <th style={{ padding: '12px 16px', textAlign: 'right' }}>Total Inward (Debit)</th>
                  <th style={{ padding: '12px 16px', textAlign: 'right' }}>Total Outward (Credit)</th>
                  <th style={{ padding: '12px 16px', textAlign: 'right' }}>Current Balance</th>
                  <th style={{ padding: '12px 16px', textAlign: 'center' }}>Serial Units</th>
                </tr>
              </thead>
              <tbody>
                {summaries.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>
                      No stock holdings or ledger summaries found for this selection.
                    </td>
                  </tr>
                ) : (
                  summaries.map((row, idx) => (
                    <tr
                      key={`${row.variant_id}-${row.batch_code}-${idx}`}
                      style={{ borderBottom: '1px solid #f1f5f9', backgroundColor: idx % 2 === 0 ? '#ffffff' : '#fafafa' }}
                    >
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ fontWeight: '600', color: '#0f172a' }}>{row.variant_name || row.variant_id}</div>
                        {row.sku_code && <div style={{ fontSize: '0.75rem', color: '#64748b' }}>SKU: {row.sku_code}</div>}
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <span style={{ backgroundColor: '#f1f5f9', color: '#334155', padding: '3px 8px', borderRadius: '6px', fontSize: '0.78rem', fontFamily: 'monospace' }}>
                          {row.batch_code || 'DEFAULT'}
                        </span>
                      </td>
                      <td style={{ padding: '12px 16px', textAlign: 'right', color: '#16a34a', fontWeight: '500' }}>
                        +{row.debit_qty.toLocaleString()}
                      </td>
                      <td style={{ padding: '12px 16px', textAlign: 'right', color: '#d97706', fontWeight: '500' }}>
                        -{row.credit_qty.toLocaleString()}
                      </td>
                      <td style={{ padding: '12px 16px', textAlign: 'right', fontWeight: '700', color: row.net_balance > 0 ? '#0f172a' : '#94a3b8' }}>
                        {row.net_balance.toLocaleString()} Nos
                      </td>
                      <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                        {row.serials_count && row.serials_count > 0 ? (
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
                          <span style={{ color: '#cbd5e1', fontSize: '0.8rem' }}>—</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        ) : (
          /* Table B: Detailed Voucher Journal with Running Balance */
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.86rem' }}>
              <thead>
                <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569', fontWeight: '600' }}>
                  <th style={{ padding: '12px 16px' }}>Voucher No / Ref</th>
                  <th style={{ padding: '12px 16px' }}>Date</th>
                  <th style={{ padding: '12px 16px' }}>Type</th>
                  <th style={{ padding: '12px 16px' }}>Item Variant</th>
                  <th style={{ padding: '12px 16px' }}>Batch</th>
                  <th style={{ padding: '12px 16px', textAlign: 'right' }}>Debit (Inward)</th>
                  <th style={{ padding: '12px 16px', textAlign: 'right' }}>Credit (Outward)</th>
                  <th style={{ padding: '12px 16px', textAlign: 'right' }}>Running Balance</th>
                  <th style={{ padding: '12px 16px' }}>Narration</th>
                </tr>
              </thead>
              <tbody>
                {journalEntries.length === 0 ? (
                  <tr>
                    <td colSpan={9} style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>
                      No voucher journal entries found for this ledger criteria.
                    </td>
                  </tr>
                ) : (
                  journalEntries.map((entry, idx) => (
                    <tr
                      key={entry.id || idx}
                      id={`row-${entry.id}`}
                      style={{ borderBottom: '1px solid #f1f5f9', backgroundColor: idx % 2 === 0 ? '#ffffff' : '#fafafa' }}
                    >
                      <td style={{ padding: '12px 16px', fontWeight: '600', color: '#2563eb' }}>
                        {entry.voucher_number || `#${entry.voucher_id}`}
                      </td>
                      <td style={{ padding: '12px 16px', color: '#64748b', fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
                        {entry.transaction_date ? entry.transaction_date.slice(0, 16).replace('T', ' ') : '-'}
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <span style={{ backgroundColor: '#f1f5f9', color: '#334155', padding: '2px 7px', borderRadius: '5px', fontSize: '0.72rem', fontWeight: '600' }}>
                          {entry.voucher_type}
                        </span>
                      </td>
                      <td style={{ padding: '12px 16px', fontWeight: '500' }}>
                        {entry.variant_name || entry.variant_id}
                      </td>
                      <td style={{ padding: '12px 16px', fontFamily: 'monospace', fontSize: '0.78rem' }}>
                        {entry.batch_code || '-'}
                      </td>
                      <td style={{ padding: '12px 16px', textAlign: 'right', color: '#16a34a', fontWeight: '600' }}>
                        {entry.entry_type === 'DEBIT' ? `+${entry.quantity}` : '—'}
                      </td>
                      <td style={{ padding: '12px 16px', textAlign: 'right', color: '#d97706', fontWeight: '600' }}>
                        {entry.entry_type === 'CREDIT' ? `-${entry.quantity}` : '—'}
                      </td>
                      <td style={{ padding: '12px 16px', textAlign: 'right', fontWeight: '700', color: '#0f172a' }}>
                        {entry.running_balance !== undefined ? `${entry.running_balance} Nos` : '—'}
                      </td>
                      <td style={{ padding: '12px 16px', color: '#64748b', fontSize: '0.78rem', maxWidth: '240px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {entry.narration || '—'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Flyout Dialog: Serial Units for Active Summary Row */}
      {selectedSerialRow && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.5)',
            backdropFilter: 'blur(3px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '1rem',
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedSerialRow(null);
          }}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '14px',
              width: '100%',
              maxWidth: '520px',
              maxHeight: '80vh',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)',
              overflow: 'hidden',
            }}
          >
            <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: '700', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Barcode size={18} color="#2563eb" />
                  Tracked Serials: {selectedSerialRow.variant_name || selectedSerialRow.variant_id}
                </h3>
                <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '2px' }}>
                  Batch: {selectedSerialRow.batch_code || 'DEFAULT'} • Total: {selectedSerialRow.serials?.length || selectedSerialRow.serials_count || 0} Units
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSerialRow(null)}
                style={{ border: 'none', background: '#f1f5f9', borderRadius: '6px', padding: '4px', cursor: 'pointer' }}
              >
                <X size={16} />
              </button>
            </div>
            <div style={{ padding: '1rem 1.25rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {selectedSerialRow.serials && selectedSerialRow.serials.length > 0 ? (
                selectedSerialRow.serials.map((sn) => (
                  <div
                    key={sn}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '8px 12px',
                      backgroundColor: '#f8fafc',
                      borderRadius: '8px',
                      border: '1px solid #e2e8f0',
                    }}
                  >
                    <span style={{ fontFamily: 'monospace', fontWeight: '600', color: '#0f172a', fontSize: '0.88rem' }}>{sn}</span>
                    <button
                      type="button"
                      onClick={() => onNavigateToPassport(sn)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        border: 'none',
                        background: 'transparent',
                        color: '#2563eb',
                        fontSize: '0.78rem',
                        fontWeight: '600',
                        cursor: 'pointer',
                      }}
                    >
                      Passport <ExternalLink size={12} />
                    </button>
                  </div>
                ))
              ) : (
                <div style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>
                  No serial barcode records attached to this batch.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
