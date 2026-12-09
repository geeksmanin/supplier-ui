import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { X, CheckCircle2, Clock, Phone, AlertCircle, ExternalLink, Package } from 'lucide-react';
import { ImageLightboxModal, Z_INDEX } from '@geeksman/core-ui';
import { TicketDetailsDrawerViewProps } from './TicketDetailsDrawer.types';
import { CustomerTicketCategory, CustomerTicketStatus } from '../../../types/customerSupport';
import { TicketCategoryIcon } from '../../../components/icons/TicketCategory3DIcon';

export const TicketDetailsDrawerMobile: React.FC<TicketDetailsDrawerViewProps> = ({
  isOpen,
  onClose,
  ticket,
  onResolveTicket,
}) => {
  const [zoomUrl, setZoomUrl] = useState<string | null>(null);

  if (!isOpen) return null;

  const isResolved = ticket.status === 'RESOLVED' || ticket.status === 'CLOSED';

  const getCategoryMeta = (cat: CustomerTicketCategory): { label: string; icon: React.ReactNode } => {
    switch (cat) {
      case 'ORDER_ISSUE':
        return { label: 'Order Issue', icon: <TicketCategoryIcon category="ORDER_ISSUE" size={20} /> };
      case 'SUBSCRIPTION':
        return { label: 'Subscription', icon: <TicketCategoryIcon category="SUBSCRIPTION" size={20} /> };
      case 'BILLING_PAYMENT':
        return { label: 'Billing / Invoice', icon: <TicketCategoryIcon category="BILLING_PAYMENT" size={20} /> };
      case 'PRODUCT_ENQUIRY':
        return { label: 'Product Enquiry', icon: <TicketCategoryIcon category="PRODUCT_ENQUIRY" size={20} /> };
      default:
        return { label: 'Technical Help', icon: <TicketCategoryIcon category="OTHER" size={20} /> };
    }
  };

  const getStatusBadge = (status: CustomerTicketStatus) => {
    switch (status) {
      case 'OPEN':
        return { label: 'Open', bg: '#fef3c7', text: '#d97706', border: '#fde68a' };
      case 'IN_PROGRESS':
        return { label: 'In Progress', bg: '#dbeafe', text: '#2563eb', border: '#bfdbfe' };
      case 'RESOLVED':
        return { label: 'Resolved', bg: '#dcfce7', text: '#16a34a', border: '#bbf7d0' };
      default:
        return { label: 'Closed', bg: '#f1f5f9', text: '#64748b', border: '#e2e8f0' };
    }
  };

  const catMeta = getCategoryMeta(ticket.category);
  const statusBadge = getStatusBadge(ticket.status);

  const content = (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.55)',
        backdropFilter: 'blur(3px)',
        zIndex: Z_INDEX.DRAWER_BACKDROP,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxHeight: '85vh',
          backgroundColor: '#ffffff',
          borderTopLeftRadius: '20px',
          borderTopRightRadius: '20px',
          boxShadow: '0 -4px 20px rgba(0, 0, 0, 0.2)',
          display: 'flex',
          flexDirection: 'column',
          zIndex: Z_INDEX.DRAWER,
          overflow: 'hidden',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Grab Handle */}
        <div style={{ display: 'flex', justifyContent: 'center', paddingTop: '10px', paddingBottom: '4px' }}>
          <div style={{ width: '40px', height: '4px', borderRadius: '2px', backgroundColor: '#cbd5e1' }} />
        </div>

        {/* Header */}
        <div
          style={{
            padding: '8px 16px 12px 16px',
            borderBottom: '1px solid #f1f5f9',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center' }}>{catMeta.icon}</span>
            <div>
              <div style={{ fontSize: '15px', fontWeight: 700, color: '#1e293b' }}>
                Ticket Details
              </div>
              <div style={{ fontSize: '11px', color: '#64748b' }}>
                {catMeta.label}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              color: '#64748b',
              cursor: 'pointer',
              padding: '6px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Scrollable Body */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '16px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          {/* Status Badges */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: '10px',
                backgroundColor: statusBadge.bg,
                color: statusBadge.text,
                border: `1px solid ${statusBadge.border}`,
              }}
            >
              {statusBadge.label}
            </span>
            {ticket.priority === 'URGENT' && (
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  padding: '2px 8px',
                  borderRadius: '10px',
                  backgroundColor: '#fee2e2',
                  color: '#dc2626',
                  border: '1px solid #f87171',
                }}
              >
                ⚡ Urgent
              </span>
            )}
            {ticket.visit_required && (
              <span
                data-testid="ticket-details-visit-badge"
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  padding: '2px 8px',
                  borderRadius: '10px',
                  backgroundColor: '#e0f2fe',
                  color: '#0369a1',
                  border: '1px solid #38bdf8',
                }}
              >
                🏠 Visit Required
              </span>
            )}
          </div>

          {/* Subject */}
          <div style={{ backgroundColor: '#f8fafc', padding: '12px 14px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '10.5px', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>
              Subject
            </div>
            <div style={{ fontSize: '14px', fontWeight: 700, color: '#1e293b' }}>
              {ticket.subject || 'Support Ticket'}
            </div>
          </div>

          {/* Description */}
          <div style={{ backgroundColor: '#ffffff', padding: '12px 14px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '10.5px', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '6px' }}>
              Description
            </div>
            <div style={{ fontSize: '13px', color: '#334155', lineHeight: 1.45, whiteSpace: 'pre-wrap' }}>
              {ticket.description || 'No description provided.'}
            </div>
          </div>

          {/* Linked Reference */}
          {ticket.reference_name && (
            <div style={{ backgroundColor: '#f0fdf4', padding: '12px 14px', borderRadius: '10px', border: '1px solid #bbf7d0' }}>
              <div style={{ fontSize: '10.5px', fontWeight: 600, color: '#166534', textTransform: 'uppercase', marginBottom: '4px' }}>
                Reference
              </div>
              <div style={{ fontSize: '13px', fontWeight: 700, color: '#14532d' }}>
                {ticket.reference_name}
              </div>

              {ticket.affected_items && ticket.affected_items.length > 0 && (
                <div style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px dashed #86efac' }}>
                  <div style={{ fontSize: '11px', fontWeight: 700, color: '#166534', marginBottom: '4px' }}>
                    Affected Items ({ticket.affected_items.length}):
                  </div>
                  {ticket.affected_items.map((item, idx) => (
                    <div key={item.id || idx} style={{ fontSize: '12px', color: '#1e293b', marginBottom: '2px' }}>
                      • {item.name} {item.quantity ? `(Qty: ${item.quantity})` : ''}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Photos */}
          {ticket.photos && ticket.photos.length > 0 && (
            <div>
              <div style={{ fontSize: '11px', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '6px' }}>
                Attachments ({ticket.photos.length})
              </div>
              <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
                {ticket.photos.map((url, idx) => (
                  <img
                    key={idx}
                    src={url}
                    alt={`Attachment ${idx + 1}`}
                    onClick={() => setZoomUrl(url)}
                    style={{
                      width: '64px',
                      height: '64px',
                      borderRadius: '8px',
                      objectFit: 'cover',
                      border: '1px solid #cbd5e1',
                      flexShrink: 0,
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Contact */}
          {ticket.callback_contact && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#475569' }}>
              <Phone size={14} color="#008069" />
              <span>Contact: <strong>{ticket.callback_contact}</strong></span>
            </div>
          )}

          {/* Timestamps */}
          <div style={{ fontSize: '11px', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '4px', paddingTop: '8px' }}>
            <Clock size={12} />
            <span>Created: {new Date(ticket.created_at).toLocaleString()}</span>
          </div>
        </div>

        {/* Bottom Actions */}
        <div
          style={{
            padding: '12px 16px',
            borderTop: '1px solid #f1f5f9',
            backgroundColor: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            flexShrink: 0,
          }}
        >
          <button
            type="button"
            onClick={onClose}
            style={{
              flex: 1,
              padding: '10px',
              borderRadius: '8px',
              backgroundColor: '#f1f5f9',
              border: 'none',
              color: '#475569',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Close
          </button>
          {!isResolved && onResolveTicket && (
            <button
              type="button"
              onClick={() => {
                onResolveTicket(ticket.id);
                onClose();
              }}
              style={{
                flex: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                padding: '10px',
                borderRadius: '8px',
                backgroundColor: '#008069',
                color: '#ffffff',
                border: 'none',
                fontSize: '13px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              <CheckCircle2 size={16} />
              <span>Mark as Resolved</span>
            </button>
          )}
        </div>
      </div>

      {zoomUrl && (
        <ImageLightboxModal
          isOpen={Boolean(zoomUrl)}
          src={zoomUrl}
          onClose={() => setZoomUrl(null)}
        />
      )}
    </div>
  );

  if (typeof document !== 'undefined' && document.body) {
    return createPortal(content, document.body);
  }
  return content;
};

