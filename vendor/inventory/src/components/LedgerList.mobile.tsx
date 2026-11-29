import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Select, SelectOption } from '@geeksman/core-ui';
import type { LedgerMode, TransactionLedgerLine } from './LedgerList';
import { formatLedgerSourceDisplayId, formatLedgerSourceLabel } from './LedgerList';

interface LedgerListMobileProps {
  data: TransactionLedgerLine[];
  total: number;
  loading: boolean;
  canFetch: boolean;
  variantId: string;
  selectedVariantOptions: SelectOption[];
  locationId: string;
  batchCode?: string;
  totalStock?: number | null;
  includeSubtree: boolean;
  setIncludeSubtree: (val: boolean) => void;
  startDate: string;
  setStartDate: (val: string) => void;
  endDate: string;
  setEndDate: (val: string) => void;
  currentPage: number;
  setCurrentPage: (val: number) => void;
  pageSize: number;
  setPageSize: (val: number) => void;
  locations: SelectOption[];
  users: SelectOption[];
  fetchData: () => void;
  columnFilters: Record<string, string>;
  setColumnFilters: (filters: Record<string, string>) => void;
}

export const LedgerListMobile: React.FC<LedgerListMobileProps> = ({
  data,
  total,
  loading,
  canFetch,
  variantId,
  selectedVariantOptions,
  locationId,
  batchCode = '',
  totalStock,
  includeSubtree,
  setIncludeSubtree,
  startDate,
  setStartDate,
  endDate,
  setEndDate,
  currentPage,
  setCurrentPage,
  pageSize,
  setPageSize,
  locations,
  users,
  fetchData,
  columnFilters,
  setColumnFilters,
}) => {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const [showB2T, setShowB2T] = useState(false);

  useEffect(() => {
    const handleScroll = (e: Event) => {
      const target = e.target as HTMLElement;
      if (target && target.scrollTop > 300) {
        setShowB2T(true);
      } else {
        setShowB2T(false);
      }
    };
    window.addEventListener('scroll', handleScroll, true);
    return () => window.removeEventListener('scroll', handleScroll, true);
  }, []);

  const scrollToTop = () => {
    const container = document.querySelector('main > div');
    if (container) {
      container.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const tabStyle = (active: boolean): React.CSSProperties => ({
    flex: 1,
    padding: '0.55rem',
    borderRadius: 10,
    border: '1px solid ' + (active ? '#2563eb' : '#e2e8f0'),
    background: active ? 'rgba(37, 99, 235, 0.08)' : '#fff',
    color: active ? '#1d4ed8' : '#64748b',
    fontWeight: active ? 700 : 600,
    fontSize: '0.8rem',
    cursor: 'pointer',
  });

  return (
    <div style={{ padding: '0.75rem 1rem 6rem 1rem', fontFamily: 'Inter, system-ui, sans-serif', minHeight: '80vh', position: 'relative' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
        <span style={{ fontSize: '0.725rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Results: {total} items
        </span>
      </div>

      <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: '0.85rem', marginBottom: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {(variantId.trim() || locationId.trim()) && (
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="button"
              onClick={() => {
                setIncludeSubtree(false);
                setColumnFilters({
                  ...columnFilters,
                  variant_id: '',
                  current_location_id: ''
                });
              }}
              style={{
                background: 'none',
                border: 'none',
                color: '#2563eb',
                fontSize: '0.75rem',
                fontWeight: 700,
                cursor: 'pointer',
                padding: 0
              }}
            >
              Clear all filters
            </button>
          </div>
        )}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b' }}>Variant</label>
          <Select
            value={variantId}
            onChange={(val) => setColumnFilters({ ...columnFilters, variant_id: Array.isArray(val) ? (val[0] || '') : String(val) })}
            options={selectedVariantOptions}
            placeholder="Search variant…"
            clearable
            async={{
              url: '/catalogue/variants',
              searchParam: 'search',
              params: { page: 1, limit: 50 },
              minSearchLength: 0,
              transform: (body: unknown) => {
                const root = body as { data?: unknown };
                const list = root?.data
                  ? (Array.isArray(root.data) ? root.data : [root.data])
                  : [];
                return (list as Array<{ id: string | number; name?: string; sku_code?: string }>).map((v) => {
                  const sku = v.sku_code || '';
                  const name = v.name || '';
                  const label = sku && name ? `${sku} — ${name}` : (sku || name || String(v.id));
                  return { value: String(v.id), label };
                });
              },
            }}
          />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b' }}>Location</label>
          <Select
            options={locations}
            value={locationId ? locationId.split(',') : []}
            onChange={(val) => {
              const nextVal = Array.isArray(val) ? val.join(',') : val;
              setColumnFilters({ ...columnFilters, current_location_id: nextVal });
            }}
            multi={true}
            placeholder="Select locations…"
            clearable
          />
          {locationId.trim() !== '' && (
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.8rem', color: '#334155' }}>
              <input type="checkbox" checked={includeSubtree} onChange={(e) => setIncludeSubtree(e.target.checked)} />
              Include children
            </label>
          )}
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', color: '#64748b', padding: '2rem' }}>Loading…</div>
      ) : data.length === 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '3.5rem 1.5rem', textAlign: 'center' }}>
          <svg width="120" height="120" viewBox="0 0 120 120" fill="none" style={{ marginBottom: '1.25rem' }}>
            <circle cx="60" cy="60" r="50" fill="#f8fafc" />
            <path d="M35 45 L60 30 L85 45 L85 75 L60 90 L35 75 Z" fill="#ebf2ff" stroke="#bfdbfe" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M35 45 L60 60 L85 45" fill="none" stroke="#bfdbfe" strokeWidth="2" strokeLinejoin="round" />
            <path d="M60 60 L60 90" fill="none" stroke="#bfdbfe" strokeWidth="2" strokeLinejoin="round" />
            <circle cx="75" cy="75" r="14" fill="#ffffff" stroke="#2563eb" strokeWidth="3" />
            <path d="M85 85 L98 98" stroke="#2563eb" strokeWidth="3" strokeLinecap="round" />
            <line x1="71" y1="75" x2="79" y2="75" stroke="#93c5fd" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <span style={{ fontSize: '0.95rem', fontWeight: 700, color: '#334155' }}>No ledger entries found.</span>
          <span style={{ fontSize: '0.775rem', color: '#64748b', marginTop: '0.25rem' }}>Try choosing another search parameter or clearing selection filters</span>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {data.map((row, index) => {
            const meta = row.metadata || row.Metadata || {};
            const sku = (meta.sku_code as string) || '';
            const sourceLabel = formatLedgerSourceLabel(row.source);
            const sourceDisplayId = formatLedgerSourceDisplayId(row);
            const serialNo = (currentPage - 1) * pageSize + index + 1;
            return (
              <div
                key={row.id}
                style={{
                  background: '#fff',
                  border: '1px solid #e2e8f0',
                  borderRadius: 12,
                  padding: '0.85rem',
                  position: 'relative'
                }}
              >
                <span style={{
                  position: 'absolute',
                  top: '-8px',
                  left: '-8px',
                  width: '20px',
                  height: '20px',
                  borderRadius: '50%',
                  backgroundColor: '#2563eb',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.675rem',
                  fontWeight: 700,
                  boxShadow: '0 2px 6px rgba(37,99,235,0.4)',
                  zIndex: 10
                }}>{serialNo}</span>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                    {row.transaction_type.toLowerCase() === 'add' ? (
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        padding: '0.15rem 0.5rem',
                        borderRadius: '6px',
                        fontSize: '0.725rem',
                        fontWeight: 800,
                        backgroundColor: '#dcfce7',
                        color: '#15803d',
                        border: '1px solid #bbf7d0'
                      }}>
                        IN
                      </span>
                    ) : row.transaction_type.toLowerCase() === 'subtract' ? (
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        padding: '0.15rem 0.5rem',
                        borderRadius: '6px',
                        fontSize: '0.725rem',
                        fontWeight: 800,
                        backgroundColor: '#fee2e2',
                        color: '#b91c1c',
                        border: '1px solid #fecaca'
                      }}>
                        OUT
                      </span>
                    ) : (
                      <strong style={{ fontSize: '0.85rem' }}>{row.transaction_type.toUpperCase()}</strong>
                    )}
                  </div>
                  <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>
                    {row.created_at ? new Date(row.created_at).toLocaleString() : '-'}
                  </span>
                </div>
                <div style={{ fontSize: '0.8rem', color: '#334155' }}>
                  Variant: {row.variant_name || row.variant_id}{sku ? ` · ${sku}` : ''} · QC {row.qc_status}
                </div>
                <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: 4 }}>
                  Prev Qty: {row.prev_qty} · After Qty: {row.after_qty}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: 4 }}>
                  Prev Loc: {(meta.prev_location_name as string) || row.prev_location_id || '-'}
                  {' · '}
                  Curr Loc: {(meta.location_name as string) || row.current_location_id || '-'}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: 2 }}>
                  Approved By: {(meta.approved_by as string) || row.created_by || '-'}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: 4 }}>
                  Source: {sourceLabel}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: 2 }}>
                  Source ID: {sourceDisplayId}
                </div>
              </div>
            );
          })}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage(currentPage - 1)}
              style={{ padding: '0.4rem 0.75rem', borderRadius: 8, border: '1px solid #cbd5e1', background: '#fff' }}
            >
              Prev
            </button>
            <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
              Page {currentPage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage(currentPage + 1)}
              style={{ padding: '0.4rem 0.75rem', borderRadius: 8, border: '1px solid #cbd5e1', background: '#fff' }}
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Floating Back to Top (B2T) Button */}
      {showB2T && createPortal(
        <button
          onClick={scrollToTop}
          style={{
            position: 'fixed',
            bottom: '80px',
            right: '20px',
            width: '42px',
            height: '42px',
            borderRadius: '50%',
            backgroundColor: 'rgba(59, 130, 246, 0.15)',
            border: '1px solid rgba(59, 130, 246, 0.3)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            zIndex: 9999,
            color: '#3b82f6',
            animation: 'slideUp 0.2s ease-out'
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="18 15 12 9 6 15" />
          </svg>
        </button>,
        document.body
      )}

      <style>{`
        @keyframes slideUp {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};
