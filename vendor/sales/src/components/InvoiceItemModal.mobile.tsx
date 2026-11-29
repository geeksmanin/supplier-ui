import React from 'react';
import type { useInvoiceItemModal } from '../hooks/useInvoiceItemModal';
import { InvoiceItemFieldsSection } from './InvoiceItemFieldsSection';
import './InvoiceItemModal.css';

export interface InvoiceItemModalMobileProps {
  modal: ReturnType<typeof useInvoiceItemModal>;
}

export const InvoiceItemModalMobile: React.FC<InvoiceItemModalMobileProps> = ({ modal }) => (
  <div className="inv-item-modal-sheet-overlay" onClick={modal.onClose}>
    <div className="inv-item-modal-sheet" onClick={(e) => e.stopPropagation()}>
      <div className="inv-item-modal-header">
        <strong style={{ fontSize: '0.98rem' }}>
          {modal.selectedVariantId || modal.productName ? 'Set Quantity & Tracking' : modal.editIndex !== undefined && modal.editIndex !== null ? 'Edit Line Item' : '+ Add Invoice Item'}
        </strong>
        <button type="button" onClick={modal.onClose} style={{ background: 'none', border: 'none', fontSize: '1.4rem', cursor: 'pointer', lineHeight: 1 }}>&times;</button>
      </div>
      <InvoiceItemFieldsSection modal={modal} />
    </div>
  </div>
);
