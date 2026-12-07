import React from 'react';
import { Building2, Package, Clock, ChevronRight } from 'lucide-react';
import { PurchaseOrder3DIcon, Invoices3DIcon } from '@geeksman/core-ui';
import { PurchaseDocCardProps } from './PurchaseDocCard.types';

const cardContainerStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '12px',
  backgroundColor: 'var(--card-bg, #ffffff)',
  borderRadius: '12px',
  padding: '12px 14px',
  border: '1px solid var(--border-color, #e9edef)',
  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
  cursor: 'pointer',
  transition: 'transform 0.15s cubic-bezier(0.25, 0.1, 0.25, 1), box-shadow 0.15s ease',
  boxSizing: 'border-box',
  width: '100%',
};

const avatarBoxBaseStyle: React.CSSProperties = {
  width: '44px',
  height: '44px',
  borderRadius: '10px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
};

const metaContainerStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '3px',
  minWidth: 0,
  flex: 1,
};

const titleRowStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '8px',
  width: '100%',
  minWidth: 0,
};

const docNumberStyle: React.CSSProperties = {
  fontSize: '13.5px',
  fontWeight: 700,
  color: 'var(--text-primary, #111b21)',
  lineHeight: 1.3,
  letterSpacing: '-0.01em',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  minWidth: 0,
  flex: 1,
};

const supplierRowStyle: React.CSSProperties = {
  fontSize: '12px',
  fontWeight: 500,
  color: 'var(--text-secondary, #54656f)',
  display: 'flex',
  alignItems: 'center',
  gap: '4px',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
};

const sublineRowStyle: React.CSSProperties = {
  fontSize: '11px',
  color: 'var(--text-muted, #8696a0)',
  display: 'flex',
  alignItems: 'center',
  gap: '6px',
  marginTop: '1px',
};

const rightColStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-end',
  gap: '4px',
  flexShrink: 0,
};

const amountStyle: React.CSSProperties = {
  fontSize: '14px',
  fontWeight: 700,
  color: 'var(--text-primary, #111b21)',
  letterSpacing: '-0.01em',
};

export const PurchaseDocCardMobile: React.FC<PurchaseDocCardProps> = ({
  doc,
  onClick,
}) => {
  const isPO = doc.docType === 'PO';

  const avatarStyle: React.CSSProperties = {
    ...avatarBoxBaseStyle,
    background: isPO
      ? 'linear-gradient(135deg, #e8faf4 0%, #d1fae5 100%)'
      : 'linear-gradient(135deg, #e0f2fe 0%, #bae6fd 100%)',
    border: isPO ? '1px solid #a7f3d0' : '1px solid #7dd3fc',
  };

  const getStatusBadgeStyle = (status: string) => {
    switch (status) {
      case 'APPROVED':
      case 'CONFIRMED':
        return { bg: '#ecfdf5', text: '#047857', border: '#a7f3d0' };
      case 'RECEIVED':
      case 'FULLY_RECEIVED':
      case 'FULFILLED':
      case 'PAID':
        return { bg: '#eff6ff', text: '#1d4ed8', border: '#bfdbfe' };
      case 'CANCELLED':
      case 'VOID':
        return { bg: '#fff1f2', text: '#be123c', border: '#fecdd3' };
      default:
        return { bg: '#fffbeb', text: '#b45309', border: '#fde68a' };
    }
  };

  const badgeStyle = getStatusBadgeStyle(doc.status);

  const formattedDate = new Date(doc.date).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });

  const formattedAmount = `₹${doc.totalAmount.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

  const linesCount = (doc.linesCount && doc.linesCount > 0)
    ? doc.linesCount
    : (doc.original?.lines?.length || doc.original?.items_count || 1);

  return (
    <div
      onClick={() => onClick(doc)}
      role="button"
      tabIndex={0}
      style={cardContainerStyle}
      className="purchase-whatsapp-card active:scale-[0.99]"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          onClick(doc);
        }
      }}
    >
      {/* 1. Left: 3D Emblem Avatar */}
      <div style={avatarStyle}>
        {isPO ? <PurchaseOrder3DIcon size={28} /> : <Invoices3DIcon size={28} />}
      </div>

      {/* 2. Middle: Document Details & Metadata */}
      <div style={metaContainerStyle}>
        <div style={titleRowStyle}>
          <span style={docNumberStyle}>{doc.docNumber}</span>
          <span
            style={{
              fontSize: '10px',
              fontWeight: 700,
              padding: '2px 8px',
              borderRadius: '12px',
              backgroundColor: badgeStyle.bg,
              color: badgeStyle.text,
              border: `1px solid ${badgeStyle.border}`,
              letterSpacing: '0.02em',
              flexShrink: 0,
              whiteSpace: 'nowrap',
            }}
          >
            {doc.status}
          </span>
        </div>

        <div style={supplierRowStyle} title={doc.supplierName}>
          <Building2 size={12} style={{ flexShrink: 0, color: '#8696a0' }} />
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{doc.supplierName}</span>
        </div>

        <div style={sublineRowStyle}>
          {doc.docType === 'INVOICE' && doc.vendorInvoiceNumber ? (
            <>
              <span style={{ fontWeight: 600, color: 'var(--wa-teal-green, #008069)' }}>
                Bill: {doc.vendorInvoiceNumber}
              </span>
              <span>•</span>
            </>
          ) : null}
          <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
            <Package size={11} style={{ color: '#8696a0' }} />
            <span>{linesCount} {linesCount === 1 ? 'item' : 'items'}</span>
          </span>
          <span>•</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
            <Clock size={11} style={{ color: '#8696a0' }} />
            <span>{formattedDate}</span>
          </span>
        </div>
      </div>

      {/* 3. Right: Total Amount and Action Indicator */}
      <div style={rightColStyle}>
        <span style={amountStyle}>{formattedAmount}</span>
        <ChevronRight size={15} style={{ color: '#cbd5e1' }} />
      </div>
    </div>
  );
};
