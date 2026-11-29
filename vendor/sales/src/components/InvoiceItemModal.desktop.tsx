import React from 'react';
import type { useInvoiceItemModal } from '../hooks/useInvoiceItemModal';
import { InvoiceItemFieldsSection } from './InvoiceItemFieldsSection';
import './InvoiceItemModal.css';

export interface InvoiceItemModalViewProps {
  modal: ReturnType<typeof useInvoiceItemModal>;
}

export const InvoiceItemModalDesktop: React.FC<InvoiceItemModalViewProps> = ({ modal }) => (
  <div className="inv-item-modal-overlay">
    <div className="inv-item-modal-card">
      <div className="inv-item-modal-header">
        <div>
          <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700 }}>
            {modal.selectedVariantId || modal.productName ? 'Set Quantity & Tracking' : modal.editIndex !== undefined && modal.editIndex !== null ? 'Edit Line Item' : '+ Add Invoice Item'}
          </h3>
          <p style={{ margin: '2px 0 0 0', fontSize: '0.74rem' }}>
            Confirm variant, batch/serial tracking, HSN & GST tax rate, and quantity.
          </p>
        </div>
        <button type="button" onClick={modal.onClose} style={{ background: 'none', border: 'none', fontSize: '1.4rem', cursor: 'pointer', lineHeight: 1 }}>&times;</button>
      </div>
      <InvoiceItemFieldsSection modal={modal} />
    </div>
  </div>
);
