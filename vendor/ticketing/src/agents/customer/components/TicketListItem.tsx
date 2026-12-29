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
  const subtitleText = ticket.reference_name || ticket.last_message?.body || ticket.category || 'Support ticket';

  return (
    <div
      onClick={onSelect}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        padding: '9px 12px',
        backgroundColor: isSelected ? '#f0fdf4' : '#ffffff',
        borderBottom: '1px solid #f1f5f9',
        borderLeft: isSelected ? '3px solid #008069' : '3px solid transparent',
        cursor: 'pointer',
        transition: 'background-color 0.15s ease',
      }}
    >
      <div
        style={{
          width: 36,
          height: 36,
          borderRadius: 9,
          background: 'linear-gradient(135deg, #e7f7ed 0%, #c6f6d5 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#008069',
          flexShrink: 0,
        }}
      >
        <TicketCategoryIcon category={ticket.category} size={20} />
      </div>

      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '2px' }}>
        {/* Row 1: Single-line subject + timestamp */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', minWidth: 0 }}>
          <span
            style={{
              fontSize: '13.5px',
              fontWeight: 600,
              color: '#111b21',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              minWidth: 0,
              flex: 1,
            }}
            title={ticket.subject || 'Support Ticket'}
          >
            {ticket.subject || 'Support Ticket'}
          </span>
          <span style={{ fontSize: '11px', color: '#667781', whiteSpace: 'nowrap', flexShrink: 0 }}>
            {formatRelativeTime(ticket.created_at)}
          </span>
        </div>

        {/* Row 2: Single-line subtitle + compact badges */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px', minWidth: 0 }}>
          <span
            style={{
              fontSize: '12px',
              color: ticket.reference_name ? '#008069' : '#64748b',
              fontWeight: ticket.reference_name ? 500 : 400,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              minWidth: 0,
              flex: 1,
            }}
            title={subtitleText}
          >
            {subtitleText}
          </span>

          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
            {ticket.priority === 'URGENT' && (
              <span
                style={{
                  fontSize: '9.5px',
                  fontWeight: 700,
                  padding: '1px 5px',
                  borderRadius: '8px',
                  backgroundColor: '#fde8e8',
                  color: '#9b1c1c',
                  border: '1px solid #f8b4b4',
                  whiteSpace: 'nowrap',
                }}
              >
                ⚡ Urgent
              </span>
            )}
            {ticket.visit_required && (
              <span
                data-testid="ticket-list-visit-badge"
                style={{
                  fontSize: '9.5px',
                  fontWeight: 700,
                  padding: '1px 5px',
                  borderRadius: '8px',
                  backgroundColor: '#e0f2fe',
                  color: '#0369a1',
                  border: '1px solid #7dd3fc',
                  whiteSpace: 'nowrap',
                }}
              >
                🏠 Visit
              </span>
            )}
            <span
              style={{
                fontSize: '9.5px',
                fontWeight: 600,
                padding: '1px 6px',
                borderRadius: '10px',
                backgroundColor: badge.bg,
                color: badge.text,
                border: `1px solid ${badge.border}`,
                whiteSpace: 'nowrap',
              }}
            >
              {ticket.status}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
