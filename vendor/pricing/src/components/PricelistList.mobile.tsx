import React from 'react';
import { Button, Input } from '@geeksman/core-ui';
import type { Pricelist } from './PricelistList.types';

interface PricelistListMobileProps {
  data: Pricelist[];
  loading: boolean;
  searchVal: string;
  setSearchVal: (val: string) => void;
  onOpenCreateModal: () => void;
  onRowClick: (row: Pricelist) => void;
}

export const PricelistListMobile: React.FC<PricelistListMobileProps> = ({
  data,
  loading,
  searchVal,
  setSearchVal,
  onOpenCreateModal,
  onRowClick
}) => {
  return (
    <div style={{ padding: '1rem', fontFamily: 'Inter, sans-serif' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.25rem' }}>
        <div>
          <h1 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, color: '#1e293b' }}>Pricelists (Mobile)</h1>
          <p style={{ fontSize: '0.75rem', color: '#64748b', margin: '0.15rem 0 0 0' }}>Manage pricing engines on mobile</p>
        </div>
        <Button onClick={onOpenCreateModal} variant="primary" style={{ width: '100%' }}>
          + Create Pricelist
        </Button>
      </div>

      <div style={{ marginBottom: '1rem' }}>
        <Input
          placeholder="Search pricelists..."
          value={searchVal}
          onChange={(e) => setSearchVal(e.target.value)}
        />
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <style dangerouslySetInnerHTML={{ __html: `@keyframes pricelist-shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } } .pricelist-skeleton-bar { background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%); background-size: 200% 100%; animation: pricelist-shimmer 1.5s infinite linear; border-radius: 6px; }` }} />
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={`pricelist-mobile-skeleton-${idx}`}
              style={{
                backgroundColor: '#fff',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                padding: '1rem',
                boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.6rem',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div className="pricelist-skeleton-bar" style={{ width: '55%', height: '16px' }} />
                <div className="pricelist-skeleton-bar" style={{ width: '56px', height: '22px' }} />
              </div>
              <div className="pricelist-skeleton-bar" style={{ width: '40%', height: '13px' }} />
              <div className="pricelist-skeleton-bar" style={{ width: '35%', height: '13px' }} />
            </div>
          ))}
        </div>
      ) : data.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '2rem', color: '#64748b', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
          No pricelists found.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {data.map((item) => (
            <div 
              key={item.id} 
              onClick={() => onRowClick(item)}
              style={{
                backgroundColor: '#fff',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                padding: '1rem',
                boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                cursor: 'pointer'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <span style={{ fontWeight: 700, color: '#0f172a' }}>{item.name}</span>
                <span style={{
                  fontSize: '0.75rem',
                  padding: '0.25rem 0.5rem',
                  backgroundColor: item.is_active ? '#ecfdf5' : '#fef2f2',
                  color: item.is_active ? '#047857' : '#b91c1c',
                  borderRadius: '4px',
                  fontWeight: 600
                }}>
                  {item.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>
              <div style={{ fontSize: '0.875rem', color: '#475569', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <div><strong>Code:</strong> {item.pricelist_code}</div>
                <div><strong>Type:</strong> {item.type}</div>
                <div><strong>Priority:</strong> {item.priority}</div>
                {item.is_default && (
                  <div style={{ color: '#2563eb', fontWeight: 600, fontSize: '0.75rem', marginTop: '0.25rem' }}>
                    ★ Default Pricelist
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
