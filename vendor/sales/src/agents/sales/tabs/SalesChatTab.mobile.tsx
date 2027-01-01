import React from 'react';
import { Send, ArrowRight, CheckCheck, Loader2, LayoutGrid } from 'lucide-react';
import { SalesChatTabViewProps } from './SalesChatTab.types';
import { SalesChatCartCard } from './SalesChatCartCard';
import { getSalesPortalPolicy } from '../../../utils/salesPortalPolicy';

export const SalesChatTabMobile: React.FC<SalesChatTabViewProps> = ({
  context,
  messages,
  inputText,
  onInputChange,
  loading,
  onSend,
  onNavigateToTab,
  onAddProductCard,
  onOrderPlaced,
  quickActions,
  onShowQuickActions,
  messagesEndRef,
}) => {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        backgroundColor: '#efeae2',
        backgroundImage: 'radial-gradient(rgba(0,0,0,0.03) 1px, transparent 0)',
        backgroundSize: '16px 16px',
        position: 'relative',
        boxSizing: 'border-box',
      }}
    >
      {/* Messages Scroll Area */}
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
        {messages.map((msg) => {
          const isUser = msg.sender_type === 'user';

          return (
            <div
              key={msg.id}
              style={{
                alignSelf: isUser ? 'flex-end' : 'flex-start',
                maxWidth: '88%',
                backgroundColor: isUser ? '#d9fdd3' : '#ffffff',
                borderRadius: '12px',
                borderTopRightRadius: isUser ? '2px' : '12px',
                borderTopLeftRadius: isUser ? '12px' : '2px',
                padding: '8px 12px',
                boxShadow: '0 1px 2px rgba(0,0,0,0.08)',
                display: 'flex',
                flexDirection: 'column',
                gap: '3px',
              }}
            >
              <span style={{ fontSize: '10px', fontWeight: 700, color: isUser ? '#008069' : '#128c7e' }}>
                {msg.sender_name}
              </span>

              <div style={{ fontSize: '13.5px', color: '#111b21', lineHeight: 1.4, whiteSpace: 'pre-wrap' }}>
                {msg.body}
              </div>

              {msg.card_data?.type === 'quick_actions' && (
                <div
                  style={{
                    marginTop: '6px',
                    display: 'flex',
                    flexDirection: 'column',
                    borderRadius: '10px',
                    border: '1px solid #e2e8f0',
                    overflow: 'hidden',
                    backgroundColor: '#f8fafc',
                  }}
                >
                  {quickActions.map((action, idx) => (
                    <button
                      key={action.id}
                      type="button"
                      onClick={action.onClick}
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '8px',
                        padding: '9px 12px',
                        backgroundColor: '#ffffff',
                        border: 'none',
                        borderTop: idx > 0 ? '1px solid #f1f5f9' : 'none',
                        fontSize: '13px',
                        fontWeight: 600,
                        color: '#111b21',
                        textAlign: 'left',
                        cursor: 'pointer',
                      }}
                    >
                      <span>{action.label}</span>
                      <ArrowRight size={14} color="#64748b" />
                    </button>
                  ))}
                </div>
              )}

              {msg.card_data?.type === 'navigate_catalog' && (
                <div style={{ marginTop: '6px' }}>
                  <button
                    type="button"
                    onClick={() => onNavigateToTab('catalog')}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      backgroundColor: '#008069',
                      color: '#ffffff',
                      border: 'none',
                      fontWeight: 600,
                      fontSize: '12.5px',
                      cursor: 'pointer',
                    }}
                  >
                    <span>{msg.card_data.title}</span>
                    <ArrowRight size={15} />
                  </button>
                </div>
              )}

              {msg.card_data?.type === 'navigate_cart' && (
                <div style={{ marginTop: '6px' }}>
                  <button
                    type="button"
                    onClick={() => onNavigateToTab('cart')}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      backgroundColor: '#2563eb',
                      color: '#ffffff',
                      border: 'none',
                      fontWeight: 600,
                      fontSize: '12.5px',
                      cursor: 'pointer',
                    }}
                  >
                    <span>{msg.card_data.title}</span>
                    <ArrowRight size={15} />
                  </button>
                </div>
              )}

              {msg.card_data?.type === 'cart_card' && (
                <SalesChatCartCard
                  onBrowseCatalog={() => onNavigateToTab('catalog')}
                  onOrderPlaced={onOrderPlaced}
                  showToast={context?.showToast}
                />
              )}

              {msg.card_data?.type === 'product_card' && (
                <div
                  style={{
                    marginTop: '6px',
                    padding: '8px 10px',
                    borderRadius: '8px',
                    backgroundColor: '#f8fafc',
                    border: '1px solid #e2e8f0',
                  }}
                >
                  <div style={{ fontWeight: 600, fontSize: '12.5px', color: '#111b21', marginBottom: '2px' }}>
                    {msg.card_data.product.name}
                  </div>
                  <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#008069', marginBottom: '6px' }}>
                    ₹{msg.card_data.product.price.toLocaleString('en-IN')}
                  </div>
                  {getSalesPortalPolicy().show_go_to_cart && (
                    <button
                      type="button"
                      onClick={() => onAddProductCard(msg.card_data.product)}
                      style={{
                        width: '100%',
                        padding: '7px',
                        borderRadius: '7px',
                        backgroundColor: '#008069',
                        color: '#ffffff',
                        border: 'none',
                        fontWeight: 600,
                        fontSize: '12.5px',
                        cursor: 'pointer',
                      }}
                    >
                      Add to Cart & Checkout
                    </button>
                  )}
                </div>
              )}

              <div
                style={{
                  alignSelf: 'flex-end',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '3px',
                  fontSize: '10px',
                  color: '#667781',
                  marginTop: '2px',
                }}
              >
                <span>
                  {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
                {isUser && <CheckCheck size={13} color="#53bdeb" />}
              </div>
            </div>
          );
        })}

        {loading && (
          <div
            style={{
              alignSelf: 'flex-start',
              padding: '7px 12px',
              backgroundColor: '#ffffff',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              color: '#667781',
              fontSize: '12px',
            }}
          >
            <Loader2 size={15} className="animate-spin" />
            <span>Agent typing...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Mobile Input Bar */}
      <div
        style={{
          padding: '8px 10px',
          backgroundColor: '#f0f2f5',
          borderTop: '1px solid #e9edef',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
        }}
      >
        <button
          type="button"
          onClick={onShowQuickActions}
          aria-label="Quick Actions"
          title="Show Quick Actions in chat"
          style={{
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            backgroundColor: '#ffffff',
            color: '#008069',
            border: '1px solid #cbd5e1',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            flexShrink: 0,
          }}
        >
          <LayoutGrid size={17} />
        </button>

        <input
          type="text"
          value={inputText}
          onChange={(e) => onInputChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') onSend();
          }}
          placeholder="Ask Sales Agent..."
          style={{
            flex: 1,
            padding: '9px 14px',
            borderRadius: '22px',
            backgroundColor: '#ffffff',
            border: 'none',
            outline: 'none',
            fontSize: '13.5px',
            boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
          }}
        />

        <button
          type="button"
          onClick={() => onSend()}
          disabled={!inputText.trim()}
          aria-label="Send"
          style={{
            width: '38px',
            height: '38px',
            borderRadius: '50%',
            backgroundColor: inputText.trim() ? '#008069' : '#94a3b8',
            color: '#ffffff',
            border: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: inputText.trim() ? 'pointer' : 'default',
            flexShrink: 0,
          }}
        >
          <Send size={16} />
        </button>
      </div>
    </div>
  );
};
