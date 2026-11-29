import React, { useState } from 'react';
import { Send, CheckCheck, CheckCircle2, Clock, ArrowLeft, Info } from 'lucide-react';
import { ImageLightboxModal } from '@geeksman/core-ui';
import { TicketChatRoomViewProps } from './TicketChatRoom.types';
import { TicketDetailsDrawer } from './TicketDetailsDrawer';
import { CustomerTicketCategory } from '../../../types/customerSupport';
import { TicketCategoryIcon } from '../../../components/icons/TicketCategory3DIcon';

export const TicketChatRoomDesktop: React.FC<TicketChatRoomViewProps> = ({
  ticket,
  messages,
  inputText,
  setInputText,
  isSending,
  messagesEndRef,
  handleSend,
  onResolveTicket,
  onCreateFollowUp,
  onBack,
}) => {
  const [zoomUrl, setZoomUrl] = useState<string | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState<boolean>(false);

  const isResolved = ticket.status === 'RESOLVED' || ticket.status === 'CLOSED';

  const getCategoryMeta = (cat: CustomerTicketCategory): { label: string; icon: React.ReactNode } => {
    switch (cat) {
      case 'ORDER_ISSUE':
        return { label: 'Order Issue', icon: <TicketCategoryIcon category="ORDER_ISSUE" size={18} /> };
      case 'SUBSCRIPTION':
        return { label: 'Subscription', icon: <TicketCategoryIcon category="SUBSCRIPTION" size={18} /> };
      case 'BILLING_PAYMENT':
        return { label: 'Billing / Invoice', icon: <TicketCategoryIcon category="BILLING_PAYMENT" size={18} /> };
      case 'PRODUCT_ENQUIRY':
        return { label: 'Product Enquiry', icon: <TicketCategoryIcon category="PRODUCT_ENQUIRY" size={18} /> };
      default:
        return { label: 'Technical Support', icon: <TicketCategoryIcon category="OTHER" size={18} /> };
    }
  };

  const catMeta = getCategoryMeta(ticket.category);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        width: '100%',
        backgroundColor: '#efeae2',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* 1. Header Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '10px 18px',
          backgroundColor: '#008069',
          color: '#ffffff',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          zIndex: 10,
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              style={{
                background: 'none',
                border: 'none',
                color: '#ffffff',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                padding: '4px',
              }}
            >
              <ArrowLeft size={18} />
            </button>
          )}

          {/* Clickable Header Info Block (User feedback: clicking description displays all ticket info) */}
          <div
            onClick={() => setIsDetailsOpen(true)}
            title="Click to view all ticket information"
            style={{
              minWidth: 0,
              cursor: 'pointer',
              padding: '2px 6px',
              borderRadius: '8px',
              transition: 'background-color 0.15s ease',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '15px', fontWeight: 700, whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                {catMeta.icon}
                <span>{ticket.subject || 'Support Ticket'}</span>
              </span>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  padding: '2px 8px',
                  borderRadius: '10px',
                  backgroundColor: isResolved ? '#dcfce7' : '#fef3c7',
                  color: isResolved ? '#15803d' : '#b45309',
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
                    borderRadius: '6px',
                    backgroundColor: '#fee2e2',
                    color: '#dc2626',
                  }}
                >
                  ⚡ Urgent
                </span>
              )}
            </div>
            <div
              style={{
                fontSize: '12px',
                color: '#bbf7d0',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                maxWidth: '480px',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              <span>{catMeta.label}</span>
              {ticket.reference_name && <span>· Ref: {ticket.reference_name}</span>}
              <span style={{ opacity: 0.85 }}>· Click to view all information ℹ️</span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            type="button"
            onClick={() => setIsDetailsOpen(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
              padding: '6px 12px',
              borderRadius: '18px',
              backgroundColor: 'rgba(255, 255, 255, 0.2)',
              color: '#ffffff',
              border: 'none',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'background-color 0.15s ease',
            }}
          >
            <Info size={15} />
            <span>Details</span>
          </button>

          {!isResolved && (
            <button
              type="button"
              onClick={() => onResolveTicket(ticket.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 12px',
                borderRadius: '18px',
                backgroundColor: '#ffffff',
                color: '#008069',
                border: 'none',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
              }}
            >
              <CheckCircle2 size={15} />
              <span>Mark Resolved</span>
            </button>
          )}
        </div>
      </div>

      {/* 2. Message History Stream */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
        }}
      >
        {/* Ticket Initiation Activity Banner (Clickable) */}
        <div
          onClick={() => setIsDetailsOpen(true)}
          style={{
            alignSelf: 'center',
            backgroundColor: '#ffffff',
            borderRadius: '10px',
            padding: '10px 16px',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.08)',
            maxWidth: '520px',
            textAlign: 'center',
            border: '1px solid #bbf7d0',
            cursor: 'pointer',
          }}
        >
          <div style={{ fontSize: '11px', fontWeight: 700, color: '#008069', textTransform: 'uppercase', marginBottom: '2px' }}>
            {catMeta.icon} Ticket Opened: {ticket.subject}
          </div>
          <div style={{ fontSize: '12px', color: '#475569', lineHeight: 1.4 }}>
            {ticket.description}
          </div>
          <div style={{ fontSize: '10.5px', color: '#008069', fontWeight: 600, marginTop: '4px' }}>
            ℹ️ Click anywhere on this card to view all ticket information
          </div>
        </div>

        {messages.map((msg) => {
          const isCustomer = msg.sender_type === 'customer';
          return (
            <div
              key={msg.id}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: isCustomer ? 'flex-end' : 'flex-start',
                width: '100%',
              }}
            >
              <div
                style={{
                  maxWidth: '70%',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  backgroundColor: isCustomer ? '#d9fdd3' : '#ffffff',
                  color: '#111b21',
                  boxShadow: '0 1px 1px rgba(0, 0, 0, 0.08)',
                  position: 'relative',
                  fontSize: '13.5px',
                  lineHeight: '1.45',
                }}
              >
                {!isCustomer && (
                  <div style={{ fontSize: '11px', fontWeight: 700, color: '#008069', marginBottom: '3px' }}>
                    {msg.sender_name || 'Support Coordinator'}
                  </div>
                )}

                <div style={{ wordBreak: 'break-word', whiteSpace: 'pre-wrap' }}>
                  {msg.body}
                </div>

                {msg.images && msg.images.length > 0 && (
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '6px' }}>
                    {msg.images.map((imgUrl, i) => (
                      <img
                        key={i}
                        src={imgUrl}
                        alt="Message attachment"
                        onClick={() => setZoomUrl(imgUrl)}
                        style={{
                          width: '80px',
                          height: '80px',
                          borderRadius: '8px',
                          objectFit: 'cover',
                          border: '1px solid #cbd5e1',
                          cursor: 'pointer',
                        }}
                      />
                    ))}
                  </div>
                )}

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'flex-end',
                    gap: '4px',
                    fontSize: '10.5px',
                    color: '#667781',
                    marginTop: '4px',
                  }}
                >
                  <span>
                    {msg.created_at
                      ? new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                      : ''}
                  </span>
                  {isCustomer && <CheckCheck size={14} color="#53bdeb" />}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* 3. Read-Only Follow-Up Banner (Resolved/Closed) or Active Input Form */}
      {isResolved ? (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            padding: '12px 20px',
            backgroundColor: '#f8fafc',
            borderTop: '1px solid #e2e8f0',
            flexShrink: 0,
          }}
        >
          <span style={{ fontSize: '13px', color: '#475569', fontWeight: 500 }}>
            This ticket is {ticket.status.toLowerCase()}. Past messages remain available above.
          </span>
          {onCreateFollowUp && (
            <button
              type="button"
              onClick={() => onCreateFollowUp(ticket)}
              style={{
                padding: '7px 14px',
                borderRadius: '18px',
                border: 'none',
                backgroundColor: '#008069',
                color: '#ffffff',
                fontSize: '12.5px',
                fontWeight: 700,
                cursor: 'pointer',
                flexShrink: 0,
              }}
            >
              Create Follow-up Ticket
            </button>
          )}
        </div>
      ) : (
        <form
          onSubmit={handleSend}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '12px 20px',
            backgroundColor: '#f0f2f5',
            borderTop: '1px solid #e2e8f0',
            flexShrink: 0,
          }}
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type a reply..."
            disabled={isSending}
            style={{
              flex: 1,
              padding: '11px 16px',
              borderRadius: '24px',
              border: '1px solid #cbd5e1',
              fontSize: '13.5px',
              backgroundColor: '#ffffff',
              color: '#111b21',
              outline: 'none',
            }}
          />

          <button
            type="submit"
            disabled={!inputText.trim() || isSending}
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '50%',
              border: 'none',
              backgroundColor: inputText.trim() && !isSending ? '#008069' : '#cbd5e1',
              color: '#ffffff',
              cursor: inputText.trim() && !isSending ? 'pointer' : 'not-allowed',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              transition: 'background-color 0.15s ease',
            }}
          >
            <Send size={18} />
          </button>
        </form>
      )}

      {/* Full Ticket Information Drawer */}
      <TicketDetailsDrawer
        isOpen={isDetailsOpen}
        onClose={() => setIsDetailsOpen(false)}
        ticket={ticket}
        onResolveTicket={onResolveTicket}
      />

      {zoomUrl && (
        <ImageLightboxModal
          isOpen={Boolean(zoomUrl)}
          src={zoomUrl}
          onClose={() => setZoomUrl(null)}
        />
      )}
    </div>
  );
};
