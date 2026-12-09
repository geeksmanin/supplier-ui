import React from 'react';
import { CustomerTicketSummary, CustomerTicketStatus } from '../../../types/customerSupport';
import { TicketCategoryIcon } from '../../../components/icons/TicketCategory3DIcon';

interface TicketListItemProps {
  ticket: CustomerTicketSummary;
  isSelected: boolean;
  onSelect: () => void;
}

const getBadgeStyle = (status: CustomerTicketStatus) => {
  switch (status) {
    case 'OPEN':
    case 'IN_PROGRESS':
      return { bg: '#fff8e1', text: '#b76e00', border: '#ffe082' };
    case 'RESOLVED':
      return { bg: '#e7f7ed', text: '#1b5e20', border: '#b7ebc6' };
    default:
      return { bg: '#f1f5f9', text: '#64748b', border: '#e2e8f0' };
  }
};

const formatRelativeTime = (isoDate: string) => {
  try {
    const diffMins = Math.floor((Date.now() - new Date(isoDate).getTime()) / 60000);
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays}d ago`;
    return new Date(isoDate).toLocaleDateString([], { month: 'short', day: 'numeric' });
  } catch {
    return '';
  }
};

export const TicketListItem: React.FC<TicketListItemProps> = ({ ticket, isSelected, onSelect }) => {
  const badge = getBadgeStyle(ticket.status);
  return (
    <div
      onClick={onSelect}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '12px 14px',
        backgroundColor: '#ffffff',
        borderRadius: '12px',
        border: isSelected ? '1.5px solid #008069' : '1px solid #e9edef',
        cursor: 'pointer',
        boxShadow: isSelected ? '0 2px 6px rgba(0, 128, 105, 0.12)' : '0 1px 3px rgba(0, 0, 0, 0.04)',
        transition: 'transform 0.15s ease, box-shadow 0.15s ease',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0, flex: 1 }}>
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 10,
            background: 'linear-gradient(135deg, #e7f7ed 0%, #c6f6d5 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#008069',
            flexShrink: 0,
          }}
        >
          <TicketCategoryIcon category={ticket.category} size={24} />
        </div>

        <div style={{ flex: 1, minWidth: 0, marginRight: '8px' }}>
          <div
            style={{
              fontSize: '14px',
              fontWeight: 700,
              color: '#111b21',
              lineHeight: 1.35,
              wordBreak: 'break-word',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
            title={ticket.subject || 'Support Ticket'}
          >
            {ticket.subject || 'Support Ticket'}
          </div>
          <div style={{ fontSize: '12px', color: '#667781', marginTop: '3px', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span>#{ticket.ticket_number || ticket.id.slice(0, 8).toUpperCase()}</span>
            <span>•</span>
            <span>{formatRelativeTime(ticket.created_at)}</span>
            {ticket.reference_name && (
              <>
                <span>•</span>
                <span style={{ color: '#008069', fontWeight: 600 }}>{ticket.reference_name}</span>
              </>
            )}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px', flexShrink: 0 }}>
        <span
          style={{
            fontSize: '11px',
            fontWeight: 600,
            padding: '2px 8px',
            borderRadius: '12px',
            backgroundColor: badge.bg,
            color: badge.text,
            border: `1px solid ${badge.border}`,
          }}
        >
          {ticket.status}
        </span>
        {ticket.priority === 'URGENT' && (
          <span
            style={{
              fontSize: '10px',
              fontWeight: 700,
              padding: '1px 6px',
              borderRadius: '8px',
              backgroundColor: '#fde8e8',
              color: '#9b1c1c',
              border: '1px solid #f8b4b4',
            }}
          >
            ⚡ Urgent
          </span>
        )}
        {ticket.visit_required && (
          <span
            data-testid="ticket-list-visit-badge"
            style={{
              fontSize: '10px',
              fontWeight: 700,
              padding: '1px 6px',
              borderRadius: '8px',
              backgroundColor: '#e0f2fe',
              color: '#0369a1',
              border: '1px solid #7dd3fc',
            }}
          >
            🏠 Visit Required
          </span>
        )}
      </div>
    </div>
  );
};
