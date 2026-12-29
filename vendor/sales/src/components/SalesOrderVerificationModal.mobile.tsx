import React from 'react';
import { AlertTriangleIcon } from '@geeksman/core-ui';
import type { SalesOrderVerificationModalProps } from './SalesOrderVerificationModal';

export const SalesOrderVerificationModalMobile: React.FC<SalesOrderVerificationModalProps> = ({
  report,
  onApplyLiveRatesAndProceed,
  onProceedAsIs,
  onCancel,
}) => {
  if (!report) return null;
  const hasRateMismatches = report.rateMismatches.length > 0;
  const hasStockShortages = report.stockShortages.length > 0;

  return (
    <>
      <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.5)', backdropFilter: 'blur(4px)', zIndex: 100000 }} onClick={onCancel} />
      <div
        style={{
          position: 'fixed',
          left: 0,
          right: 0,
          bottom: 0,
          maxHeight: '90vh',
          backgroundColor: '#ffffff',
          borderTopLeftRadius: '20px',
          borderTopRightRadius: '20px',
          padding: '1.25rem',
          zIndex: 100001,
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
          overflowY: 'auto',
          paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 1.25rem)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffffff', flexShrink: 0 }}>
            <AlertTriangleIcon size={22} strokeWidth={2.5} />
          </div>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: '#0f172a' }}>MaxxERP Verification</h3>
            <p style={{ margin: 0, fontSize: '0.78rem', color: '#64748b' }}>Pricing or inventory changes detected.</p>
          </div>
        </div>

        {hasStockShortages && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#b91c1c' }}>⚠️ Inventory Shortages ({report.stockShortages.length})</div>
            {report.stockShortages.map((item, idx) => (
              <div key={idx} style={{ padding: '0.6rem', borderRadius: '8px', border: '1px solid #fee2e2', backgroundColor: '#fef2f2', fontSize: '0.78rem' }}>
                <div style={{ fontWeight: 700, color: '#1e293b' }}>{item.itemName}</div>
                <div style={{ color: '#64748b' }}>Order: {item.orderQty} | Stock: {item.liveStock} | Shortage: -{item.shortage}</div>
              </div>
            ))}
          </div>
        )}

        {hasRateMismatches && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#4338ca' }}>🏷️ Rate Discrepancies ({report.rateMismatches.length})</div>
            {report.rateMismatches.map((item, idx) => (
              <div key={idx} style={{ padding: '0.6rem', borderRadius: '8px', border: '1px solid #e0e7ff', backgroundColor: '#eef2ff', fontSize: '0.78rem' }}>
                <div style={{ fontWeight: 700, color: '#1e293b' }}>{item.itemName}</div>
                <div style={{ color: '#64748b' }}>Entered: ₹{item.enteredRate.toFixed(2)} | Live: ₹{item.liveRate.toFixed(2)}</div>
              </div>
            ))}
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', paddingTop: '0.5rem' }}>
          {hasRateMismatches && (
            <button type="button" onClick={onApplyLiveRatesAndProceed} style={{ width: '100%', padding: '0.65rem', borderRadius: '10px', border: 'none', backgroundColor: '#4f46e5', color: '#ffffff', fontSize: '0.88rem', fontWeight: 700, cursor: 'pointer' }}>
              Apply Live Rates &amp; Place Order
            </button>
          )}
          <button type="button" onClick={onProceedAsIs} style={{ width: '100%', padding: '0.65rem', borderRadius: '10px', border: '1px solid #cbd5e1', backgroundColor: '#f8fafc', color: '#334155', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer' }}>
            Proceed As-Is
          </button>
          <button type="button" onClick={onCancel} style={{ width: '100%', padding: '0.65rem', borderRadius: '10px', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', color: '#475569', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer' }}>
            Cancel &amp; Review Form
          </button>
        </div>
      </div>
    </>
  );
};
