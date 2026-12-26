import React from 'react';
import { Plus } from 'lucide-react';
import { CustomerTicketActionBarViewProps, TICKET_OPERATIONAL_ACTIONS } from './CustomerTicketActionBar.types';

export const CustomerTicketActionBarMobile: React.FC<CustomerTicketActionBarViewProps> = ({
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
      className={`customer-ticket-action-bar mobile ${className}`}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        padding: '6px 12px',
        overflowX: 'auto',
        whiteSpace: 'nowrap',
        scrollbarWidth: 'none',
        backgroundColor: '#ffffff',
        borderTop: '1px solid #e2e8f0',
        flexShrink: 0,
        WebkitOverflowScrolling: 'touch',
        ...style,
      }}
    >
      {visibleActions.map((act) => (
        <button
          key={act.id}
          type="button"
          data-testid={`action-pill-${act.id}`}
          disabled={disabled}
          onClick={() => onTriggerAction(act.id)}
          title={`Raise ${act.label}`}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '4px',
            backgroundColor: act.bg,
            color: act.text,
            border: `1px solid ${act.border}`,
            borderRadius: '6px',
            padding: '5px 10px',
            fontSize: '11px',
            fontWeight: 700,
            cursor: disabled ? 'not-allowed' : 'pointer',
            opacity: disabled ? 0.6 : 1,
            boxShadow: '0 1px 2px rgba(0, 0, 0, 0.1)',
            transition: 'transform 0.1s ease',
            userSelect: 'none',
            whiteSpace: 'nowrap',
            flexShrink: 0,
          }}
          onMouseDown={(e) => {
            if (!disabled) e.currentTarget.style.transform = 'scale(0.96)';
          }}
          onMouseUp={(e) => {
            e.currentTarget.style.transform = 'none';
          }}
        >
          <Plus size={12} strokeWidth={2.6} />
          <span>{act.icon}</span>
          <span>{act.label}</span>
        </button>
      ))}
    </div>
  );
};
