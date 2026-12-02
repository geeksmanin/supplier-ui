import React, { useState } from 'react';
import { Button, Input } from '@geeksman/core-ui';

type NullableString = string | { String: string; Valid: boolean } | null;

interface HubInventoryRow {
  id: number;
  variant_id: string;
  sku_code: NullableString;
  variant_name?: string;
  on_hand_quantity: number;
  reserved_quantity: number;
  pass_available_quantity: number;
  fail_available_quantity: number;
  incoming_quantity: number;
}

interface HubInventoryListMobileProps {
  data: HubInventoryRow[];
  total: number;
  loading: boolean;
  pageSize: number;
  setPageSize: (val: number) => void;
  currentPage: number;
  setCurrentPage: (val: number) => void;
  searchFilter: string;
  setSearchFilter: (val: string) => void;
  fetchData: () => void;
}

// Inline premium empty state component
const NoRecordsView: React.FC<{ message?: string }> = ({ message = 'No inventory records found.' }) => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '3.5rem 1.5rem', textAlign: 'center' }}>
    <svg width="120" height="120" viewBox="0 0 120 120" fill="none" style={{ marginBottom: '1.25rem' }}>
      <circle cx="60" cy="60" r="50" fill="#f8fafc" />
      {/* Soft geometric warehouse box icon */}
      <path d="M35 45 L60 30 L85 45 L85 75 L60 90 L35 75 Z" fill="#ebf2ff" stroke="#bfdbfe" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M35 45 L60 60 L85 45" fill="none" stroke="#bfdbfe" strokeWidth="2" strokeLinejoin="round" />
      <path d="M60 60 L60 90" fill="none" stroke="#bfdbfe" strokeWidth="2" strokeLinejoin="round" />
      {/* Magnifying Glass search decoration */}
      <circle cx="75" cy="75" r="14" fill="#ffffff" stroke="#2563eb" strokeWidth="3" />
      <path d="M85 85 L98 98" stroke="#2563eb" strokeWidth="3" strokeLinecap="round" />
      <line x1="71" y1="75" x2="79" y2="75" stroke="#93c5fd" strokeWidth="2" strokeLinecap="round" />
    </svg>
    <span style={{ fontSize: '0.95rem', fontWeight: 700, color: '#334155' }}>{message}</span>
    <span style={{ fontSize: '0.775rem', color: '#64748b', marginTop: '0.25rem' }}>Try clearing filters or checking another search keyword</span>
  </div>
);

export const HubInventoryListMobile: React.FC<HubInventoryListMobileProps> = ({
  data,
  total,
  loading,
  pageSize,
  setPageSize,
  currentPage,
  setCurrentPage,
  searchFilter,
  setSearchFilter,
  fetchData,
}) => {
  const [filtersOpen, setFiltersOpen] = useState(false);

  const formatNullableString = (val: NullableString): string => {
    if (!val) return '-';
    if (typeof val === 'object' && 'Valid' in val) {
      if (!val.Valid) return '-';
      return val.String || '-';
    }
    return val;
  };

  return (
    <div style={{ padding: '0.75rem 1rem 100px 1rem', fontFamily: 'Inter, system-ui, sans-serif', minHeight: '80vh' }}>
      
      {/* Results Header with Filters Button */}
      <div style={{ marginBottom: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: '0.725rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Results: {total} items
        </span>
        <button
          onClick={() => setFiltersOpen(true)}
          style={{
            padding: '6px 12px',
            borderRadius: '8px',
            backgroundColor: '#ffffff',
            border: '1px solid #cbd5e1',
            color: '#334155',
            fontSize: '0.8rem',
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
          </svg>
          Filters {searchFilter ? '(Active)' : ''}
        </button>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem', color: '#64748b' }}>Loading...</div>
      ) : data.length === 0 ? (
        <NoRecordsView message="No stocks loaded." />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {data.map((row, index) => {
            const serialNo = (currentPage - 1) * pageSize + index + 1;
            return (
              <div
                key={row.id}
                style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '12px',
                  border: '1px solid #e2e8f0',
                  padding: '1rem',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.5rem',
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

                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', marginBottom: '4px' }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ fontWeight: 700, color: '#1e293b', fontSize: '0.95rem', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {row.variant_name || 'Unnamed Product'}
                    </span>
                    <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block', marginTop: '2px' }}>
                      SKU: {formatNullableString(row.sku_code)}
                    </span>
                  </div>
                </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '0.5rem',
                borderTop: '1px solid #f1f5f9',
                paddingTop: '0.5rem',
                fontSize: '0.75rem',
                color: '#475569'
              }}>
                <div>
                  <span style={{ display: 'block', color: '#64748b', fontSize: '0.65rem' }}>On Hand</span>
                  <span style={{ fontWeight: 600 }}>{row.on_hand_quantity}</span>
                </div>
                <div>
                  <span style={{ display: 'block', color: '#64748b', fontSize: '0.65rem' }}>Reserved</span>
                  <span style={{ fontWeight: 600, color: '#ca8a04' }}>{row.reserved_quantity}</span>
                </div>
                <div>
                  <span style={{ display: 'block', color: '#64748b', fontSize: '0.65rem' }}>Pass Available</span>
                  <span style={{ fontWeight: 600, color: '#16a34a' }}>{row.pass_available_quantity}</span>
                </div>
                <div>
                  <span style={{ display: 'block', color: '#64748b', fontSize: '0.65rem' }}>Fail Available</span>
                  <span style={{ fontWeight: 600, color: '#dc2626' }}>{row.fail_available_quantity}</span>
                </div>
                <div>
                  <span style={{ display: 'block', color: '#64748b', fontSize: '0.65rem' }}>Incoming</span>
                  <span style={{ fontWeight: 600, color: '#6366f1' }}>{row.incoming_quantity}</span>
                </div>
              </div>
            </div>
          );
        })}
        </div>
      )}

      {/* Filters Bottom Sheet */}
      {filtersOpen && (
        <>
          <div
            onClick={() => setFiltersOpen(false)}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0,0,0,0.4)',
              backdropFilter: 'blur(2px)',
              zIndex: 100
            }}
          />
          <div
            style={{
              position: 'fixed',
              bottom: 0,
              left: 0,
              right: 0,
              backgroundColor: '#ffffff',
              borderTopLeftRadius: '20px',
              borderTopRightRadius: '20px',
              padding: '1.5rem',
              zIndex: 101,
              boxShadow: '0 -4px 16px rgba(0,0,0,0.1)',
              animation: 'slideUp 0.25s ease-out'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <span style={{ fontWeight: 700, fontSize: '1rem', color: '#1e293b' }}>Filters</span>
              <button
                onClick={() => setFiltersOpen(false)}
                style={{ background: 'none', border: 'none', fontSize: '1.25rem', color: '#64748b', cursor: 'pointer' }}
              >
                &times;
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#475569', marginBottom: '0.375rem' }}>Product Name or SKU</label>
                <Input
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  placeholder="Filter by SKU or Product Name..."
                />
              </div>

              <Button variant="primary" onClick={() => setFiltersOpen(false)} style={{ width: '100%' }}>
                Apply Filters
              </Button>
            </div>
          </div>
        </>
      )}

      <style>{`
        @keyframes slideUp {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};
