import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Select, SelectOption } from '@geeksman/core-ui';

type NullableString = string | { String: string; Valid: boolean } | null;
type NullableInt = number | { Int64: number; Valid: boolean } | null;

interface LocationInventoryRow {
  id: number;
  variant_id: string;
  sku_code: NullableString;
  batch_id: NullableInt;
  location_id: string;
  passed_quantity: number;
  failed_quantity: number;
}

interface LocationInventoryListMobileProps {
  data: LocationInventoryRow[];
  total: number;
  loading: boolean;
  pageSize: number;
  setPageSize: (val: number) => void;
  currentPage: number;
  setCurrentPage: (val: number) => void;
  skuFilter: string;
  setSkuFilter: (val: string) => void;
  selectedSkuOptions: SelectOption[];
  variantSelectAsync: {
    url: string;
    searchParam: string;
    params: Record<string, string | number>;
    debounceMs: number;
    minSearchLength: number;
    transform: (resBody: unknown) => SelectOption[];
  };
  locationFilter: string;
  setLocationFilter: (val: string) => void;
  locations: SelectOption[];
  batchNamesById: Record<number, string>;
  fetchData: () => void;
}

const NoRecordsView: React.FC<{ message?: string }> = ({ message = 'No inventory records.' }) => (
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
    <span style={{ fontSize: '0.95rem', fontWeight: 700, color: '#334155' }}>{message}</span>
    <span style={{ fontSize: '0.775rem', color: '#64748b', marginTop: '0.25rem' }}>Try clearing filters or checking another search keyword</span>
  </div>
);

export const LocationInventoryListMobile: React.FC<LocationInventoryListMobileProps> = ({
  data,
  total,
  loading,
  pageSize,
  currentPage,
  setCurrentPage,
  skuFilter,
  setSkuFilter,
  selectedSkuOptions,
  variantSelectAsync,
  locationFilter,
  setLocationFilter,
  locations,
  batchNamesById,
}) => {
  const [showB2T, setShowB2T] = useState(false);
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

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

  const formatNullableString = (val: NullableString): string => {
    if (!val) return '-';
    if (typeof val === 'object' && 'Valid' in val) {
      if (!val.Valid) return '-';
      return val.String || '-';
    }
    return val;
  };

  const parseNullableInt = (val: NullableInt): number | null => {
    if (val === null || val === undefined) return null;
    if (typeof val === 'object' && 'Valid' in val) {
      if (!val.Valid) return null;
      return Number(val.Int64);
    }
    return Number(val);
  };

  const resolveLocLabel = (val: string) => {
    const found = locations.find(l => l.value === val);
    return found ? found.label : val;
  };

  const locationSelectOptions = locations.filter((l) => l.value !== '');

  return (
    <div style={{ padding: '0.75rem 1rem 100px 1rem', fontFamily: 'Inter, system-ui, sans-serif', minHeight: '80vh', position: 'relative' }}>
      <div style={{ marginBottom: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: '0.725rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Results: {total} entries
        </span>
      </div>

      <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: '0.85rem', marginBottom: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {(skuFilter.trim() || locationFilter.trim()) && (
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="button"
              onClick={() => {
                setSkuFilter('');
                setLocationFilter('');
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
          <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b' }}>SKU / Variant</label>
          <Select
            value={skuFilter}
            onChange={(val) => setSkuFilter(String(val))}
            async={variantSelectAsync}
            options={selectedSkuOptions}
            placeholder="All SKUs…"
            clearable
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b' }}>Location</label>
          <Select
            value={locationFilter}
            onChange={(val) => setLocationFilter(String(val))}
            options={locationSelectOptions}
            placeholder="All locations…"
            clearable
          />
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem', color: '#64748b' }}>Loading…</div>
      ) : data.length === 0 ? (
        <NoRecordsView message="No inventory records found." />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {data.map((row, index) => {
            const batchId = parseNullableInt(row.batch_id);
            const batchName = batchId ? batchNamesById[batchId] : null;
            const serialNo = (currentPage - 1) * pageSize + index + 1;

            return (
              <div
                key={row.id}
                style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '12px',
                  border: '1px solid #e2e8f0',
                  padding: '0.85rem',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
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

                <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#0f172a', marginBottom: 4 }}>
                  {formatNullableString(row.sku_code)}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: 6 }}>
                  Location: {resolveLocLabel(row.location_id)}
                </div>
                {batchName && (
                  <div style={{ fontSize: '0.75rem', color: '#4f46e5', marginBottom: 6 }}>
                    Batch: {batchName}
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#64748b', borderTop: '1px solid #f1f5f9', paddingTop: 6 }}>
                  <span>Passed: <strong style={{ color: '#16a34a' }}>{row.passed_quantity}</strong></span>
                  <span>Failed: <strong style={{ color: '#b91c1c' }}>{row.failed_quantity}</strong></span>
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

      {showB2T && createPortal(
        <button
          onClick={scrollToTop}
          type="button"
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
            color: '#3b82f6'
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="18 15 12 9 6 15" />
          </svg>
        </button>,
        document.body
      )}
    </div>
  );
};
