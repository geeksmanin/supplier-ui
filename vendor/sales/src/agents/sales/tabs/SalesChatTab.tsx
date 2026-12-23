import React, { useState, useEffect, useRef } from 'react';
import { Send, ShoppingBag, Package, Tag, ArrowRight, CheckCheck, Loader2 } from 'lucide-react';
import { useCart } from '../cartStore';

interface SalesMessage {
  id: string;
  sender_type: 'agent' | 'user' | 'system';
  sender_name: string;
  body: string;
  created_at: string;
  card_data?: any;
}

export interface SalesChatTabProps {
  context?: any;
  onNavigateToTab: (tabId: string) => void;
}

export const SalesChatTab: React.FC<SalesChatTabProps> = ({
  context,
  onNavigateToTab,
}) => {
  const { addItem, totalCount, subtotal } = useCart();
  const [messages, setMessages] = useState<SalesMessage[]>([
    {
      id: 'welcome-msg',
      sender_type: 'agent',
      sender_name: 'Sales & Orders Agent',
      body: 'Hello! I am your Geeksman Sales Assistant. How can I assist you with your order today?',
      created_at: new Date().toISOString(),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (customText?: string) => {
    const textToSend = customText || inputText;
    if (!textToSend.trim()) return;

    const userMsg: SalesMessage = {
      id: `user-${Date.now()}`,
      sender_type: 'user',
      sender_name: context?.customerName || context?.userName || 'You',
      body: textToSend,
      created_at: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!customText) setInputText('');

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      const lower = textToSend.toLowerCase();

      if (lower.includes('catalog') || lower.includes('product') || lower.includes('price')) {
        setMessages((prev) => [
          ...prev,
          {
            id: `reply-${Date.now()}`,
            sender_type: 'agent',
            sender_name: 'Sales & Orders Agent',
            body: 'You can explore our complete product range, live pricing, specifications, and stock in the Product Catalogue Agent.',
            created_at: new Date().toISOString(),
            card_data: {
              type: 'navigate_catalog',
              title: 'Open Product Catalogue Agent',
              buttonText: 'Browse Catalog →',
            },
          },
        ]);
      } else if (lower.includes('cart') || lower.includes('checkout') || lower.includes('order')) {
        setMessages((prev) => [
          ...prev,
          {
            id: `reply-${Date.now()}`,
            sender_type: 'agent',
            sender_name: 'Sales & Orders Agent',
            body: `You currently have ${totalCount} items in your cart (₹${subtotal.toLocaleString('en-IN')}). Ready to proceed to checkout?`,
            created_at: new Date().toISOString(),
            card_data: {
              type: 'navigate_cart',
              title: `View Cart (${totalCount} Items)`,
              buttonText: 'Review & Checkout →',
            },
          },
        ]);
      } else if (lower.includes('reorder')) {
        setMessages((prev) => [
          ...prev,
          {
            id: `reply-${Date.now()}`,
            sender_type: 'agent',
            sender_name: 'Sales & Orders Agent',
            body: 'Here is your most frequently purchased item ready for 1-tap reorder:',
            created_at: new Date().toISOString(),
            card_data: {
              type: 'product_card',
              product: {
                id: 'prod-quick-reorder',
                name: 'Standard Packaging Units (Bundle of 100)',
                price: 1850,
                uom: 'BUNDLE',
              },
            },
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `reply-${Date.now()}`,
            sender_type: 'agent',
            sender_name: 'Sales & Orders Agent',
            body: 'Thank you for your message. Your dedicated Account Manager has also been notified and will respond shortly.',
            created_at: new Date().toISOString(),
          },
        ]);
      }
    }, 600);
  };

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
      {/* Quick Prompt Chips */}
      <div
        style={{
          display: 'flex',
          gap: '8px',
          overflowX: 'auto',
          padding: '10px 14px',
          backgroundColor: '#ffffff',
          borderBottom: '1px solid #e9edef',
          scrollbarWidth: 'none',
          flexShrink: 0,
        }}
      >
        <button
          onClick={() => handleSend('Reorder previous items')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '6px 12px',
            borderRadius: '16px',
            backgroundColor: '#f0f2f5',
            border: '1px solid #e2e8f0',
            fontSize: '12px',
            fontWeight: 600,
            color: '#111b21',
            cursor: 'pointer',
            whiteSpace: 'nowrap',
          }}
        >
          <Package size={14} color="#008069" />
          📦 Reorder Previous
        </button>

        <button
          onClick={() => onNavigateToTab('catalog')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '6px 12px',
            borderRadius: '16px',
            backgroundColor: '#f0f2f5',
            border: '1px solid #e2e8f0',
            fontSize: '12px',
            fontWeight: 600,
            color: '#111b21',
            cursor: 'pointer',
            whiteSpace: 'nowrap',
          }}
        >
          <Tag size={14} color="#2563eb" />
          🏷️ Browse Catalogue
        </button>

        <button
          onClick={() => onNavigateToTab('orders')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '6px 12px',
            borderRadius: '16px',
            backgroundColor: '#f0f2f5',
            border: '1px solid #e2e8f0',
            fontSize: '12px',
            fontWeight: 600,
            color: '#111b21',
            cursor: 'pointer',
            whiteSpace: 'nowrap',
          }}
        >
          <ShoppingBag size={14} color="#d97706" />
          🚚 Track Active Orders
        </button>
      </div>

      {/* Messages Scroll Area */}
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
                maxWidth: '85%',
                backgroundColor: isUser ? '#d9fdd3' : '#ffffff',
                borderRadius: '14px',
                borderTopRightRadius: isUser ? '2px' : '14px',
                borderTopLeftRadius: isUser ? '14px' : '2px',
                padding: '10px 14px',
                boxShadow: '0 1px 2px rgba(0,0,0,0.08)',
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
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

              {msg.card_data?.type === 'navigate_catalog' && (
                <button
                  onClick={() => {
                    if (context?.navigate) {
                      context.navigate('/agent/catalog');
                    } else {
                      window.location.hash = '#/agent/catalog';
                    }
                  }}
                  style={{
                    marginTop: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    backgroundColor: '#008069',
                    color: '#ffffff',
                    border: 'none',
                    fontWeight: 600,
                    fontSize: '13px',
                    cursor: 'pointer',
                  }}
                >
                  <span>{msg.card_data.title}</span>
                  <ArrowRight size={16} />
                </button>
              )}

              {msg.card_data?.type === 'navigate_cart' && (
                <button
                  onClick={() => onNavigateToTab('cart')}
                  style={{
                    marginTop: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    backgroundColor: '#008069',
                    color: '#ffffff',
                    border: 'none',
                    fontWeight: 600,
                    fontSize: '13px',
                    cursor: 'pointer',
                  }}
                >
                  <span>{msg.card_data.title}</span>
                  <ArrowRight size={16} />
                </button>
              )}

              {msg.card_data?.type === 'product_card' && (
                <div
                  style={{
                    marginTop: '8px',
                    padding: '10px',
                    borderRadius: '10px',
                    backgroundColor: '#f8fafc',
                    border: '1px solid #e2e8f0',
                  }}
                >
                  <div style={{ fontWeight: 600, fontSize: '13px', color: '#111b21', marginBottom: '2px' }}>
                    {msg.card_data.product.name}
                  </div>
                  <div style={{ fontSize: '14px', fontWeight: 700, color: '#008069', marginBottom: '8px' }}>
                    ₹{msg.card_data.product.price.toLocaleString('en-IN')}
                  </div>
                  <button
                    onClick={() => {
                      addItem(msg.card_data.product, 1);
                      if (context?.showToast) context.showToast('Item added to cart!', 'success');
                      onNavigateToTab('cart');
                    }}
                    style={{
                      width: '100%',
                      padding: '8px',
                      borderRadius: '8px',
                      backgroundColor: '#008069',
                      color: '#ffffff',
                      border: 'none',
                      fontWeight: 600,
                      fontSize: '13px',
                      cursor: 'pointer',
                    }}
                  >
                    Add to Cart & Checkout
                  </button>
                </div>
              )}

              <div
                style={{
                  alignSelf: 'flex-end',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '3px',
                  fontSize: '11px',
                  color: '#667781',
                  marginTop: '2px',
                }}
              >
                <span>
                  {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
                {isUser && <CheckCheck size={14} color="#53bdeb" />}
              </div>
            </div>
          );
        })}

        {loading && (
          <div
            style={{
              alignSelf: 'flex-start',
              padding: '8px 14px',
              backgroundColor: '#ffffff',
              borderRadius: '14px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              color: '#667781',
              fontSize: '13px',
            }}
          >
            <Loader2 size={16} className="animate-spin" />
            <span>Agent typing...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Bar */}
      <div
        style={{
          padding: '10px 14px',
          backgroundColor: '#f0f2f5',
          borderTop: '1px solid #e9edef',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
        }}
      >
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSend();
          }}
          placeholder="Ask Sales Agent or type an order instruction..."
          style={{
            flex: 1,
            padding: '10px 16px',
            borderRadius: '24px',
            backgroundColor: '#ffffff',
            border: 'none',
            outline: 'none',
            fontSize: '14px',
            boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
          }}
        />

        <button
          onClick={() => handleSend()}
          disabled={!inputText.trim()}
          aria-label="Send"
          style={{
            width: '42px',
            height: '42px',
            borderRadius: '50%',
            backgroundColor: inputText.trim() ? '#008069' : '#94a3b8',
            color: '#ffffff',
            border: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: inputText.trim() ? 'pointer' : 'default',
            transition: 'background-color 0.2s',
          }}
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  );
};
