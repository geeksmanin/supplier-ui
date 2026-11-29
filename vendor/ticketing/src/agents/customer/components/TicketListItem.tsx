import React from 'react';
import { CustomerTicketSummary, CustomerTicketStatus } from '../../../types/customerSupport';
import { TicketCategoryIcon } from '../../../components/icons/TicketCategory3DIcon';

interface TicketListItemProps {
  ticket: CustomerTicketSummary;
  isSelected: boolean;
  onSelect: () => void;
}

export const TicketListItem: React.FC<TicketListItemProps> = ({
  ticket,
  isSelected,
  onSelect,
}) => {
  const getStatusBadge = (status: CustomerTicketStatus) => {
    switch (status) {
      case 'OPEN':
        return { bg: '#fef3c7', text: '#d97706', border: '#fde68a' };
      case 'IN_PROGRESS':
        return { bg: '#dbeafe', text: '#2563eb', border: '#bfdbfe' };
      case 'RESOLVED':
        return { bg: '#dcfce7', text: '#16a34a', border: '#bbf7d0' };
      default:
        return { bg: '#f1f5f9', text: '#64748b', border: '#e2e8f0' };
    }
  };

  const badgeStyle = getStatusBadge(ticket.status);

  const formatRelativeTime = (isoDate: string) => {
    try {
      const date = new Date(isoDate);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffMins = Math.floor(diffMs / 60000);
      if (diffMins < 1) return 'Just now';
      if (diffMins < 60) return `${diffMins}m ago`;
      const diffHours = Math.floor(diffMins / 60);
      if (diffHours < 24) return `${diffHours}h ago`;
      const diffDays = Math.floor(diffHours / 24);
      if (diffDays === 1) return 'Yesterday';
      if (diffDays < 7) return `${diffDays}d ago`;
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    } catch {
      return '';
    }
  };

  return (
    <div
      onClick={onSelect}
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: '12px',
        padding: '12px 14px',
        backgroundColor: isSelected ? '#f8fafc' : '#ffffff',
        borderBottom: '1px solid #f1f5f9',
        borderLeft: isSelected ? '4px solid #008069' : '4px solid transparent',
        cursor: 'pointer',
        transition: 'background-color 0.15s ease',
      }}
    >
      <div
        style={{
          width: '38px',
          height: '38px',
          borderRadius: '10px',
          backgroundColor: '#f8fafc',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          border: '1px solid #e2e8f0',
        }}
      >
        <TicketCategoryIcon category={ticket.category} size={24} />
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '3px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0 }}>
            <span
              style={{
                fontSize: '13px',
                fontWeight: 700,
                color: '#1e293b',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {ticket.subject || 'Support Ticket'}
            </span>
            <span
              style={{
                fontSize: '10px',
                fontWeight: 700,
                padding: '1px 6px',
                borderRadius: '8px',
                backgroundColor: badgeStyle.bg,
                color: badgeStyle.text,
                border: `1px solid ${badgeStyle.border}`,
                flexShrink: 0,
              }}
            >
              {ticket.status}
            </span>
            {ticket.priority === 'URGENT' && (
              <span
                style={{
                  fontSize: '9px',
                  fontWeight: 700,
                  padding: '1px 5px',
                  borderRadius: '6px',
                  backgroundColor: '#fee2e2',
                  color: '#dc2626',
                  border: '1px solid #f87171',
                  flexShrink: 0,
                }}
              >
                ⚡ Urgent
              </span>
            )}
          </div>
          <span style={{ fontSize: '11px', color: '#94a3b8', flexShrink: 0 }}>
            {formatRelativeTime(ticket.created_at)}
          </span>
        </div>

        <div
          style={{
            fontSize: '12px',
            color: '#64748b',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            lineHeight: 1.3,
          }}
        >
          {ticket.reference_name && (
            <span style={{ fontWeight: 600, color: '#008069', marginRight: '6px' }}>
              [{ticket.reference_name}]
            </span>
          )}
          {ticket.last_message?.body || ticket.description || 'Conversation initiated'}
        </div>
      </div>
    </div>
  );
};
