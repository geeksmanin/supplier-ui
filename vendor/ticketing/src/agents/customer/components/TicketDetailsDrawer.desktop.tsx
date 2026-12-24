import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { X, CheckCircle2, Clock, Phone, AlertCircle, ExternalLink, Package, RefreshCw, CreditCard, Tag } from 'lucide-react';
import { ImageLightboxModal, Z_INDEX } from '@geeksman/core-ui';
import { TicketDetailsDrawerViewProps } from './TicketDetailsDrawer.types';
import { CustomerTicketCategory, CustomerTicketStatus } from '../../../types/customerSupport';
import { TicketCategoryIcon } from '../../../components/icons/TicketCategory3DIcon';

export const TicketDetailsDrawerDesktop: React.FC<TicketDetailsDrawerViewProps> = ({
  isOpen,
  onClose,
  ticket,
  onResolveTicket,
}) => {
  const [zoomUrl, setZoomUrl] = useState<string | null>(null);

  if (!isOpen) return null;

  const isResolved = ticket.status === 'RESOLVED' || ticket.status === 'CLOSED';

  const getCategoryMeta = (cat: CustomerTicketCategory): { label: string; icon: React.ReactNode; color: string } => {
    switch (cat) {
      case 'ORDER_ISSUE':
        return { label: 'Order / Delivery Issue', icon: <TicketCategoryIcon category="ORDER_ISSUE" size={22} />, color: '#0284c7' };
      case 'SUBSCRIPTION':
        return { label: 'Subscription & License', icon: <TicketCategoryIcon category="SUBSCRIPTION" size={22} />, color: '#7c3aed' };
      case 'BILLING_PAYMENT':
        return { label: 'Billing & Invoices', icon: <TicketCategoryIcon category="BILLING_PAYMENT" size={22} />, color: '#059669' };
      case 'PRODUCT_ENQUIRY':
        return { label: 'Product Enquiry', icon: <TicketCategoryIcon category="PRODUCT_ENQUIRY" size={22} />, color: '#d97706' };
      default:
        return { label: 'Technical Support', icon: <TicketCategoryIcon category="OTHER" size={22} />, color: '#4b5563' };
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
        backgroundColor: 'rgba(15, 23, 42, 0.45)',
        backdropFilter: 'blur(2px)',
        zIndex: Z_INDEX.DRAWER_BACKDROP,
        display: 'flex',
        justifyContent: 'flex-end',
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '440px',
          height: '100%',
          backgroundColor: '#ffffff',
          boxShadow: '-4px 0 24px rgba(0, 0, 0, 0.15)',
          display: 'flex',
          flexDirection: 'column',
          zIndex: Z_INDEX.DRAWER,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* 1. Header */}
        <div
          style={{
            padding: '16px 20px',
            backgroundColor: '#008069',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center' }}>{catMeta.icon}</span>
            <div>
              <div style={{ fontSize: '15px', fontWeight: 700 }}>Ticket Information</div>
              <div style={{ fontSize: '11.5px', color: '#bbf7d0' }}>Complete problem description & references</div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              color: '#ffffff',
              cursor: 'pointer',
              padding: '6px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '50%',
              backgroundColor: 'rgba(255, 255, 255, 0.15)',
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* 2. Scrollable Body */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '18px',
          }}
        >
          {/* Status & Priority Row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 700,
                padding: '3px 10px',
                borderRadius: '12px',
                backgroundColor: statusBadge.bg,
                color: statusBadge.text,
                border: `1px solid ${statusBadge.border}`,
              }}
            >
              Status: {statusBadge.label}
            </span>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 700,
                padding: '3px 10px',
                borderRadius: '12px',
                backgroundColor: '#f1f5f9',
                color: '#334155',
                border: '1px solid #cbd5e1',
              }}
            >
              {catMeta.label}
            </span>
            {ticket.priority === 'URGENT' && (
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  padding: '3px 10px',
                  borderRadius: '12px',
                  backgroundColor: '#fee2e2',
                  color: '#dc2626',
                  border: '1px solid #f87171',
                }}
              >
                ⚡ Urgent Priority
              </span>
            )}
            {ticket.visit_required && (
              <span
                data-testid="ticket-details-visit-badge"
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  padding: '3px 10px',
                  borderRadius: '12px',
                  backgroundColor: '#e0f2fe',
                  color: '#0369a1',
                  border: '1px solid #38bdf8',
                }}
              >
                🏠 Visit Required
              </span>
            )}
          </div>

          {/* Subject Card */}
          <div
            style={{
              backgroundColor: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '10px',
              padding: '14px 16px',
            }}
          >
            <div style={{ fontSize: '11px', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>
              Subject
            </div>
            <div style={{ fontSize: '14.5px', fontWeight: 700, color: '#1e293b', lineHeight: 1.4 }}>
              {ticket.subject || 'Support Ticket'}
            </div>
          </div>

          {/* Description Card */}
          <div
            style={{
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '10px',
              padding: '14px 16px',
            }}
          >
            <div style={{ fontSize: '11px', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '6px' }}>
              Detailed Description
            </div>
            <div style={{ fontSize: '13px', color: '#334155', lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>
              {ticket.description || 'No additional description provided.'}
            </div>
          </div>

          {/* Reference Card */}
          {ticket.reference_name && (
            <div
              style={{
                backgroundColor: '#f0fdf4',
                border: '1px solid #bbf7d0',
                borderRadius: '10px',
                padding: '14px 16px',
              }}
            >
              <div style={{ fontSize: '11px', fontWeight: 600, color: '#166534', textTransform: 'uppercase', marginBottom: '6px' }}>
                Linked Reference
              </div>
              <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#14532d', marginBottom: '4px' }}>
                {ticket.reference_name}
              </div>
              {ticket.reference_id && !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(ticket.reference_id)) && (
                <div style={{ fontSize: '12px', color: '#15803d' }}>
                  Reference Code: <code>{ticket.reference_id}</code>
                </div>
              )}

              {ticket.affected_items && ticket.affected_items.length > 0 && (
                <div style={{ marginTop: '10px', paddingTop: '10px', borderTop: '1px dashed #86efac' }}>
                  <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#166534', marginBottom: '6px' }}>
                    Affected Items ({ticket.affected_items.length}):
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    {ticket.affected_items.map((item, idx) => (
                      <div
                        key={item.id || idx}
                        style={{
                          fontSize: '12px',
                          color: '#1e293b',
                          backgroundColor: '#ffffff',
                          padding: '4px 8px',
                          borderRadius: '6px',
                          border: '1px solid #dcfce7',
                        }}
                      >
                        • <strong>{item.name}</strong> {item.quantity ? `(Qty: ${item.quantity})` : ''}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Photo Proofs Section */}
          {ticket.photos && ticket.photos.length > 0 && (
            <div
              style={{
                backgroundColor: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '10px',
                padding: '14px 16px',
              }}
            >
              <div style={{ fontSize: '11px', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '8px' }}>
                Attached Proofs ({ticket.photos.length})
              </div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {ticket.photos.map((url, idx) => (
                  <img
                    key={idx}
                    src={url}
                    alt={`Proof ${idx + 1}`}
                    onClick={() => setZoomUrl(url)}
                    style={{
                      width: '74px',
                      height: '74px',
                      borderRadius: '8px',
                      objectFit: 'cover',
                      border: '1px solid #cbd5e1',
                      cursor: 'pointer',
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Callback Contact */}
          {ticket.callback_contact && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12.5px', color: '#475569' }}>
              <Phone size={15} color="#008069" />
              <span>Callback Phone: <strong>{ticket.callback_contact}</strong></span>
            </div>
          )}

          {/* Timestamps */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '11.5px', color: '#94a3b8', borderTop: '1px solid #f1f5f9', paddingTop: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Clock size={13} />
              <span>Created: {new Date(ticket.created_at).toLocaleString()}</span>
            </div>
            {ticket.updated_at && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Clock size={13} />
                <span>Last Updated: {new Date(ticket.updated_at).toLocaleString()}</span>
              </div>
            )}
          </div>
        </div>

        {/* 3. Footer Actions */}
        <div
          style={{
            padding: '14px 20px',
            borderTop: '1px solid #e2e8f0',
            backgroundColor: '#f8fafc',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexShrink: 0,
          }}
        >
          <button
            type="button"
            onClick={onClose}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              backgroundColor: '#ffffff',
              border: '1px solid #cbd5e1',
              color: '#334155',
              fontSize: '12.5px',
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
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 16px',
                borderRadius: '8px',
                backgroundColor: '#008069',
                color: '#ffffff',
                border: 'none',
                fontSize: '12.5px',
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 1px 3px rgba(0, 128, 105, 0.3)',
              }}
            >
              <CheckCircle2 size={15} />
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

