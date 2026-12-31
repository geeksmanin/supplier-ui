import React from 'react';
import { EnquiryLine } from './Enquiries';

export interface EnquiryManifestTableDesktopProps {
  remarks?: string;
  enquiryLines: EnquiryLine[];
  estimatedTotal: number;
}

export const EnquiryManifestTableDesktop: React.FC<EnquiryManifestTableDesktopProps> = ({
  remarks,
  enquiryLines,
  estimatedTotal,
}) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
    {remarks && (
      <div style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: '1.5rem', border: '1px solid #e2e8f0', fontSize: '0.95rem' }}>
        <div style={{ color: '#6b7280', marginBottom: '0.5rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: '0.8rem' }}>Client Remarks</div>
        <div style={{ color: '#374151', fontStyle: 'italic' }}>"{remarks}"</div>
      </div>
    )}

    <div
      style={{
        background: '#fff',
        borderRadius: '1.5rem',
        border: '1px solid #e5e7eb',
        overflow: 'hidden',
        boxShadow: '0 4px 6px -1px rgba(0,0,0,0.03)',
        display: 'grid',
        gridTemplateColumns: '60px 1fr 120px 120px 140px',
      }}
    >
      <div style={{ display: 'contents', fontWeight: 800, fontSize: '0.75rem', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        <div style={{ padding: '1rem', textAlign: 'center', background: '#f8fafc', borderBottom: '1px solid #e5e7eb' }}>#</div>
        <div style={{ padding: '1rem', borderLeft: '1px solid #e5e7eb', background: '#f8fafc', borderBottom: '1px solid #e5e7eb' }}>Product Variant Name</div>
        <div style={{ padding: '1rem', borderLeft: '1px solid #e5e7eb', background: '#f8fafc', borderBottom: '1px solid #e5e7eb', textAlign: 'right' }}>Unit Price</div>
        <div style={{ padding: '1rem', borderLeft: '1px solid #e5e7eb', background: '#f8fafc', borderBottom: '1px solid #e5e7eb', textAlign: 'center' }}>Quantity</div>
        <div style={{ padding: '1rem', borderLeft: '1px solid #e5e7eb', background: '#f8fafc', borderBottom: '1px solid #e5e7eb', textAlign: 'right', color: 'var(--primary, #1a56db)' }}>Subtotal</div>
      </div>

      {enquiryLines.map((item, idx) => {
        const isLast = idx === enquiryLines.length - 1;
        const borderStyle = isLast ? 'none' : '1px solid #e5e7eb';
        const itemPrice = item.price || 0;
        const subtotal = item.quantity * itemPrice;

        return (
          <React.Fragment key={item.id || idx}>
            <div style={{ display: 'contents' }}>
              <div style={{ padding: '1rem', textAlign: 'center', fontSize: '0.9rem', fontWeight: 800, color: '#9ca3af', display: 'flex', alignItems: 'center', justifyContent: 'center', borderBottom: borderStyle }}>{idx + 1}</div>
              <div style={{ padding: '1rem', borderLeft: '1px solid #e5e7eb', display: 'flex', flexDirection: 'column', justifyContent: 'center', borderBottom: borderStyle }}>
                <div style={{ fontWeight: 800, fontSize: '0.95rem', color: '#111827', marginBottom: '0.25rem' }}>{item.product_name || `Variant ${item.variant_id}`}</div>
              </div>
              <div style={{ padding: '1rem', borderLeft: '1px solid #e5e7eb', textAlign: 'right', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', fontSize: '0.95rem', fontWeight: 700, color: '#374151', borderBottom: borderStyle }}>
                ₹{itemPrice.toFixed(2)}
              </div>
              <div style={{ padding: '1rem', borderLeft: '1px solid #e5e7eb', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', borderBottom: borderStyle }}>
                <span style={{ background: 'rgba(26, 86, 219, 0.05)', color: 'var(--primary, #1a56db)', padding: '0.4rem 1.25rem', borderRadius: '0.65rem', fontWeight: 900, fontSize: '0.95rem' }}>
                  {item.quantity}
                </span>
              </div>
              <div style={{ padding: '1rem', borderLeft: '1px solid #e5e7eb', textAlign: 'right', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', fontSize: '0.95rem', fontWeight: 900, color: 'var(--primary, #1a56db)', borderBottom: borderStyle }}>
                ₹{subtotal.toFixed(2)}
              </div>
            </div>
          </React.Fragment>
        );
      })}

      <div style={{ display: 'contents' }}>
        <div
          style={{
            gridColumn: 'span 4',
            padding: '1.25rem 1rem',
            borderTop: '2px solid #e5e7eb',
            background: '#f8fafc',
            textAlign: 'right',
            fontWeight: 800,
            fontSize: '0.95rem',
            color: '#475569',
          }}
        >
          Total Estimated Value:
        </div>
        <div
          style={{
            padding: '1.25rem 1rem',
            borderTop: '2px solid #e5e7eb',
            borderLeft: '1px solid #e5e7eb',
            background: '#f8fafc',
            textAlign: 'right',
            fontWeight: 950,
            fontSize: '1.1rem',
            color: 'var(--primary, #1a56db)',
          }}
        >
          ₹{estimatedTotal.toFixed(2)}
        </div>
      </div>
    </div>
  </div>
);
