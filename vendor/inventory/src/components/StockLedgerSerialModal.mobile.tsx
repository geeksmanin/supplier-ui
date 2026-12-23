import React from 'react';
import { X } from 'lucide-react';
import { StockLedgerSerialModalViewProps } from './StockLedgerView.types';

export const StockLedgerSerialModalMobile: React.FC<StockLedgerSerialModalViewProps> = ({
  row,
  totalCount,
  onClose,
  onNavigateToPassport,
}) => {
  const serials = row.serials || [];
  return (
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
        if (e.target === e.currentTarget) onClose();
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
            Serial Numbers ({totalCount})
          </h3>
          <button type="button" onClick={onClose} style={{ border: 'none', background: '#f1f5f9', borderRadius: '8px', padding: '6px', cursor: 'pointer' }}>
            <X size={18} />
          </button>
        </div>
        {serials.length > 0 ? (
          serials.map((sn) => (
            <div key={sn} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <span style={{ fontFamily: 'monospace', fontWeight: '600', color: '#0f172a', fontSize: '0.85rem' }}>{sn}</span>
              <button
                type="button"
                onClick={() => {
                  onNavigateToPassport(sn);
                  onClose();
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
  );
};
