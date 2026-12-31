import React from 'react';
import { Input } from '@geeksman/core-ui';
import { quotationFormStyles as s } from './QuotationFormPage.styles';

interface QuotationFormSummarySectionProps {
  variant: 'desktop' | 'mobile';
  isView: boolean;
  notes: string;
  setNotes: (v: string) => void;
  terms: string;
  setTerms: (v: string) => void;
  discountAmount: number;
  setDiscountAmount: (v: number) => void;
  taxAmount: number;
  setTaxAmount: (v: number) => void;
  calculatedSubtotal: number;
  calculatedGrandTotal: number;
  setIsDirty: (v: boolean) => void;
}

export const QuotationFormSummarySection: React.FC<QuotationFormSummarySectionProps> = ({
  variant,
  isView,
  notes,
  setNotes,
  terms,
  setTerms,
  discountAmount,
  setDiscountAmount,
  taxAmount,
  setTaxAmount,
  calculatedSubtotal,
  calculatedGrandTotal,
  setIsDirty,
}) => {
  const isMobile = variant === 'mobile';
  const inputWidth = isMobile ? '90px' : '110px';
  const inputHeight = isMobile ? '28px' : '30px';

  return (
    <div style={isMobile ? s.mobileCard : s.desktopSummaryCard}>
      {isMobile ? (
        <div>
          <label style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b', display: 'block', marginBottom: '4px' }}>Notes</label>
          <textarea
            value={notes}
            onChange={(e) => {
              setNotes(e.target.value);
              setIsDirty(true);
            }}
            disabled={isView}
            rows={2}
            placeholder="Quotation notes..."
            style={s.textarea}
          />
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <h4 style={{ margin: 0, fontSize: '0.88rem', fontWeight: 700, color: '#334155' }}>
            Notes & Commercial Terms
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <label style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b' }}>Customer Notes / Remarks</label>
            <textarea
              value={notes}
              onChange={(e) => {
                setNotes(e.target.value);
                setIsDirty(true);
              }}
              disabled={isView}
              rows={3}
              placeholder="Add quotation notes, delivery expectations, or terms..."
              style={s.textarea}
            />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <label style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b' }}>Terms & Conditions</label>
            <textarea
              value={terms}
              onChange={(e) => {
                setTerms(e.target.value);
                setIsDirty(true);
              }}
              disabled={isView}
              rows={2}
              placeholder="Payment terms, validity clauses..."
              style={s.textarea}
            />
          </div>
        </div>
      )}

      <div style={isMobile ? s.mobileTotalsBox : s.desktopTotalsBox}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: isMobile ? undefined : '0.82rem', color: isMobile ? '#64748b' : '#475569' }}>
          <span>Subtotal:</span>
          <strong style={{ color: '#0f172a' }}>₹ {calculatedSubtotal.toFixed(2)}</strong>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: isMobile ? undefined : '0.82rem', color: '#475569' }}>
          <span style={{ color: isMobile ? '#64748b' : undefined }}>Discount (₹):</span>
          <Input
            type="number"
            min={0}
            placeholder="0"
            value={discountAmount === 0 ? '' : discountAmount}
            onFocus={(e) => {
              if (Number(e.target.value) === 0) e.target.value = '';
              e.target.select();
            }}
            onClick={(e) => {
              const target = e.target as HTMLInputElement;
              if (Number(target.value) === 0) target.value = '';
              target.select();
            }}
            onChange={(e) => {
              const val = e.target.value;
              setDiscountAmount(val === '' ? 0 : Math.max(0, Number(val) || 0));
              setIsDirty(true);
            }}
            disabled={isView}
            style={{ width: inputWidth, textAlign: 'right', padding: '0.2rem 0.4rem', height: inputHeight }}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: isMobile ? undefined : '0.82rem', color: '#475569' }}>
          <span style={{ color: isMobile ? '#64748b' : undefined }}>Tax (₹):</span>
          <Input
            type="number"
            min={0}
            value={taxAmount}
            onChange={(e) => {
              setTaxAmount(Number(e.target.value));
              setIsDirty(true);
            }}
            disabled={isView}
            style={{ width: inputWidth, textAlign: 'right', padding: '0.2rem 0.4rem', height: inputHeight }}
          />
        </div>

        <div style={{
          borderTop: '2px dashed #cbd5e1',
          paddingTop: isMobile ? '0.5rem' : '0.75rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: isMobile ? '0.95rem' : '1.05rem',
          fontWeight: 800,
          color: '#0f172a',
        }}>
          <span>Grand Total:</span>
          <span style={{ color: '#0284c7' }}>₹ {calculatedGrandTotal.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
};
