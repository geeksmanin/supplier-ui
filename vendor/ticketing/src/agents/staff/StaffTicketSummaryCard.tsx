import React from 'react';
import { Building2, User, Calendar, Layers, Ticket as TicketIcon } from 'lucide-react';
import { StaffTicketItem } from '../hooks/useStaffTicketing';
import { StaffGirlHeadsetIcon } from './StaffGirlHeadsetIcon';

interface StaffTicketSummaryCardProps {
  ticket: StaffTicketItem;
  ticketNumber: string;
  priority: string;
  visitRequired: boolean;
  orgName?: string;
  parentOrgName?: string;
  callerName?: string;
  callerPhone?: string;
  subscriptionName?: string;
  onOpenDetails: () => void;
}

const getStatusStyle = (status: string) => {
  switch (status) {
    case 'open':
      return { label: 'Open', accent: 'var(--color-warning, #F59E0B)', bg: 'var(--color-warning-soft, #FEF3C7)', color: 'var(--color-warning-dark, #B45309)' };
    case 'in_progress':
      return { label: 'In Progress', accent: 'var(--color-info, #3B82F6)', bg: 'var(--color-info-soft, #EFF6FF)', color: 'var(--color-info-dark, #1D4ED8)' };
    case 'transferred':
      return { label: 'Transferred', accent: 'var(--color-border-strong, #8B5CF6)', bg: 'var(--bg-muted, #F3E8FF)', color: 'var(--text-primary, #6D28D9)' };
    case 'resolved':
    case 'closed':
      return { label: 'Resolved', accent: 'var(--color-success, #10B981)', bg: 'var(--color-success-soft, #DCFCE7)', color: 'var(--color-success-dark, #15803D)' };
    default:
      return { label: status || 'Open', accent: 'var(--border-default, #CBD5E1)', bg: 'var(--bg-muted, #F1F5F9)', color: 'var(--text-secondary, #475569)' };
  }
};

const formatCreatedDate = (iso?: string): string => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString(undefined, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const StaffTicketSummaryCard: React.FC<StaffTicketSummaryCardProps> = ({
  ticket,
  ticketNumber,
  priority,
  visitRequired,
  orgName,
  parentOrgName,
  callerName,
  callerPhone,
  subscriptionName,
  onOpenDetails,
}) => {
  const statusStyle = getStatusStyle(ticket.status);
  const createdLabel = formatCreatedDate(ticket.created_at);
  const resolvedOrg = orgName || ticket.organisation_name || '';
  const resolvedParentOrg = parentOrgName || (ticket as any).parent_organisation_name || '';
  const resolvedCaller = callerName || ticket.customer_name || '';
  const resolvedSub = subscriptionName || ticket.subscription_name || '';

  return (
    <div
      data-testid="ticket-realtime-summary-card"
      style={{
        maxWidth: '540px',
        width: '100%',
        margin: '4px auto 8px',
        backgroundColor: 'var(--bg-surface, #FFFFFF)',
        borderRadius: '12px',
        border: '1px solid var(--border-subtle, #E2E8F0)',
        borderLeft: `4px solid ${statusStyle.accent}`,
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.06)',
        padding: '10px 14px',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0, flex: 1 }}>
          <TicketIcon size={15} color="var(--color-info-dark, #2563EB)" style={{ flexShrink: 0 }} />
          <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-info-dark, #2563EB)', whiteSpace: 'nowrap' }}>
            {ticketNumber ? `#${ticketNumber}` : 'Ticket'}
          </span>
          <span
            style={{
              fontSize: '13.5px',
              fontWeight: 700,
              color: 'var(--text-primary, #0F172A)',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {ticket.title || 'Support Ticket'}
          </span>
        </div>

        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', flexShrink: 0, flexWrap: 'wrap' }}>
          <span
            style={{
              fontSize: '10.5px',
              fontWeight: 700,
              padding: '2px 8px',
              borderRadius: '999px',
              backgroundColor: statusStyle.bg,
              color: statusStyle.color,
              whiteSpace: 'nowrap',
            }}
          >
            {statusStyle.label}
          </span>
          <span
            style={{
              fontSize: '10.5px',
              fontWeight: 700,
              padding: '2px 8px',
              borderRadius: '999px',
              backgroundColor: priority === 'urgent' ? 'var(--color-danger-soft, #FEE2E2)' : 'var(--bg-muted, #F1F5F9)',
              color: priority === 'urgent' ? 'var(--color-danger-dark, #991B1B)' : 'var(--text-secondary, #475569)',
              textTransform: 'capitalize',
              whiteSpace: 'nowrap',
            }}
          >
            {priority === 'urgent' ? '🔥 Urgent' : priority || 'Normal'}
          </span>
          {visitRequired && (
            <span
              style={{
                fontSize: '10.5px',
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: '999px',
                backgroundColor: 'var(--color-info-soft, #E0F2FE)',
                color: 'var(--color-info-dark, #0369A1)',
                whiteSpace: 'nowrap',
              }}
            >
              🏠 Visit Required
            </span>
          )}
        </div>
      </div>

      {ticket.description && (
        <div
          style={{
            fontSize: '12.5px',
            color: 'var(--text-secondary, #334155)',
            lineHeight: 1.4,
            backgroundColor: 'var(--bg-canvas, #F8FAFC)',
            borderRadius: '8px',
            padding: '6px 10px',
            border: '1px solid var(--border-subtle, #F1F5F9)',
          }}
        >
          {ticket.description}
        </div>
      )}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
          gap: '6px 12px',
          fontSize: '11.5px',
          color: 'var(--text-secondary, #475569)',
        }}
      >
        {resolvedOrg && (
          <div data-testid="ticket-card-org-name" style={{ display: 'flex', alignItems: 'center', gap: '5px', minWidth: 0 }}>
            <Building2 size={13} color="var(--color-success-dark, #166534)" style={{ flexShrink: 0 }} />
            <span style={{ fontWeight: 600, color: 'var(--text-primary, #0F172A)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {resolvedOrg}
            </span>
          </div>
        )}
        {resolvedParentOrg && resolvedParentOrg !== 'Primary' && resolvedParentOrg !== resolvedOrg && (
          <div data-testid="ticket-card-parent-org-name" style={{ display: 'flex', alignItems: 'center', gap: '5px', minWidth: 0 }}>
            <Building2 size={13} color="var(--text-secondary, #475569)" style={{ flexShrink: 0 }} />
            <span style={{ color: 'var(--text-secondary, #334155)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              Parent: <strong>{resolvedParentOrg}</strong>
            </span>
          </div>
        )}
        {resolvedCaller && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', minWidth: 0 }}>
            <User size={13} style={{ flexShrink: 0 }} />
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {resolvedCaller}{callerPhone ? ` (${callerPhone})` : ''}
            </span>
          </div>
        )}
        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', minWidth: 0 }}>
          <StaffGirlHeadsetIcon size={14} />
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {ticket.assigned_to_name || 'Unassigned'}
            {ticket.team_name ? ` · ${ticket.team_name}` : ''}
          </span>
        </div>
        {(resolvedSub || ticket.category) && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', minWidth: 0 }}>
            <Layers size={13} style={{ flexShrink: 0 }} />
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {resolvedSub || ticket.category}
            </span>
          </div>
        )}
        {createdLabel && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', minWidth: 0 }}>
            <Calendar size={13} style={{ flexShrink: 0 }} />
            <span style={{ whiteSpace: 'nowrap' }}>{createdLabel}</span>
          </div>
        )}
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid var(--border-subtle, #F1F5F9)', paddingTop: '6px' }}>
        <button
          type="button"
          onClick={onOpenDetails}
          style={{
            background: 'none',
            border: 'none',
            padding: 0,
            fontSize: '11.5px',
            fontWeight: 600,
            color: 'var(--color-primary, #008069)',
            cursor: 'pointer',
          }}
        >
          View Full Details →
        </button>
      </div>
    </div>
  );
};
