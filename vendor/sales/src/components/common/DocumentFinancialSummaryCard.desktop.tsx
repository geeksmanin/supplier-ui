import React from 'react';
import { Input } from '@geeksman/core-ui';
import { DocumentFinancialSummaryCardProps } from './DocumentFinancialSummaryCard.types';

export const DocumentFinancialSummaryCardDesktop: React.FC<DocumentFinancialSummaryCardProps> = ({
  formData,
  updateField,
  isView,
}) => {
  return (
    <div
      style={{
        backgroundColor: '#ffffff',
        borderRadius: '10px',
        border: '1px solid #e2e8f0',
        padding: '0.85rem 1rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.55rem',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
      }}
    >
      <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0f172a', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.35rem' }}>
        Financial Summary (₹)
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: '#475569' }}>
        <span>Subtotal (Base Value):</span>
        <span style={{ fontWeight: 600, color: '#0f172a' }}>₹{Number(formData.subtotal || 0).toFixed(2)}</span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.78rem', color: '#475569' }}>
        <span>Overall Discount:</span>
        <div style={{ width: '105px' }}>
          <Input
            containerStyle={{ marginBottom: 0 }}
            style={{ height: '28px', fontSize: '0.78rem', padding: '0.15rem 0.4rem' }}
            type="number"
            min="0"
            step="0.01"
            placeholder="0"
            value={formData.discount_amount === 0 ? '' : formData.discount_amount}
            disabled={isView}
            onFocus={(e) => {
              if (Number(e.target.value) === 0) {
                e.target.value = '';
              }
              e.target.select();
            }}
            onClick={(e) => {
              const target = e.target as HTMLInputElement;
              if (Number(target.value) === 0) {
                target.value = '';
              }
              target.select();
            }}
            onChange={(e) => {
              const val = e.target.value;
              updateField('discount_amount', val === '' ? 0 : Math.max(0, Number(val) || 0));
            }}
          />
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: '#475569' }}>
        <span>Total Taxes (GST / VAT):</span>
        <span style={{ fontWeight: 600, color: '#0f172a' }}>₹{Number(formData.tax_amount || 0).toFixed(2)}</span>
      </div>

      {/* HSN / GST Tax Breakdown Summary */}
      {(() => {
        const hsnMap: Record<string, { hsn: string; taxable: number; taxRate: number; taxAmt: number }> = {};
        (formData.lines || []).forEach((l: any) => {
          const hsn = l.hsn_code_snapshot || 'N/A';
          if (!hsnMap[hsn]) {
            hsnMap[hsn] = { hsn, taxable: 0, taxRate: Number(l.tax_percent) || 0, taxAmt: 0 };
          }
          const qty = Number(l.quantity) || 0;
          const price = Number(l.unit_price) || 0;
          hsnMap[hsn].taxable += (qty * price);
          hsnMap[hsn].taxAmt += (Number(l.tax_amount) || 0);
        });
        const hsnList = Object.values(hsnMap);
        if (hsnList.length === 0) return null;
        return (
          <div style={{ marginTop: '0.2rem', paddingTop: '0.35rem', borderTop: '1px dashed #e2e8f0' }}>
            <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#475569', marginBottom: '0.25rem' }}>
              HSN Tax Breakdown
            </div>
            <table style={{ width: '100%', fontSize: '0.7rem', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ backgroundColor: '#f8fafc', color: '#64748b' }}>
                  <th style={{ padding: '0.2rem 0.3rem', textAlign: 'left' }}>HSN</th>
                  <th style={{ padding: '0.2rem 0.3rem', textAlign: 'right' }}>Taxable</th>
                  <th style={{ padding: '0.2rem 0.3rem', textAlign: 'right' }}>GST %</th>
                  <th style={{ padding: '0.2rem 0.3rem', textAlign: 'right' }}>Tax Amt</th>
                </tr>
              </thead>
              <tbody>
                {hsnList.map((h, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '0.2rem 0.3rem', fontWeight: 600 }}>{h.hsn}</td>
                    <td style={{ padding: '0.2rem 0.3rem', textAlign: 'right' }}>₹{h.taxable.toFixed(2)}</td>
                    <td style={{ padding: '0.2rem 0.3rem', textAlign: 'right' }}>{h.taxRate}%</td>
                    <td style={{ padding: '0.2rem 0.3rem', textAlign: 'right', fontWeight: 600 }}>₹{h.taxAmt.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      })()}

      {!isView && formData?.auto_post_stock !== undefined && (
        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontSize: '0.82rem',
            fontWeight: 600,
            color: 'var(--color-text-primary, #1e293b)',
            cursor: 'pointer',
            paddingTop: '0.35rem',
          }}
        >
          <input
            type="checkbox"
            checked={Boolean(formData.auto_post_stock)}
            onChange={(e) => updateField('auto_post_stock', e.target.checked)}
          />
          <span>Deduct Stock & Post Vouchers on Save</span>
        </label>
      )}

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '1rem',
          fontWeight: 800,
          color: '#1d4ed8',
          borderTop: '1px solid #e2e8f0',
          paddingTop: '0.5rem',
          marginTop: '0.2rem',
          backgroundColor: '#eff6ff',
          padding: '0.5rem 0.75rem',
          borderRadius: '6px',
        }}
      >
        <span>Grand Total:</span>
        <span>₹{Number(formData.total_amount || 0).toFixed(2)}</span>
      </div>
    </div>
  );
};
