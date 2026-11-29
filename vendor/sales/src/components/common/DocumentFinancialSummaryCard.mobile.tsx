import React from 'react';
import { Input } from '@geeksman/core-ui';
import { DocumentFinancialSummaryCardProps } from './DocumentFinancialSummaryCard.types';

export const DocumentFinancialSummaryCardMobile: React.FC<DocumentFinancialSummaryCardProps> = ({
  formData,
  updateField,
  isView,
}) => {
  return (
    <div
      style={{
        backgroundColor: '#ffffff',
        borderRadius: '14px',
        border: '1px solid #e2e8f0',
        padding: '1rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.6rem',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
      }}
    >
      <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#0f172a', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.35rem' }}>
        Financial Summary (₹)
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#475569' }}>
        <span>Subtotal (Base Value):</span>
        <span style={{ fontWeight: 600, color: '#0f172a' }}>₹{Number(formData.subtotal || 0).toFixed(2)}</span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.8rem', color: '#475569' }}>
        <span>Overall Discount:</span>
        <div style={{ width: '110px' }}>
          <Input
            containerStyle={{ marginBottom: 0 }}
            style={{ height: '32px', fontSize: '0.8rem', padding: '0.15rem 0.4rem' }}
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

      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#475569' }}>
        <span>Total Taxes (GST / VAT):</span>
        <span style={{ fontWeight: 600, color: '#0f172a' }}>₹{Number(formData.tax_amount || 0).toFixed(2)}</span>
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '1.05rem',
          fontWeight: 800,
          color: '#1d4ed8',
          borderTop: '1px solid #e2e8f0',
          paddingTop: '0.5rem',
          marginTop: '0.2rem',
          backgroundColor: '#eff6ff',
          padding: '0.6rem 0.85rem',
          borderRadius: '8px',
        }}
      >
        <span>Grand Total:</span>
        <span>₹{Number(formData.total_amount || 0).toFixed(2)}</span>
      </div>
    </div>
  );
};
