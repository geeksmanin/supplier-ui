import React, { useState } from 'react';
import { Select, SelectOption } from '@geeksman/core-ui';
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
    <div style={{ padding: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.85rem', width: '100%', boxSizing: 'border-box', paddingBottom: '110px' }}>
      {/* Single Top Search Bar with Filter Icon (Rule 11) */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <div style={{ flex: 1, position: 'relative' }}>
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
          <Search size={16} style={{ position: 'absolute', left: '12px', top: '13px', color: '#94a3b8' }} />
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
      <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', paddingBottom: '2px' }}>
        <span style={{ backgroundColor: '#eff6ff', color: '#1d4ed8', padding: '4px 10px', borderRadius: '16px', fontSize: '0.75rem', fontWeight: '600', whiteSpace: 'nowrap' }}>
          {dimensionType}: {ledgerOptions.find(o => o.value === selectedAccountCode)?.label || selectedAccountCode || 'All'}
        </span>
        {variantIdFilter && (
          <span style={{ backgroundColor: '#f1f5f9', color: '#334155', padding: '4px 10px', borderRadius: '16px', fontSize: '0.75rem', whiteSpace: 'nowrap' }}>
            Item: {variantIdFilter}
          </span>
        )}
      </div>

      {/* KPI Mobile Summary Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
        <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', padding: '10px 12px', border: '1px solid #e2e8f0' }}>
          <div style={{ fontSize: '0.72rem', color: '#64748b' }}>Total On-Hand</div>
          <div style={{ fontSize: '1.15rem', fontWeight: '700', color: '#0f172a' }}>{kpis.totalStock.toLocaleString()}</div>
        </div>
        <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', padding: '10px 12px', border: '1px solid #e2e8f0' }}>
          <div style={{ fontSize: '0.72rem', color: '#64748b' }}>Active Batches</div>
          <div style={{ fontSize: '1.15rem', fontWeight: '700', color: '#0f172a' }}>{kpis.activeBatches}</div>
        </div>
        <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', padding: '10px 12px', border: '1px solid #e2e8f0' }}>
          <div style={{ fontSize: '0.72rem', color: '#64748b' }}>Total Inward</div>
          <div style={{ fontSize: '1.15rem', fontWeight: '700', color: '#16a34a' }}>+{kpis.totalInward.toLocaleString()}</div>
        </div>
        <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', padding: '10px 12px', border: '1px solid #e2e8f0' }}>
          <div style={{ fontSize: '0.72rem', color: '#64748b' }}>Total Outward</div>
          <div style={{ fontSize: '1.15rem', fontWeight: '700', color: '#d97706' }}>-{kpis.totalOutward.toLocaleString()}</div>
        </div>
      </div>

      {/* Sub-View Navigation Tabs */}
      <div style={{ display: 'flex', borderBottom: '1px solid #e2e8f0', gap: '1rem' }}>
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

      {/* List Items Card Stream */}
      {subView === 'summary' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {summaries.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8', fontSize: '0.85rem' }}>
              No stock holdings found.
            </div>
          ) : (
            summaries.slice(0, visibleSummaryCount).map((row, idx) => (
              <div
                key={`${row.variant_id}-${row.batch_code}-${idx}`}
                style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '14px',
                  border: '1px solid #e2e8f0',
                  padding: '1rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ fontWeight: '700', color: '#0f172a', fontSize: '0.92rem' }}>
                      {row.variant_name || row.variant_id}
                    </div>
                    {row.sku_code && <div style={{ fontSize: '0.74rem', color: '#64748b' }}>SKU: {row.sku_code}</div>}
                  </div>
                  <span style={{ fontFamily: 'monospace', fontSize: '0.76rem', backgroundColor: '#f1f5f9', padding: '2px 6px', borderRadius: '4px' }}>
                    {row.batch_code || 'DEFAULT'}
                  </span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '4px', borderTop: '1px solid #f8fafc' }}>
                  <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                    <span style={{ color: '#16a34a' }}>+{row.debit_qty}</span> / <span style={{ color: '#d97706' }}>-{row.credit_qty}</span>
                  </div>
                  <div style={{ fontWeight: '700', fontSize: '1rem', color: '#0f172a' }}>
                    {row.net_balance.toLocaleString()} Nos
                  </div>
                </div>

                {row.serials_count && row.serials_count > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedSerialRow(row)}
                    style={{
                      marginTop: '4px',
                      padding: '6px 10px',
                      borderRadius: '8px',
                      border: '1px solid #bfdbfe',
                      backgroundColor: '#eff6ff',
                      color: '#2563eb',
                      fontSize: '0.78rem',
                      fontWeight: '600',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '4px',
                      cursor: 'pointer',
                    }}
                  >
                    <Barcode size={14} />
                    View {row.serials_count} Serial Barcodes
                  </button>
                )}
              </div>
            ))
          )}

          {/* Load More Pagination Footer (Rule 11) */}
          {visibleSummaryCount < summaries.length && (
            <button
              type="button"
              onClick={() => setVisibleSummaryCount((prev) => prev + 15)}
              style={{
                padding: '10px',
                borderRadius: '10px',
                border: '1px solid #e2e8f0',
                backgroundColor: '#ffffff',
                color: '#2563eb',
                fontSize: '0.85rem',
                fontWeight: '600',
                cursor: 'pointer',
              }}
            >
              Load More (Showing {Math.min(visibleSummaryCount, summaries.length)} of {summaries.length})
            </button>
          )}
        </div>
      ) : (
        /* Journal Entries Card Stream */
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {journalEntries.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8', fontSize: '0.85rem' }}>
              No voucher journal entries found.
            </div>
          ) : (
            journalEntries.slice(0, visibleJournalCount).map((entry, idx) => (
              <div
                key={entry.id || idx}
                style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '14px',
                  border: '1px solid #e2e8f0',
                  padding: '1rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: '700', color: '#2563eb', fontSize: '0.88rem' }}>
                    {entry.voucher_number || `#${entry.voucher_id}`}
                  </span>
                  <span style={{ fontSize: '0.72rem', backgroundColor: '#f1f5f9', padding: '2px 6px', borderRadius: '4px', color: '#475569' }}>
                    {entry.voucher_type}
                  </span>
                </div>
                <div style={{ fontSize: '0.84rem', fontWeight: '500', color: '#0f172a' }}>
                  {entry.variant_name || entry.variant_id}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '2px' }}>
                  <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                    {entry.transaction_date ? entry.transaction_date.slice(0, 10) : ''}
                  </span>
                  <span style={{ fontWeight: '700', fontSize: '0.95rem', color: entry.entry_type === 'DEBIT' ? '#16a34a' : '#d97706' }}>
                    {entry.entry_type === 'DEBIT' ? `+${entry.quantity}` : `-${entry.quantity}`} Nos
                  </span>
                </div>
                {entry.narration && (
                  <div style={{ fontSize: '0.74rem', color: '#64748b', fontStyle: 'italic' }}>
                    {entry.narration}
                  </div>
                )}
              </div>
            ))
          )}

          {visibleJournalCount < journalEntries.length && (
            <button
              type="button"
              onClick={() => setVisibleJournalCount((prev) => prev + 15)}
              style={{
                padding: '10px',
                borderRadius: '10px',
                border: '1px solid #e2e8f0',
                backgroundColor: '#ffffff',
                color: '#2563eb',
                fontSize: '0.85rem',
                fontWeight: '600',
                cursor: 'pointer',
              }}
            >
              Load More (Showing {Math.min(visibleJournalCount, journalEntries.length)} of {journalEntries.length})
            </button>
          )}
        </div>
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
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f1f5f9', paddingBottom: '10px' }}>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '700', color: '#0f172a' }}>Filter Stock Ledgers</h3>
              <button
                type="button"
                onClick={() => setFilterDrawerOpen(false)}
                style={{ border: 'none', background: '#f1f5f9', borderRadius: '8px', padding: '6px', cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: '#334155', marginBottom: '6px' }}>
                Dimension Type
              </label>
              <Select
                options={dimensionOptions}
                value={dimensionType}
                onChange={(val) => setDimensionType(val as StockDimensionType)}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: '#334155', marginBottom: '6px' }}>
                Specific Ledger Account
              </label>
              <Select
                options={ledgerOptions}
                value={selectedAccountCode}
                onChange={(val) => setSelectedAccountCode(String(val))}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: '#334155', marginBottom: '6px' }}>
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
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: '#334155', marginBottom: '6px' }}>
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
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '600', color: '#334155', marginBottom: '6px' }}>
                  Date To
                </label>
                <input
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  style={{ width: '100%', height: '40px', padding: '0 8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }}
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onRefresh();
                setFilterDrawerOpen(false);
              }}
              style={{
                marginTop: '8px',
                height: '44px',
                borderRadius: '10px',
                backgroundColor: '#2563eb',
                color: '#ffffff',
                border: 'none',
                fontWeight: '600',
                fontSize: '0.9rem',
                cursor: 'pointer',
              }}
            >
              Apply Filters
            </button>
          </div>
        </div>
      )}

      {/* Flyout Dialog: Serial Barcodes for Mobile */}
      {selectedSerialRow && (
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
            if (e.target === e.currentTarget) setSelectedSerialRow(null);
          }}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '24px 24px 0 0',
              padding: '1.25rem',
              maxHeight: '75vh',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: '700', color: '#0f172a' }}>
                Serial Numbers ({selectedSerialRow.serials?.length || selectedSerialRow.serials_count || 0})
              </h3>
              <button
                type="button"
                onClick={() => setSelectedSerialRow(null)}
                style={{ border: 'none', background: '#f1f5f9', borderRadius: '8px', padding: '6px', cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>
            {selectedSerialRow.serials && selectedSerialRow.serials.length > 0 ? (
              selectedSerialRow.serials.map((sn) => (
                <div
                  key={sn}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 12px',
                    backgroundColor: '#f8fafc',
                    borderRadius: '8px',
                    border: '1px solid #e2e8f0',
                  }}
                >
                  <span style={{ fontFamily: 'monospace', fontWeight: '600', color: '#0f172a', fontSize: '0.85rem' }}>{sn}</span>
                  <button
                    type="button"
                    onClick={() => {
                      onNavigateToPassport(sn);
                      setSelectedSerialRow(null);
                    }}
                    style={{ border: 'none', background: 'none', color: '#2563eb', fontSize: '0.78rem', fontWeight: '600', cursor: 'pointer' }}
                  >
                    Passport →
                  </button>
                </div>
              ))
            ) : (
              <div style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>
                No serial numbers found.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
