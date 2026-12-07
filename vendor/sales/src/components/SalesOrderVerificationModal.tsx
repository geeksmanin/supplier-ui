import React from 'react';
import { VerificationDiscrepancyReport } from '../services/maxxerpService';

export interface SalesOrderVerificationModalProps {
  isOpen: boolean;
  report: VerificationDiscrepancyReport | null;
  onApplyLiveRatesAndProceed: () => void;
  onProceedAsIs: () => void;
  onCancel: () => void;
}

export const SalesOrderVerificationModal: React.FC<SalesOrderVerificationModalProps> = ({
  isOpen,
  report,
  onApplyLiveRatesAndProceed,
  onProceedAsIs,
  onCancel,
}) => {
  if (!isOpen || !report || !report.hasDiscrepancies) {
    return null;
  }

  const hasRateMismatches = report.rateMismatches.length > 0;
  const hasStockShortages = report.stockShortages.length > 0;

  return (
    <>
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.5)',
          backdropFilter: 'blur(4px)',
          zIndex: 100000,
        }}
        onClick={onCancel}
      />
      <div
        style={{
          position: 'fixed',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '92%',
          maxWidth: '650px',
          maxHeight: '90vh',
          backgroundColor: '#ffffff',
          borderRadius: '16px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
          border: '1px solid #e2e8f0',
          padding: '1.75rem',
          zIndex: 100001,
          fontFamily: 'Inter, system-ui, sans-serif',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.25rem',
          textAlign: 'left',
          overflowY: 'auto',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              boxShadow: '0 4px 6px -1px rgba(217, 119, 6, 0.25)',
              flexShrink: 0,
            }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
              <line x1="12" y1="9" x2="12" y2="13" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
          </div>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 700, color: '#0f172a' }}>
              MaxxERP Pre-Order Verification
            </h3>
            <p style={{ margin: 0, fontSize: '0.82rem', color: '#64748b', marginTop: '2px' }}>
              Live verification against MaxxERP detected pricing or inventory changes.
            </p>
          </div>
        </div>

        {/* Stock Shortages Alert */}
        {hasStockShortages && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#b91c1c', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span>⚠️</span>
              <span>Inventory Shortages ({report.stockShortages.length} item{report.stockShortages.length > 1 ? 's' : ''})</span>
            </div>
            <div style={{ border: '1px solid #fee2e2', borderRadius: '8px', overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
                <thead style={{ backgroundColor: '#fef2f2', color: '#991b1b', fontWeight: 600 }}>
                  <tr>
                    <th style={{ padding: '8px 12px', textAlign: 'left' }}>Product</th>
                    <th style={{ padding: '8px 12px', textAlign: 'right' }}>Order Qty</th>
                    <th style={{ padding: '8px 12px', textAlign: 'right' }}>Maxx Stock</th>
                    <th style={{ padding: '8px 12px', textAlign: 'right' }}>Shortage</th>
                  </tr>
                </thead>
                <tbody>
                  {report.stockShortages.map((item, idx) => (
                    <tr key={idx} style={{ borderTop: '1px solid #fee2e2' }}>
                      <td style={{ padding: '8px 12px', color: '#1e293b', fontWeight: 600 }}>
                        {item.itemName}
                        {item.sku && <div style={{ fontSize: '0.72rem', color: '#64748b' }}>SKU: {item.sku}</div>}
                      </td>
                      <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 600 }}>{item.orderQty}</td>
                      <td style={{ padding: '8px 12px', textAlign: 'right', color: item.liveStock <= 0 ? '#dc2626' : '#d97706', fontWeight: 700 }}>
                        {item.liveStock}
                      </td>
                      <td style={{ padding: '8px 12px', textAlign: 'right', color: '#dc2626', fontWeight: 700 }}>
                        -{item.shortage}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Rate Mismatches Alert */}
        {hasRateMismatches && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#4338ca', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span>🏷️</span>
              <span>Rate Discrepancies ({report.rateMismatches.length} item{report.rateMismatches.length > 1 ? 's' : ''})</span>
            </div>
            <div style={{ border: '1px solid #e0e7ff', borderRadius: '8px', overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
                <thead style={{ backgroundColor: '#eef2ff', color: '#3730a3', fontWeight: 600 }}>
                  <tr>
                    <th style={{ padding: '8px 12px', textAlign: 'left' }}>Product</th>
                    <th style={{ padding: '8px 12px', textAlign: 'right' }}>Entered Rate</th>
                    <th style={{ padding: '8px 12px', textAlign: 'right' }}>Live Maxx Rate</th>
                    <th style={{ padding: '8px 12px', textAlign: 'right' }}>Diff</th>
                  </tr>
                </thead>
                <tbody>
                  {report.rateMismatches.map((item, idx) => (
                    <tr key={idx} style={{ borderTop: '1px solid #e0e7ff' }}>
                      <td style={{ padding: '8px 12px', color: '#1e293b', fontWeight: 600 }}>
                        {item.itemName}
                        {item.sku && <div style={{ fontSize: '0.72rem', color: '#64748b' }}>SKU: {item.sku}</div>}
                      </td>
                      <td style={{ padding: '8px 12px', textAlign: 'right', color: '#64748b' }}>₹{item.enteredRate.toFixed(2)}</td>
                      <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700, color: '#4338ca' }}>
                        ₹{item.liveRate.toFixed(2)}
                      </td>
                      <td style={{ padding: '8px 12px', textAlign: 'right', fontWeight: 700, color: item.diff > 0 ? '#dc2626' : '#16a34a' }}>
                        {item.diff > 0 ? `+₹${item.diff.toFixed(2)}` : `-₹${Math.abs(item.diff).toFixed(2)}`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', borderTop: '1px solid #f1f5f9', paddingTop: '1rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={onCancel}
            style={{
              padding: '0.6rem 1.1rem',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              backgroundColor: '#ffffff',
              color: '#475569',
              fontSize: '0.85rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Cancel & Review Form
          </button>
          <button
            type="button"
            onClick={onProceedAsIs}
            style={{
              padding: '0.6rem 1.1rem',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              backgroundColor: '#f8fafc',
              color: '#334155',
              fontSize: '0.85rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Proceed As-Is
          </button>
          {hasRateMismatches && (
            <button
              type="button"
              onClick={onApplyLiveRatesAndProceed}
              style={{
                padding: '0.6rem 1.25rem',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: '#4f46e5',
                color: '#ffffff',
                fontSize: '0.85rem',
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 2px 6px rgba(79, 70, 229, 0.25)',
              }}
            >
              Apply Live Rates & Place Order
            </button>
          )}
        </div>
      </div>
    </>
  );
};
