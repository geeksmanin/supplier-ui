import React from 'react';
import { Tag } from 'lucide-react';
import { BatchPricingModalViewProps } from './BatchPricingModal.types';
import { BatchPricingModalFormBody } from './BatchPricingModalFormBody';

export const BatchPricingModalDesktop: React.FC<BatchPricingModalViewProps> = (props) => (
  <div
    role="dialog"
    aria-modal="true"
    aria-label="Batch and Pricing Setup"
    style={{ position: 'fixed', inset: 0, zIndex: 10000, backgroundColor: 'rgba(15, 23, 42, 0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}
    onClick={props.onClose}
  >
    <div style={{ backgroundColor: '#ffffff', borderRadius: '14px', width: '100%', maxWidth: '500px', border: '1px solid #e2e8f0', overflow: 'hidden' }} onClick={(e) => e.stopPropagation()}>
      <div style={{ padding: '0.9rem 1.25rem', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '0.5rem', backgroundColor: '#f8fafc' }}>
        <Tag size={17} color="#2563eb" />
        <strong style={{ fontSize: '0.95rem', color: '#0f172a' }}>Batch &amp; Pricing Setup</strong>
        {props.itemName && <span style={{ fontSize: '0.75rem', color: '#64748b' }}>· {props.itemName}</span>}
      </div>
      <BatchPricingModalFormBody {...props} />
    </div>
  </div>
);
