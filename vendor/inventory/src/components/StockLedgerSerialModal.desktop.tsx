import React from 'react';
import { Barcode, ExternalLink, X } from 'lucide-react';
import { LedgerSummaryRow, StockLedgerSerialModalViewProps } from './StockLedgerView.types';

export const StockLedgerSerialModalDesktop: React.FC<StockLedgerSerialModalViewProps> = ({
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
        backgroundColor: 'rgba(15, 23, 42, 0.5)',
        backdropFilter: 'blur(3px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
        padding: '1rem',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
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
              Tracked Serials: {row.variant_name || row.variant_id}
            </h3>
            <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '2px' }}>
              Batch: {row.batch_code || 'DEFAULT'} • Total: {totalCount} Units
            </div>
          </div>
          <button type="button" onClick={onClose} style={{ border: 'none', background: '#f1f5f9', borderRadius: '6px', padding: '4px', cursor: 'pointer' }}>
            <X size={16} />
          </button>
        </div>
        <div style={{ padding: '1rem 1.25rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {serials.length > 0 ? (
            serials.map((sn) => (
              <div key={sn} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <span style={{ fontFamily: 'monospace', fontWeight: '600', color: '#0f172a', fontSize: '0.88rem' }}>{sn}</span>
                <button
                  type="button"
                  onClick={() => onNavigateToPassport(sn)}
                  style={{ display: 'flex', alignItems: 'center', gap: '4px', border: 'none', background: 'transparent', color: '#2563eb', fontSize: '0.78rem', fontWeight: '600', cursor: 'pointer' }}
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
  );
};
