import React, { useState } from 'react';
import { Send, CheckCheck, CheckCircle2, Clock, ArrowLeft, Info } from 'lucide-react';
import { ImageLightboxModal } from '@geeksman/core-ui';
import { TicketChatRoomViewProps } from './TicketChatRoom.types';
import { CachedTicketAttachmentImage } from './CachedTicketAttachmentImage';
import { TicketDetailsDrawer } from './TicketDetailsDrawer';
import { CustomerTicketCategory } from '../../../types/customerSupport';
import { TicketCategoryIcon } from '../../../components/icons/TicketCategory3DIcon';

export const TicketChatRoomMobile: React.FC<TicketChatRoomViewProps> = ({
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
        return { label: 'Order Issue', icon: <TicketCategoryIcon category="ORDER_ISSUE" size={16} /> };
      case 'SUBSCRIPTION':
        return { label: 'Subscription', icon: <TicketCategoryIcon category="SUBSCRIPTION" size={16} /> };
      case 'BILLING_PAYMENT':
        return { label: 'Billing / Invoice', icon: <TicketCategoryIcon category="BILLING_PAYMENT" size={16} /> };
      case 'PRODUCT_ENQUIRY':
        return { label: 'Product Enquiry', icon: <TicketCategoryIcon category="PRODUCT_ENQUIRY" size={16} /> };
      default:
        return { label: 'Technical Help', icon: <TicketCategoryIcon category="OTHER" size={16} /> };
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
      {/* 1. Mobile Header Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '8px 12px',
          backgroundColor: '#008069',
          color: '#ffffff',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          zIndex: 10,
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, flex: 1 }}>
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

          {/* Clickable Header Info Block */}
          <div
            onClick={() => setIsDetailsOpen(true)}
            style={{ minWidth: 0, flex: 1, cursor: 'pointer' }}
            title="Tap to view all ticket information"
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontSize: '13.5px', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                {catMeta.icon}
                <span>{ticket.subject || 'Support Ticket'}</span>
              </span>
              <span
                style={{
                  fontSize: '9.5px',
                  fontWeight: 700,
                  padding: '1px 6px',
                  borderRadius: '8px',
                  backgroundColor: isResolved ? '#dcfce7' : '#fef3c7',
                  color: isResolved ? '#15803d' : '#b45309',
                  flexShrink: 0,
                }}
              >
                {ticket.status}
              </span>
            </div>
            <div
              style={{
                fontSize: '10.5px',
                color: '#bbf7d0',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              <span>{catMeta.label}</span>
              {ticket.reference_name && <span> · {ticket.reference_name}</span>}
              <span style={{ opacity: 0.85 }}> · Tap for info ℹ️</span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
          <button
            type="button"
            onClick={() => setIsDetailsOpen(true)}
            style={{
              background: 'none',
              border: 'none',
              color: '#ffffff',
              cursor: 'pointer',
              padding: '4px',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <Info size={17} />
          </button>

          {!isResolved && (
            <button
              type="button"
              onClick={() => onResolveTicket(ticket.id)}
              style={{
                padding: '4px 8px',
                borderRadius: '16px',
                backgroundColor: '#ffffff',
                color: '#008069',
                border: 'none',
                fontSize: '11px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Resolve
            </button>
          )}
        </div>
      </div>

      {/* 2. Message History Stream */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '12px',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
        }}
      >
        {/* Ticket Initiation Activity Banner (Clickable) */}
        <div
          onClick={() => setIsDetailsOpen(true)}
          style={{
            alignSelf: 'center',
            backgroundColor: '#ffffff',
            borderRadius: '8px',
            padding: '8px 12px',
            boxShadow: '0 1px 2px rgba(0, 0, 0, 0.08)',
            maxWidth: '95%',
            textAlign: 'center',
            border: '1px solid #bbf7d0',
            cursor: 'pointer',
          }}
        >
          <div style={{ fontSize: '10.5px', fontWeight: 700, color: '#008069', textTransform: 'uppercase', marginBottom: '2px' }}>
            {catMeta.icon} Ticket Opened: {ticket.subject}
          </div>
          <div style={{ fontSize: '11.5px', color: '#475569', lineHeight: 1.35 }}>
            {ticket.description}
          </div>
          <div style={{ fontSize: '10px', color: '#008069', fontWeight: 600, marginTop: '3px' }}>
            ℹ️ Tap here to view all ticket information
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
                  maxWidth: '85%',
                  padding: '8px 12px',
                  borderRadius: '10px',
                  backgroundColor: isCustomer ? '#d9fdd3' : '#ffffff',
                  color: '#111b21',
                  boxShadow: '0 1px 1px rgba(0, 0, 0, 0.08)',
                  position: 'relative',
                  fontSize: '13px',
                  lineHeight: '1.4',
                }}
              >
                {!isCustomer && (
                  <div style={{ fontSize: '10.5px', fontWeight: 700, color: '#008069', marginBottom: '2px' }}>
                    {msg.sender_name || 'Support'}
                  </div>
                )}

                <div style={{ wordBreak: 'break-word', whiteSpace: 'pre-wrap' }}>
                  {msg.body}
                </div>

                {msg.images && msg.images.length > 0 && (
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '4px' }}>
                    {msg.images.map((rawImg: any, i: number) => {
                      const imgUrl = typeof rawImg === 'string' ? rawImg : (rawImg?.url || rawImg?.file_url || rawImg?.src || rawImg?.path || '');
                      if (!imgUrl) return null;
                      return (
                        <CachedTicketAttachmentImage
                          key={imgUrl || i}
                          src={imgUrl}
                          alt="Attachment"
                          onZoom={(resolved) => setZoomUrl(resolved)}
                          style={{
                            width: '64px',
                            height: '64px',
                            borderRadius: '6px',
                            objectFit: 'cover',
                            border: '1px solid #cbd5e1',
                          }}
                        />
                      );
                    })}
                  </div>
                )}

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'flex-end',
                    gap: '3px',
                    fontSize: '10px',
                    color: '#667781',
                    marginTop: '3px',
                  }}
                >
                  <span>
                    {msg.created_at
                      ? new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                      : ''}
                  </span>
                  {isCustomer && <CheckCheck size={13} color="#53bdeb" />}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* 3. Read-Only Follow-Up Footer or Input Message Form */}
      {isResolved ? (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
            padding: '10px 12px',
            backgroundColor: '#f8fafc',
            borderTop: '1px solid #e2e8f0',
            flexShrink: 0,
          }}
        >
          <span style={{ fontSize: '12px', color: '#475569' }}>
            Ticket {ticket.status.toLowerCase()}
          </span>
          {onCreateFollowUp && (
            <button
              type="button"
              onClick={() => onCreateFollowUp(ticket)}
              style={{
                padding: '6px 12px',
                borderRadius: '16px',
                border: 'none',
                backgroundColor: '#008069',
                color: '#ffffff',
                fontSize: '11.5px',
                fontWeight: 700,
                cursor: 'pointer',
                flexShrink: 0,
              }}
            >
              Create Follow-up
            </button>
          )}
        </div>
      ) : (
        <form
          onSubmit={handleSend}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '8px 12px 10px 12px',
            backgroundColor: '#f0f2f5',
            borderTop: '1px solid #e2e8f0',
            flexShrink: 0,
          }}
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type reply..."
            disabled={isSending}
            style={{
              flex: 1,
              padding: '9px 14px',
              borderRadius: '20px',
              border: '1px solid #cbd5e1',
              fontSize: '13px',
              backgroundColor: '#ffffff',
              color: '#111b21',
              outline: 'none',
            }}
          />

          <button
            type="submit"
            disabled={!inputText.trim() || isSending}
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              border: 'none',
              backgroundColor: inputText.trim() && !isSending ? '#008069' : '#cbd5e1',
              color: '#ffffff',
              cursor: inputText.trim() && !isSending ? 'pointer' : 'not-allowed',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Send size={16} />
          </button>
        </form>
      )}

      {/* Full Ticket Information Drawer for Mobile */}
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
