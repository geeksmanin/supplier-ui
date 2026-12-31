import React from 'react';
import { ArrowLeft, Send, CheckCheck, ShoppingBag } from 'lucide-react';
import { AgentConfig, AgentContext, AgentAvatar, VerifiedBlueTick } from '@geeksman/core-ui';
import { SalesCatalogCard, SalesCartSummaryCard, SalesOrderReceiptCard } from './components/SalesAgentChatCards';
import { useSalesAgentView } from './useSalesAgentView';

export interface SalesAgentViewProps {
  agent: AgentConfig;
  context: AgentContext;
  onBack?: () => void;
}

export const SalesAgentView: React.FC<SalesAgentViewProps> = ({
  agent,
  context,
  onBack,
}) => {
  const {
    items,
    totalCount,
    subtotal,
    catalogItems,
    catalogLoading,
    submittingOrder,
    messages,
    inputText,
    setInputText,
    loading,
    quantities,
    messagesEndRef,
    handleQtyChange,
    handleAddToCart,
    handleCheckout,
    handleSend,
  } = useSalesAgentView(context);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        backgroundColor: '#efeae2',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* 1. WhatsApp Teal Header */}
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: '#008069',
          color: '#ffffff',
          padding: '10px 16px',
          flexShrink: 0,
          zIndex: 40,
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
          {onBack && (
            <button
              onClick={onBack}
              style={{
                background: 'none',
                border: 'none',
                padding: '4px',
                cursor: 'pointer',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
              }}
              aria-label="Back to chats"
            >
              <ArrowLeft size={22} />
            </button>
          )}

          <AgentAvatar
            size={40}
            icon="🛍️"
            bg="#dcfce7"
            isVerified={true}
          />

          <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontSize: '15px', fontWeight: 600, color: '#ffffff' }}>
                Orders
              </span>
              <VerifiedBlueTick size={14} />
            </div>
            <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.85)' }}>
              Official Ordering Assistant · 24/7 Available
            </span>
          </div>
        </div>

        {totalCount > 0 && (
          <button
            onClick={() => handleSend('View my cart')}
            style={{
              background: 'rgba(255, 255, 255, 0.16)',
              border: '1px solid rgba(255, 255, 255, 0.28)',
              color: '#ffffff',
              padding: '6px 12px',
              borderRadius: '16px',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              backdropFilter: 'blur(8px)',
            }}
          >
            <ShoppingBag size={14} />
            <span>Cart ({totalCount})</span>
          </button>
        )}
      </header>

      {/* 2. Quick Action Chips */}
      <div
        style={{
          display: 'flex',
          gap: '8px',
          padding: '8px 14px',
          overflowX: 'auto',
          backgroundColor: '#ffffff',
          borderBottom: '1px solid #e2e8f0',
          scrollbarWidth: 'none',
          flexShrink: 0,
          zIndex: 10,
        }}
      >
        <button
          onClick={() => handleSend('Show me the product catalogue')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '6px 12px',
            borderRadius: '18px',
            backgroundColor: '#f1f5f9',
            border: '1px solid #e2e8f0',
            fontSize: '13px',
            color: '#334155',
            fontWeight: 500,
            whiteSpace: 'nowrap',
            cursor: 'pointer',
          }}
        >
          <span>📦</span>
          <span>Browse Catalog</span>
        </button>

        <button
          onClick={() => handleSend('Show items in my shopping cart')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '6px 12px',
            borderRadius: '18px',
            backgroundColor: '#f1f5f9',
            border: '1px solid #e2e8f0',
            fontSize: '13px',
            color: '#334155',
            fontWeight: 500,
            whiteSpace: 'nowrap',
            cursor: 'pointer',
          }}
        >
          <span>🛒</span>
          <span>My Cart ({totalCount})</span>
        </button>

        <button
          onClick={() => handleSend('Track my recent order')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '6px 12px',
            borderRadius: '18px',
            backgroundColor: '#f1f5f9',
            border: '1px solid #e2e8f0',
            fontSize: '13px',
            color: '#334155',
            fontWeight: 500,
            whiteSpace: 'nowrap',
            cursor: 'pointer',
          }}
        >
          <span>🚚</span>
          <span>Track Order</span>
        </button>
      </div>

      {/* 3. Chat Message Stream */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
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
                borderRadius: '14px',
                borderTopRightRadius: isUser ? '2px' : '14px',
                borderTopLeftRadius: isUser ? '14px' : '2px',
                padding: '10px 14px',
                boxShadow: '0 1px 2px rgba(0,0,0,0.08)',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              {!isUser && (
                <div style={{ fontSize: '11px', fontWeight: 700, color: '#008069' }}>
                  {msg.sender_name}
                </div>
              )}

              <div style={{ fontSize: '14px', color: '#111b21', lineHeight: 1.45 }}>
                {msg.body}
              </div>

              {/* Interactive Card: Catalog Carousel */}
              {msg.card_type === 'catalog_carousel' && (
                <SalesCatalogCard
                  catalogLoading={catalogLoading}
                  catalogItems={catalogItems}
                  quantities={quantities}
                  onQtyChange={handleQtyChange}
                  onAddToCart={handleAddToCart}
                />
              )}

              {/* Interactive Card: Cart Summary */}
              {msg.card_type === 'cart_summary' && (
                <SalesCartSummaryCard
                  totalCount={totalCount}
                  items={items}
                  subtotal={subtotal}
                  submittingOrder={submittingOrder}
                  onCheckout={handleCheckout}
                />
              )}

              {/* Interactive Card: Order Receipt */}
              {msg.card_type === 'order_receipt' && msg.card_data && (
                <SalesOrderReceiptCard
                  orderNumber={msg.card_data.orderNumber}
                  totalAmount={msg.card_data.totalAmount}
                  status={msg.card_data.status}
                  deliveryEstimate={msg.card_data.deliveryEstimate}
                />
              )}

              <div
                style={{
                  fontSize: '11px',
                  color: isUser ? '#667781' : '#667781',
                  alignSelf: 'flex-end',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  marginTop: '2px',
                }}
              >
                <span>{new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                {isUser && <CheckCheck size={14} color="#53bdeb" />}
              </div>
            </div>
          );
        })}

        {loading && (
          <div
            style={{
              alignSelf: 'flex-start',
              backgroundColor: '#ffffff',
              borderRadius: '14px',
              borderTopLeftRadius: '2px',
              padding: '10px 14px',
              boxShadow: '0 1px 2px rgba(0,0,0,0.08)',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#008069', animation: 'bounce 1s infinite' }} />
            <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#008069', animation: 'bounce 1s infinite 0.2s' }} />
            <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#008069', animation: 'bounce 1s infinite 0.4s' }} />
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* 4. Chat Input Bar */}
      <footer
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '10px 14px',
          backgroundColor: '#f0f2f5',
          borderTop: '1px solid #e2e8f0',
          flexShrink: 0,
        }}
      >
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
          placeholder="Ask about products, orders, or type 'checkout'..."
          style={{
            flex: 1,
            backgroundColor: '#ffffff',
            border: '1px solid #cbd5e1',
            borderRadius: '24px',
            padding: '10px 16px',
            fontSize: '14px',
            outline: 'none',
          }}
        />

        <button
          onClick={() => handleSend()}
          disabled={!inputText.trim() || loading}
          style={{
            width: '42px',
            height: '42px',
            borderRadius: '50%',
            backgroundColor: inputText.trim() && !loading ? '#008069' : '#94a3b8',
            color: '#ffffff',
            border: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: inputText.trim() && !loading ? 'pointer' : 'not-allowed',
            transition: 'background-color 0.2s ease',
          }}
        >
          <Send size={18} />
        </button>
      </footer>
    </div>
  );
};
