import React from 'react';
import { Send, Plus, ArrowLeft, CheckCheck } from 'lucide-react';
import { VerifiedBlueTick } from '@geeksman/core-ui';
import { ModernTicketIcon } from '../../../components/icons/ModernTicketIcon';
import { CommonChatStreamViewProps } from './CommonChatStream.types';
import { ConfirmedTicketCard } from './ConfirmedTicketCard';
import { TicketOperationCard } from './TicketOperationCard';
import { CustomerTicketActionBar } from './CustomerTicketActionBar';

export const CommonChatStreamMobile: React.FC<CommonChatStreamViewProps> = ({
  messages,
  inputText,
  onInputTextChange,
  onSend,
  sending,
  onPromptChipClick,
  isOpCardOpen,
  opCardPrefill,
  onCloseOpCard,
  onOpenOpCard,
  onSubmitTicket,
  isSubmittingTicket,
  organisations = [],
  portalPolicy,
  orders,
  subscriptions,
  invoices,
  queryTypes,
  loadingOrderLines,
  onFetchOrderLines,
  onSelectTicket,
  onBack,
}) => {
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
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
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
          <ModernTicketIcon size={32} style={{ flexShrink: 0 }} />
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ fontSize: '14px', fontWeight: 700 }}>Support</span>
              <VerifiedBlueTick size={13} />
            </div>
            <div style={{ fontSize: '10.5px', color: '#bbf7d0' }}>
              24/7 Priority Desk
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onOpenOpCard()}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            padding: '5px 10px',
            borderRadius: '16px',
            backgroundColor: '#ffffff',
            color: '#008069',
            border: 'none',
            fontSize: '11px',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          <Plus size={14} />
          <span>New</span>
        </button>
      </div>

      {/* 2. Messages Stream */}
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
        {messages.map((msg: any) => {
          const isUser = msg.sender_type === 'user';
          return (
            <div
              key={msg.id}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: isUser ? 'flex-end' : 'flex-start',
                width: '100%',
              }}
            >
              <div
                style={{
                  maxWidth: '85%',
                  padding: '8px 12px',
                  borderRadius: '10px',
                  backgroundColor: isUser ? '#d9fdd3' : '#ffffff',
                  color: '#111b21',
                  boxShadow: '0 1px 1px rgba(0, 0, 0, 0.08)',
                  position: 'relative',
                  fontSize: '13px',
                  lineHeight: '1.4',
                }}
              >
                {!isUser && (
                  <div
                    style={{
                      fontSize: '10.5px',
                      fontWeight: 700,
                      color: '#008069',
                      marginBottom: '3px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '3px',
                    }}
                  >
                    <span>{msg.sender_name || 'Support'}</span>
                    <VerifiedBlueTick size={11} />
                  </div>
                )}

                <div style={{ wordBreak: 'break-word', whiteSpace: 'pre-wrap' }}>
                  {msg.body}
                </div>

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
                  {isUser && <CheckCheck size={13} color="#53bdeb" />}
                </div>
              </div>

              {/* In-stream Confirmed Ticket Card */}
              {msg.ticket_card && onSelectTicket && (
                <ConfirmedTicketCard
                  ticket={msg.ticket_card}
                  onOpenTicket={(id) => onSelectTicket(id)}
                />
              )}
            </div>
          );
        })}

        {sending && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#64748b', fontSize: '11.5px', fontStyle: 'italic' }}>
            <span>Typing...</span>
          </div>
        )}

        {/* 3. In-Stream Docked Operational Card */}
        {isOpCardOpen && (
          <div style={{ width: '100%', marginTop: '6px', marginBottom: '12px' }}>
            <TicketOperationCard
              isOpen={isOpCardOpen}
              onClose={onCloseOpCard}
              prefill={opCardPrefill}
              organisations={organisations}
              portalPolicy={portalPolicy}
              orders={orders}
              subscriptions={subscriptions}
              invoices={invoices}
              queryTypes={queryTypes}
              loadingOrderLines={loadingOrderLines}
              onFetchOrderLines={onFetchOrderLines}
              onSubmit={onSubmitTicket}
              isSubmitting={isSubmittingTicket}
            />
          </div>
        )}
      </div>

      {/* 4. 2-Tier Mobile Bottom Bar: Action Pills Row + Message Input */}
      <div style={{ display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
        {/* Tier 1: Mobile Operational Action Bar */}
        <CustomerTicketActionBar
          onOpenOpCard={onOpenOpCard}
          disabled={sending}
          subscriptionOnly={portalPolicy?.ticket_category_mode === 'subscription_only'}
        />

        {/* Tier 2: Input Bar */}
        <form
          onSubmit={onSend}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '8px 12px 10px 12px',
            backgroundColor: '#f0f2f5',
            borderTop: '1px solid #e9edef',
          }}
        >
          <button
            type="button"
            onClick={() => onOpenOpCard()}
            title="Raise Ticket"
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '6px',
              color: '#008069',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '50%',
              backgroundColor: '#e6f4ea',
            }}
          >
            <Plus size={18} />
          </button>

          <input
            type="text"
            value={inputText}
            onChange={(e) => onInputTextChange(e.target.value)}
            placeholder="Type message or tap button above..."
            disabled={sending}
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
            disabled={!inputText.trim() || sending}
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              border: 'none',
              backgroundColor: inputText.trim() && !sending ? '#008069' : '#cbd5e1',
              color: '#ffffff',
              cursor: inputText.trim() && !sending ? 'pointer' : 'not-allowed',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Send size={16} />
          </button>
        </form>
      </div>
    </div>
  );
};
