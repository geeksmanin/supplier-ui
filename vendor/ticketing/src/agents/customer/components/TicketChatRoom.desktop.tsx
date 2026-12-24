import React, { useState } from 'react';
import {
  Send,
  CheckCheck,
  CheckCircle2,
  Clock,
  Info,
} from 'lucide-react';
import { ImageLightboxModal, VerifiedBlueTick } from '@geeksman/core-ui';
import { TicketChatRoomViewProps } from './TicketChatRoom.types';
import { TicketDetailsDrawer } from './TicketDetailsDrawer';
import { CustomerTicketCategory } from '../../../types/customerSupport';
import { TicketCategoryIcon } from '../../../components/icons/TicketCategory3DIcon';
import { TicketChatHeaderDesktop } from './TicketChatHeader.desktop';
import { CachedTicketAttachmentImage } from './CachedTicketAttachmentImage';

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
  onToggleSidebar,
  isSidebarCollapsed,
  onRefresh,
  hideHeader,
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
      {!hideHeader && (
        <TicketChatHeaderDesktop
          ticket={ticket}
          isResolved={isResolved}
          catMeta={catMeta}
          onBack={onBack}
          onToggleSidebar={onToggleSidebar}
          isSidebarCollapsed={isSidebarCollapsed}
          onRefresh={onRefresh}
          onResolveTicket={onResolveTicket}
          setIsDetailsOpen={setIsDetailsOpen}
        />
      )}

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
                    {msg.images.map((rawImg: any, i: number) => {
                      const imgUrl = typeof rawImg === 'string' ? rawImg : (rawImg?.url || rawImg?.file_url || rawImg?.src || rawImg?.path || '');
                      if (!imgUrl) return null;
                      return (
                        <CachedTicketAttachmentImage
                          key={imgUrl || i}
                          src={imgUrl}
                          alt="Message attachment"
                          onZoom={(resolved) => setZoomUrl(resolved)}
                          style={{
                            width: '80px',
                            height: '80px',
                            borderRadius: '8px',
                            objectFit: 'cover',
                            border: '1px solid #cbd5e1',
                            cursor: 'pointer',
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
