import React from 'react';
import { Plus } from 'lucide-react';
import { CustomerTicketActionBarViewProps, TICKET_OPERATIONAL_ACTIONS } from './CustomerTicketActionBar.types';

export const CustomerTicketActionBarDesktop: React.FC<CustomerTicketActionBarViewProps> = ({
  onTriggerAction,
  disabled = false,
  subscriptionOnly = false,
  className = '',
  style = {},
}) => {
  const visibleActions = subscriptionOnly
    ? TICKET_OPERATIONAL_ACTIONS.filter((act) => act.id === 'SUBSCRIPTION')
    : TICKET_OPERATIONAL_ACTIONS;
  return (
    <div
      className={`customer-ticket-action-bar desktop ${className}`}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '8px 16px',
        overflowX: 'auto',
        whiteSpace: 'nowrap',
        scrollbarWidth: 'none',
        backgroundColor: '#ffffff',
        borderTop: '1px solid #e2e8f0',
        flexShrink: 0,
        ...style,
      }}
    >
      <span
        style={{
          fontSize: '11px',
          fontWeight: 700,
          color: '#64748b',
          textTransform: 'uppercase',
          letterSpacing: '0.04em',
          marginRight: '2px',
        }}
      >
        Operations:
      </span>
      {visibleActions.map((act) => (
        <button
          key={act.id}
          type="button"
          data-testid={`action-pill-${act.id}`}
          disabled={disabled}
          onClick={() => onTriggerAction(act.id)}
          title={`Raise a new ${act.label}`}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '5px',
            backgroundColor: act.bg,
            color: act.text,
            border: `1px solid ${act.border}`,
            borderRadius: '8px',
            padding: '6px 13px',
            fontSize: '12px',
            fontWeight: 700,
            cursor: disabled ? 'not-allowed' : 'pointer',
            opacity: disabled ? 0.6 : 1,
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
            transition: 'all 0.15s ease',
            userSelect: 'none',
            whiteSpace: 'nowrap',
          }}
          onMouseDown={(e) => {
            if (!disabled) e.currentTarget.style.transform = 'scale(0.97)';
          }}
          onMouseUp={(e) => {
            e.currentTarget.style.transform = 'none';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'none';
          }}
        >
          <Plus size={13} strokeWidth={2.6} />
          <span>{act.icon}</span>
          <span>{act.label}</span>
        </button>
      ))}
    </div>
  );
};
