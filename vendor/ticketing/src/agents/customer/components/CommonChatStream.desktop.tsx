import React from 'react';
import { Send, Plus, ArrowLeft, CheckCheck } from 'lucide-react';
import { VerifiedBlueTick, Support3DIcon } from '@geeksman/core-ui';
import { CommonChatStreamViewProps } from './CommonChatStream.types';
import { ConfirmedTicketCard } from './ConfirmedTicketCard';
import { TicketOperationCard } from './TicketOperationCard';
import { CustomerTicketActionBar } from './CustomerTicketActionBar';

export const CommonChatStreamDesktop: React.FC<CommonChatStreamViewProps> = ({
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
      {/* 1. Header Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '10px 20px',
          backgroundColor: '#008069',
          color: '#ffffff',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          zIndex: 10,
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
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
              <ArrowLeft size={20} />
            </button>
          )}
          <Support3DIcon size={40} style={{ flexShrink: 0 }} />
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontSize: '15.5px', fontWeight: 700 }}>Support Assistant</span>
              <VerifiedBlueTick size={15} />
            </div>
            <div style={{ fontSize: '12px', color: '#bbf7d0' }}>
              Ticket Resolution & Inquiries · 24/7 Available
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onOpenOpCard()}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '7px 14px',
            borderRadius: '20px',
            backgroundColor: '#ffffff',
            color: '#008069',
            border: 'none',
            fontSize: '12.5px',
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          }}
        >
          <Plus size={16} />
          <span>Raise Ticket</span>
        </button>
      </div>

      {/* 2. Messages Stream */}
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
                  maxWidth: '70%',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  backgroundColor: isUser ? '#d9fdd3' : '#ffffff',
                  color: '#111b21',
                  boxShadow: '0 1px 1px rgba(0, 0, 0, 0.08)',
                  position: 'relative',
                  fontSize: '13.5px',
                  lineHeight: '1.45',
                }}
              >
                {!isUser && (
                  <div
                    style={{
                      fontSize: '11px',
                      fontWeight: 700,
                      color: '#008069',
                      marginBottom: '4px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    <span>{msg.sender_name || 'Support Assistant'}</span>
                    <VerifiedBlueTick size={12} />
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
                  {isUser && <CheckCheck size={14} color="#53bdeb" />}
                </div>
              </div>

              {/* Render Confirmed Ticket Card in Stream */}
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
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b', fontSize: '12px', fontStyle: 'italic' }}>
            <span>Assistant is typing...</span>
          </div>
        )}

        {/* 3. In-Stream Docked Operational Card (Stock In Paradigm) */}
        {isOpCardOpen && (
          <div style={{ width: '100%', marginTop: '8px', marginBottom: '16px' }}>
            <TicketOperationCard
              isOpen={isOpCardOpen}
              onClose={onCloseOpCard}
              prefill={opCardPrefill}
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

      {/* 4. 2-Tier Desktop Bottom Bar: Action Pills Row + Message Input */}
      <div style={{ display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
        {/* Tier 1: Operational Action Bar */}
        <CustomerTicketActionBar onOpenOpCard={onOpenOpCard} disabled={sending} />

        {/* Tier 2: Message Input Form */}
        <form
          onSubmit={onSend}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '10px 20px 12px 20px',
            backgroundColor: '#f0f2f5',
            borderTop: '1px solid #e9edef',
          }}
        >
          <button
            type="button"
            onClick={() => onOpenOpCard()}
            title="Raise a new Ticket"
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '8px',
              color: '#008069',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '50%',
              backgroundColor: '#e6f4ea',
            }}
          >
            <Plus size={20} />
          </button>

          <input
            type="text"
            value={inputText}
            onChange={(e) => onInputTextChange(e.target.value)}
            placeholder="Type a message or use operational buttons above..."
            disabled={sending}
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
            disabled={!inputText.trim() || sending}
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '50%',
              border: 'none',
              backgroundColor: inputText.trim() && !sending ? '#008069' : '#cbd5e1',
              color: '#ffffff',
              cursor: inputText.trim() && !sending ? 'pointer' : 'not-allowed',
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
      </div>
    </div>
  );
};
