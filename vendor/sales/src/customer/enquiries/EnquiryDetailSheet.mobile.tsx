import React from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft } from 'lucide-react';
import { Enquiry, EnquiryLine } from './Enquiries';

export interface EnquiryDetailSheetMobileProps {
  selectedEnquiry: Enquiry;
  enquiryLines: EnquiryLine[];
  onClose: () => void;
  formatDate: (dateStr: string) => string;
  getStatusColor: (status: string) => string;
}

export const EnquiryDetailSheetMobile: React.FC<EnquiryDetailSheetMobileProps> = ({
  selectedEnquiry,
  enquiryLines,
  onClose,
  formatDate,
  getStatusColor,
}) => {
  const estimatedTotal = enquiryLines.reduce((sum, line) => sum + line.quantity * (line.price || 0), 0);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: '#f9fafb', zIndex: 9000 }}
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
                <span style={{ fontSize: '0.9rem', fontWeight: 900, color: '#1e293b' }}>
                  {`Enquiry #${selectedEnquiry.enquiry_number}`}
                </span>
                <span style={{ fontSize: '0.7rem', fontWeight: 600, color: '#94a3b8' }}>
                  {formatDate(selectedEnquiry.enquiry_date || '')}
                </span>
              </div>
            </div>
            <span
              style={{
                fontSize: '0.75rem',
                fontWeight: 950,
                color: '#10b981',
                background: 'rgba(16, 185, 129, 0.15)',
                padding: '0.25rem 0.6rem',
                borderRadius: '0.75rem',
              }}
            >
              {selectedEnquiry.status}
            </span>
          </div>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '1.25rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ background: '#fff', padding: '1.25rem', borderRadius: '1.25rem', border: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '0.7rem', fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Estimated Value</div>
                <div style={{ fontSize: '1.2rem', fontWeight: 900, color: '#1e293b', marginTop: '0.2rem' }}>₹{estimatedTotal.toFixed(2)}</div>
              </div>
              <span
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 900,
                  color: getStatusColor(selectedEnquiry.status),
                  background: `${getStatusColor(selectedEnquiry.status)}15`,
                  padding: '0.4rem 0.85rem',
                  borderRadius: '1.5rem',
                }}
              >
                {selectedEnquiry.status}
              </span>
            </div>

            {selectedEnquiry.remarks && (
              <div style={{ background: '#fff', padding: '1.25rem', borderRadius: '1.25rem', border: '1px solid #f1f5f9' }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#6b7280', marginBottom: '0.5rem', textTransform: 'uppercase' }}>Remarks</div>
                <div style={{ fontSize: '0.9rem', color: '#374151', fontStyle: 'italic' }}>
                  "{selectedEnquiry.remarks}"
                </div>
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 900, color: '#1e293b' }}>Enquired Items ({enquiryLines.length})</h3>
              {enquiryLines.map((item, idx) => (
                <div
                  key={item.id || idx}
                  style={{ background: '#fff', padding: '1rem', borderRadius: '1.25rem', border: '1px solid #f1f5f9', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}
                >
                  <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                    <div style={{ width: '22px', height: '22px', borderRadius: '11px', background: '#f1f5f9', color: '#64748b', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', fontWeight: 900, flexShrink: 0, marginTop: '0.2rem' }}>
                      {idx + 1}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 800, fontSize: '0.9rem', color: '#111827', lineHeight: 1.3, marginBottom: '0.25rem' }}>{item.product_name || `Variant ${item.variant_id}`}</div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem' }}>
                        <span style={{ fontSize: '0.85rem', color: '#6b7280' }}>Unit Price:</span>
                        <span style={{ fontWeight: 700, fontSize: '0.9rem', color: '#374151' }}>₹{(item.price || 0).toFixed(2)}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.25rem' }}>
                        <span style={{ fontSize: '0.85rem', color: '#6b7280' }}>Quantity:</span>
                        <span style={{ fontWeight: 850, fontSize: '1rem', color: 'var(--primary, #1a56db)' }}>{item.quantity}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.25rem', paddingTop: '0.5rem', borderTop: '1px dashed #f1f5f9' }}>
                        <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#6b7280' }}>Subtotal:</span>
                        <span style={{ fontWeight: 900, fontSize: '1rem', color: 'var(--primary, #1a56db)' }}>₹{((item.price || 0) * item.quantity).toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              <div style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: '1.25rem', border: '1.5px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem' }}>
                <span style={{ fontWeight: 850, fontSize: '0.95rem', color: '#475569' }}>Total Estimated Value:</span>
                <span style={{ fontWeight: 950, fontSize: '1.15rem', color: 'var(--primary, #1a56db)' }}>₹{estimatedTotal.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
