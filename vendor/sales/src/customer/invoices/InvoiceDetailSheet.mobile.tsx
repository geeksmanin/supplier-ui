import React from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, Download } from 'lucide-react';
import { Invoice, InvoiceLine } from './Invoices';

export interface InvoiceDetailSheetMobileProps {
  selectedInvoice: Invoice;
  invoiceLines: InvoiceLine[];
  loadingDetail: boolean;
  onClose: () => void;
  onPayOnline?: (invoice: Invoice) => void;
  triggerDownload: (invoice: Invoice) => void;
  formatDate: (dateStr: string) => string;
  getStatusColor: (status: string) => string;
}

export const InvoiceDetailSheetMobile: React.FC<InvoiceDetailSheetMobileProps> = ({
  selectedInvoice,
  invoiceLines,
  loadingDetail,
  onClose,
  onPayOnline,
  triggerDownload,
  formatDate,
  getStatusColor,
}) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.45)', backdropFilter: 'blur(4px)', zIndex: 9999, display: 'flex', alignItems: 'flex-end' }}
    onClick={onClose}
  >
    <motion.div
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: 'tween', ease: 'easeOut', duration: 0.2 }}
      onClick={(e) => e.stopPropagation()}
      style={{
        background: '#f9fafb',
        width: '100%',
        height: '100dvh',
        borderRadius: '16px 16px 0 0',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        paddingBottom: '80px',
        boxSizing: 'border-box',
      }}
    >
      <div
        style={{
          padding: '1rem 1.25rem',
          background: '#fff',
          borderBottom: '1px solid #e5e7eb',
          position: 'sticky',
          top: 0,
          zIndex: 10,
          boxShadow: '0 4px 12px rgba(0,0,0,0.03)',
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button
              onClick={onClose}
              style={{ background: '#f1f5f9', border: 'none', width: '36px', height: '36px', borderRadius: '0.75rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <ChevronLeft size={20} color="#6b7280" />
            </button>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '0.9rem', fontWeight: 900, color: '#1e293b' }}>Invoice #{selectedInvoice.invoice_number}</span>
              <span style={{ fontSize: '0.7rem', fontWeight: 600, color: '#94a3b8' }}>Due: {formatDate(selectedInvoice.due_date)}</span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            {onPayOnline && (selectedInvoice.status === 'UNPAID' || selectedInvoice.status === 'OVERDUE') && (
              <button
                type="button"
                data-testid="btn-pay-online-mobile"
                onClick={() => onPayOnline(selectedInvoice)}
                style={{ background: 'var(--primary, #1a56db)', border: 'none', color: '#ffffff', cursor: 'pointer', padding: '0.35rem 0.65rem', borderRadius: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem', fontWeight: 800 }}
              >
                Pay Online
              </button>
            )}
            <button
              onClick={() => {
                onClose();
                window.location.hash = `#/tickets?ref_type=invoice&ref_id=${selectedInvoice.id}`;
              }}
              style={{ background: 'rgba(26, 86, 219, 0.05)', border: 'none', color: 'var(--primary, #1a56db)', cursor: 'pointer', padding: '0.35rem 0.65rem', borderRadius: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem', fontWeight: 800 }}
            >
              Support
            </button>
            <button
              onClick={() => triggerDownload(selectedInvoice)}
              style={{ background: 'rgba(26, 86, 219, 0.05)', border: 'none', color: 'var(--primary, #1a56db)', cursor: 'pointer', padding: '0.35rem 0.65rem', borderRadius: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem', fontWeight: 800 }}
            >
              <Download size={14} /> PDF
            </button>
            <span
              style={{
                fontSize: '0.75rem',
                fontWeight: 950,
                color: getStatusColor(selectedInvoice.status),
                background: `${getStatusColor(selectedInvoice.status)}15`,
                padding: '0.25rem 0.6rem',
                borderRadius: '0.75rem',
              }}
            >
              {selectedInvoice.status}
            </span>
          </div>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '1.25rem' }}>
        {loadingDetail ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {[1, 2, 3].map((k) => (
              <div key={k} style={{ height: '64px', borderRadius: '1rem', backgroundColor: '#f1f5f9' }} />
            ))}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 900, color: '#1e293b' }}>Invoice Items ({invoiceLines.length})</h3>
              {invoiceLines.map((item, idx) => (
                <div
                  key={item.id || idx}
                  style={{ background: '#fff', padding: '1rem', borderRadius: '1.25rem', border: '1px solid #f1f5f9', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}
                >
                  <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                    <div style={{ width: '22px', height: '22px', borderRadius: '11px', background: '#f1f5f9', color: '#64748b', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', fontWeight: 900, flexShrink: 0, marginTop: '0.2rem' }}>
                      {idx + 1}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 800, fontSize: '0.9rem', color: '#111827', lineHeight: 1.3, marginBottom: '0.25rem' }}>Product: {item.product_id}</div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem' }}>
                        <span style={{ fontSize: '0.8rem', color: '#6b7280' }}>
                          Qty: <strong style={{ color: 'var(--primary, #1a56db)' }}>{item.quantity}</strong> &times; ${Number(item.unit_price).toFixed(2)}
                        </span>
                        <span style={{ fontWeight: 800, fontSize: '0.95rem', color: '#111827' }}>
                          ${Number(item.line_total).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ background: '#fff', padding: '1rem 1.25rem', borderRadius: '1.25rem', border: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.9rem', fontWeight: 800, color: '#6b7280' }}>Total Invoiced Amount</span>
              <span style={{ fontSize: '1.3rem', fontWeight: 950, color: 'var(--primary, #1a56db)' }}>
                ${Number(selectedInvoice.total_amount).toFixed(2)}
              </span>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  </motion.div>
);
