import React from 'react';
import { Building2 } from 'lucide-react';
import { TicketThreadItem } from '../hooks/useTicketThreads';
import { StaffGirlHeadsetIcon } from './StaffGirlHeadsetIcon';
import './TaskAgent.css';

interface StaffTicketCardProps {
  thread: TicketThreadItem;
  isSelected: boolean;
  onSelect: (thread: TicketThreadItem) => void;
}

const getStatusStateConfig = (status: string): { label: string; state: string } => {
  switch (status) {
    case 'open':
      return { label: 'Open', state: 'amber' };
    case 'in_progress':
      return { label: 'In Progress', state: 'blue' };
    case 'transferred':
      return { label: 'Transferred', state: 'slate' };
    case 'resolved':
    case 'closed':
      return { label: 'Resolved', state: 'emerald' };
    default:
      return { label: status || 'Open', state: 'slate' };
  }
};

const getPriorityBadge = (priority: string) => {
  if (priority === 'urgent') {
    return { label: '🔥 Urgent', color: 'var(--color-danger-dark, #991B1B)', bg: 'var(--color-danger-soft, #FEE2E2)', border: 'var(--color-danger-border, #FECACA)' };
  }
  if (priority === 'high') {
    return { label: '⚡ High', color: 'var(--color-warning-dark, #C2410C)', bg: 'var(--color-warning-soft, #FFEDD5)', border: 'var(--color-warning-border, #FED7AA)' };
  }
  return null;
};

const formatTicketDateTime = (iso?: string): string => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString(undefined, {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const StaffTicketCard: React.FC<StaffTicketCardProps> = ({
  thread,
  isSelected,
  onSelect,
}) => {
  const statusCfg = getStatusStateConfig(thread.status);
  const priorityBadge = getPriorityBadge(thread.priority);
  const hasRealTicketNumber = Boolean(
    thread.ticket_number &&
      thread.ticket_number !== 'Support' &&
      thread.ticket_number.toLowerCase() !== 'ticket'
  );
  const snippet =
    thread.last_message_snippet ||
    thread.description ||
    'Customer support inquiry in progress...';
  const dateTimeLabel = formatTicketDateTime(thread.last_message_at || thread.updated_at || thread.created_at);

  return (
    <button
      type="button"
      onClick={() => onSelect(thread)}
      className={`task-agent-row state-${statusCfg.state} ${isSelected ? 'selected' : ''}`}
    >
      {/* 1. Title & Status/Priority Badges */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 8,
          width: '100%',
        }}
      >
        <span
          style={{
            fontSize: 13.5,
            fontWeight: 700,
            color: 'var(--text-primary, #0F172A)',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            minWidth: 0,
            flex: 1,
          }}
        >
          {thread.title || (hasRealTicketNumber ? `Support #${thread.ticket_number}` : 'Support Request')}
        </span>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
          {Number(thread.unread_count || 0) > 0 && (
            <span
              style={{
                minWidth: 18,
                height: 18,
                padding: '0 5px',
                borderRadius: 999,
                backgroundColor: 'var(--color-primary, #008069)',
                color: 'var(--text-on-primary, #FFFFFF)',
                fontSize: 10.5,
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {thread.unread_count}
            </span>
          )}
          {priorityBadge && (
            <span
              style={{
                fontSize: 10,
                fontWeight: 700,
                padding: '1px 6px',
                borderRadius: 999,
                backgroundColor: priorityBadge.bg,
                color: priorityBadge.color,
                border: `1px solid ${priorityBadge.border}`,
                whiteSpace: 'nowrap',
              }}
            >
              {priorityBadge.label}
            </span>
          )}
          <span className={`task-badge state-${statusCfg.state}`}>{statusCfg.label}</span>
        </div>
      </div>

      {/* 2. Ticket Information Pills (Customer, Organisation, Parent Org, Staff, Visit) */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 4,
          width: '100%',
          flexWrap: 'wrap',
          overflow: 'hidden',
        }}
      >
        {(hasRealTicketNumber || thread.caller_name) && (
          <span
            style={{
              fontSize: 9.5,
              fontWeight: 600,
              padding: '1px 6px',
              borderRadius: 999,
              backgroundColor: 'var(--bg-muted, #F1F5F9)',
              border: '1px solid var(--border-default, #CBD5E1)',
              color: 'var(--text-primary, #334155)',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              maxWidth: '100%',
            }}
          >
            {hasRealTicketNumber && (
              <strong style={{ color: 'var(--color-info-dark, #2563EB)' }}>
                #{thread.ticket_number}
              </strong>
            )}
            {hasRealTicketNumber && thread.caller_name ? ' · ' : ''}
            {thread.caller_name || ''}
          </span>
        )}

        {thread.organisation_name && (
          <span
            data-testid="ticket-org-name"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 3,
              fontSize: 9.5,
              fontWeight: 600,
              padding: '1px 6px',
              borderRadius: 999,
              backgroundColor: 'var(--color-success-soft, #F0FDF4)',
              border: '1px solid var(--color-success-border, #BBF7D0)',
              color: 'var(--color-success-dark, #166534)',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              maxWidth: '100%',
            }}
          >
            <Building2 size={10} style={{ flexShrink: 0 }} />
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {thread.organisation_name}
            </span>
          </span>
        )}

        {thread.parent_organisation_name &&
          thread.parent_organisation_name !== 'Primary' &&
          thread.parent_organisation_name !== thread.organisation_name && (
            <span
              data-testid="ticket-parent-org-name"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 3,
                fontSize: 9.5,
                fontWeight: 600,
                padding: '1px 6px',
                borderRadius: 999,
                backgroundColor: 'var(--bg-muted, #F8FAFC)',
                border: '1px solid var(--border-default, #CBD5E1)',
                color: 'var(--text-secondary, #475569)',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                maxWidth: '100%',
              }}
            >
              🏛️ {thread.parent_organisation_name}
            </span>
          )}

        <span
          data-testid="ticket-staff-name"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            fontSize: 9.5,
            fontWeight: 600,
            padding: '1px 6px',
            borderRadius: 999,
            backgroundColor: 'var(--color-info-soft, #EFF6FF)',
            border: '1px solid var(--color-info-border, #BFDBFE)',
            color: 'var(--color-info-dark, #1D4ED8)',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            maxWidth: '100%',
          }}
        >
          <StaffGirlHeadsetIcon size={12} />
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {thread.assigned_staff_name || 'Unassigned'}
          </span>
        </span>

        {thread.visit_required && (
          <span
            data-testid="staff-inbox-visit-badge"
            style={{
              padding: '1px 6px',
              borderRadius: 999,
              fontSize: 9.5,
              fontWeight: 700,
              backgroundColor: 'var(--color-info-soft, #E0F2FE)',
              color: 'var(--color-info-dark, #0369A1)',
              border: '1px solid var(--color-info-border, #7DD3FC)',
              whiteSpace: 'nowrap',
            }}
          >
            🏠 Visit Required
          </span>
        )}
      </div>

      {/* 3. Last Chat Snippet & Date/Time */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 8,
          width: '100%',
        }}
      >
        <span
          style={{
            fontSize: 12,
            color: 'var(--text-secondary, #475569)',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            minWidth: 0,
            flex: 1,
          }}
        >
          {snippet}
        </span>
        {dateTimeLabel && (
          <span
            data-testid="ticket-datetime"
            style={{
              fontSize: 10.5,
              color: 'var(--text-muted, #64748B)',
              whiteSpace: 'nowrap',
              flexShrink: 0,
            }}
          >
            {dateTimeLabel}
          </span>
        )}
      </div>
    </button>
  );
};
