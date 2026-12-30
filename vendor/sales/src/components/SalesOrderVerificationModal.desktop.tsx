import React from 'react';
import { DataTable, Column, AlertTriangleIcon } from '@geeksman/core-ui';
import type { SalesOrderVerificationModalProps } from './SalesOrderVerificationModal';

export const SalesOrderVerificationModalDesktop: React.FC<SalesOrderVerificationModalProps> = ({
  report,
  onApplyLiveRatesAndProceed,
  onProceedAsIs,
  onCancel,
}) => {
  if (!report) return null;
  const hasRateMismatches = report.rateMismatches.length > 0;
  const hasStockShortages = report.stockShortages.length > 0;

  const shortageColumns: Column<any>[] = [
    {
      key: 'itemName',
      label: 'Product',
      render: (val, row) => (
        <div>
          <div style={{ color: '#1e293b', fontWeight: 600 }}>{val}</div>
          {row.sku && <div style={{ fontSize: '0.72rem', color: '#64748b' }}>SKU: {row.sku}</div>}
        </div>
      ),
    },
    { key: 'orderQty', label: 'Order Qty', align: 'right' },
    {
      key: 'liveStock',
      label: 'Maxx Stock',
      align: 'right',
      render: (val) => <span style={{ color: val <= 0 ? '#dc2626' : '#d97706', fontWeight: 700 }}>{val}</span>,
    },
    {
      key: 'shortage',
      label: 'Shortage',
      align: 'right',
      render: (val) => <span style={{ color: '#dc2626', fontWeight: 700 }}>-{val}</span>,
    },
  ];

  const rateColumns: Column<any>[] = [
    {
      key: 'itemName',
      label: 'Product',
      render: (val, row) => (
        <div>
          <div style={{ color: '#1e293b', fontWeight: 600 }}>{val}</div>
          {row.sku && <div style={{ fontSize: '0.72rem', color: '#64748b' }}>SKU: {row.sku}</div>}
        </div>
      ),
    },
    { key: 'enteredRate', label: 'Entered Rate', align: 'right', render: (v) => `₹${v.toFixed(2)}` },
    {
      key: 'liveRate',
      label: 'Live Maxx Rate',
      align: 'right',
      render: (v) => <span style={{ fontWeight: 700, color: '#4338ca' }}>₹{v.toFixed(2)}</span>,
    },
    {
      key: 'diff',
      label: 'Diff',
      align: 'right',
      render: (v) => (
        <span style={{ fontWeight: 700, color: v > 0 ? '#dc2626' : '#16a34a' }}>
          {v > 0 ? `+₹${v.toFixed(2)}` : `-₹${Math.abs(v).toFixed(2)}`}
        </span>
      ),
    },
  ];

  return (
    <>
      <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.5)', backdropFilter: 'blur(4px)', zIndex: 100000 }} onClick={onCancel} />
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
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffffff', flexShrink: 0 }}>
            <AlertTriangleIcon size={24} strokeWidth={2.5} />
          </div>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 700, color: '#0f172a' }}>MaxxERP Pre-Order Verification</h3>
            <p style={{ margin: 0, fontSize: '0.82rem', color: '#64748b', marginTop: '2px' }}>
              Live verification against MaxxERP detected pricing or inventory changes.
            </p>
          </div>
        </div>

        {hasStockShortages && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#b91c1c' }}>
              ⚠️ Inventory Shortages ({report.stockShortages.length})
            </div>
            <DataTable columns={shortageColumns} data={report.stockShortages} totalItems={report.stockShortages.length} pageSize={10} currentPage={1} onRowClick={() => {}} />
          </div>
        )}

        {hasRateMismatches && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#4338ca' }}>
              🏷️ Rate Discrepancies ({report.rateMismatches.length})
            </div>
            <DataTable columns={rateColumns} data={report.rateMismatches} totalItems={report.rateMismatches.length} pageSize={10} currentPage={1} onRowClick={() => {}} />
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', borderTop: '1px solid #f1f5f9', paddingTop: '1rem', flexWrap: 'wrap' }}>
          <button type="button" onClick={onCancel} style={{ padding: '0.6rem 1.1rem', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', color: '#475569', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer' }}>
            Cancel &amp; Review Form
          </button>
          <button type="button" onClick={onProceedAsIs} style={{ padding: '0.6rem 1.1rem', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: '#f8fafc', color: '#334155', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer' }}>
            Proceed As-Is
          </button>
          {hasRateMismatches && (
            <button type="button" onClick={onApplyLiveRatesAndProceed} style={{ padding: '0.6rem 1.25rem', borderRadius: '8px', border: 'none', backgroundColor: '#4f46e5', color: '#ffffff', fontSize: '0.85rem', fontWeight: 700, cursor: 'pointer' }}>
              Apply Live Rates &amp; Place Order
            </button>
          )}
        </div>
      </div>
    </>
  );
};
