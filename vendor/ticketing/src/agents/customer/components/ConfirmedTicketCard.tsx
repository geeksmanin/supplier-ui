import React from 'react';
import { Ticket, ArrowRight, Clock, CheckCircle2 } from 'lucide-react';
import { CustomerTicketSummary } from '../../../types/customerSupport';
import { TicketCategoryIcon } from '../../../components/icons/TicketCategory3DIcon';

interface ConfirmedTicketCardProps {
  ticket: CustomerTicketSummary;
  onOpenTicket: (ticketId: string) => void;
}

export const ConfirmedTicketCard: React.FC<ConfirmedTicketCardProps> = ({
  ticket,
  onOpenTicket,
}) => {
  return (
    <div
      style={{
        backgroundColor: '#ffffff',
        borderRadius: '12px',
        padding: '14px 16px',
        border: '1px solid #bbf7d0',
        boxShadow: '0 2px 8px rgba(0, 128, 105, 0.08)',
        marginTop: '8px',
        maxWidth: '480px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <TicketCategoryIcon category={ticket.category} size={22} />
          <span style={{ fontSize: '13.5px', fontWeight: 700, color: '#008069' }}>
            Ticket Registered
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          {ticket.visit_required && (
            <span
              data-testid="confirmed-ticket-visit-badge"
              style={{
                padding: '2px 8px',
                borderRadius: '10px',
                fontSize: '11px',
                fontWeight: 700,
                backgroundColor: '#e0f2fe',
                color: '#0369a1',
                border: '1px solid #7dd3fc',
              }}
            >
              🏠 Visit Required
            </span>
          )}
          <span
            style={{
              padding: '2px 8px',
              borderRadius: '10px',
              fontSize: '11px',
              fontWeight: 700,
              backgroundColor: '#dcfce7',
              color: '#15803d',
              border: '1px solid #86efac',
            }}
          >
            {ticket.status}
          </span>
        </div>
      </div>

      <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#1e293b', marginBottom: '4px' }}>
        {ticket.subject || 'Support Request'}
      </div>

      <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '10px', lineHeight: 1.4 }}>
        {ticket.description.length > 90 ? `${ticket.description.slice(0, 87)}...` : ticket.description}
      </div>

      {ticket.reference_name && (
        <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '10px', backgroundColor: '#f8fafc', padding: '4px 8px', borderRadius: '4px' }}>
          Linked Reference: <strong>{ticket.reference_name}</strong>
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '8px', borderTop: '1px solid #f1f5f9' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: '#94a3b8' }}>
          <Clock size={12} />
          <span>{new Date(ticket.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
        </div>

        <button
          type="button"
          onClick={() => onOpenTicket(ticket.id)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            padding: '6px 12px',
            borderRadius: '16px',
            backgroundColor: '#008069',
            color: '#ffffff',
            border: 'none',
            fontSize: '11.5px',
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: '0 1px 3px rgba(0, 128, 105, 0.25)',
          }}
        >
          <span>Open Ticket Chat</span>
          <ArrowRight size={13} />
        </button>
      </div>
    </div>
  );
};
