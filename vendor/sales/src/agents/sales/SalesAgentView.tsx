import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, Send, CheckCheck, ShoppingBag, Plus, Minus, ArrowRight, Package, CheckCircle2, Truck, Loader2 } from 'lucide-react';
import { AgentConfig, AgentContext, AgentAvatar, VerifiedBlueTick } from '@geeksman/core-ui';
import { useCart } from './cartStore';
import { useSalesAgent, SalesProductItem } from './hooks/useSalesAgent';

export interface SalesAgentViewProps {
  agent: AgentConfig;
  context: AgentContext;
  onBack?: () => void;
}

interface ChatMessage {
  id: string;
  sender_type: 'user' | 'agent';
  sender_name: string;
  body: string;
  created_at: string;
  card_type?: 'catalog_carousel' | 'cart_summary' | 'order_receipt';
  card_data?: any;
}

export const SalesAgentView: React.FC<SalesAgentViewProps> = ({
  agent,
  context,
  onBack,
}) => {
  const { items, addItem, totalCount, subtotal, clear } = useCart();
  const {
    catalogItems,
    catalogLoading,
    fetchCatalog,
    placeOrder,
    trackOrder,
    submittingOrder,
  } = useSalesAgent(context?.customerId);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-sales',
      sender_type: 'agent',
      sender_name: 'Sales & Orders Agent',
      body: `Hello ${context?.userName || 'there'}! I am your 24/7 Ordering Assistant. You can browse our product catalogue, configure quantities, and checkout directly here in this chat.`,
      created_at: new Date().toISOString(),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleQtyChange = (prodId: string, delta: number) => {
    setQuantities((prev) => {
      const current = prev[prodId] || 1;
      const next = Math.max(1, current + delta);
      return { ...prev, [prodId]: next };
    });
  };

  const handleAddToCart = (product: SalesProductItem) => {
    const qty = quantities[product.id] || 1;
    addItem({ id: product.id, name: product.name, price: product.price, uom: product.uom }, qty);
    if (context?.showToast) {
      context.showToast(`Added ${qty} × ${product.name} to cart`, 'success');
    }

    setMessages((prev) => [
      ...prev,
      {
        id: `cart-alert-${Date.now()}`,
        sender_type: 'agent',
        sender_name: 'Sales & Orders Agent',
        body: `Added ${qty} × ${product.name} to your cart. Total items: ${totalCount + qty} (₹${(subtotal + product.price * qty).toLocaleString('en-IN')}).`,
        created_at: new Date().toISOString(),
        card_type: 'cart_summary',
      },
    ]);
  };

  const handleCheckout = async () => {
    if (items.length === 0 || submittingOrder) return;

    try {
      const estimatedTax = subtotal * 0.18;
      const totalAmount = subtotal + estimatedTax;

      const createdOrder = await placeOrder({
        customerId: context?.customerId,
        customerName: context?.userName,
        items: items.map((i) => ({
          id: i.id,
          name: i.name,
          price: i.price,
          quantity: i.quantity,
          uom: i.uom,
        })),
        subtotal,
        taxAmount: estimatedTax,
        totalAmount,
        notes: 'Order placed via Customer Portal Sales Agent',
      });

      clear();
      setMessages((prev) => [
        ...prev,
        {
          id: `receipt-${Date.now()}`,
          sender_type: 'agent',
          sender_name: 'Sales & Orders Agent',
          body: `🎉 Order Confirmed! We have created order #${createdOrder.order_number} for ₹${createdOrder.total_amount.toLocaleString('en-IN')}. Dispatch will initiate within 24 hours.`,
          created_at: new Date().toISOString(),
          card_type: 'order_receipt',
          card_data: {
            orderNumber: createdOrder.order_number,
            totalAmount: createdOrder.total_amount,
            status: createdOrder.status,
            deliveryEstimate: createdOrder.delivery_estimate || 'Expected within 24-48 hours',
          },
        },
      ]);

      if (context?.showToast) {
        context.showToast(`Order #${createdOrder.order_number} placed successfully!`, 'success');
      }
    } catch (err: any) {
      if (context?.showToast) {
        context.showToast(err?.message || 'Failed to place order. Please try again.', 'error');
      }
    }
  };

  const handleSend = async (customText?: string) => {
    const textToSend = customText || inputText;
    if (!textToSend.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender_type: 'user',
      sender_name: context?.userName || 'You',
      body: textToSend,
      created_at: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!customText) setInputText('');
    setLoading(true);

    const lower = textToSend.toLowerCase();

    try {
      if (lower.includes('catalog') || lower.includes('product') || lower.includes('browse') || lower.includes('price') || lower.includes('shop')) {
        // Fetch fresh products from backend
        const fetched = await fetchCatalog();
        setMessages((prev) => [
          ...prev,
          {
            id: `reply-${Date.now()}`,
            sender_type: 'agent',
            sender_name: 'Sales & Orders Agent',
            body: fetched.length > 0
              ? 'Here are our verified catalogue items available for direct ordering. Adjust quantities and tap Add to Cart:'
              : 'Our catalogue is currently updating with new items. Please check back shortly or type your required item name.',
            created_at: new Date().toISOString(),
            card_type: fetched.length > 0 ? 'catalog_carousel' : undefined,
          },
        ]);
      } else if (lower.includes('cart') || lower.includes('checkout') || lower.includes('pay')) {
        setMessages((prev) => [
          ...prev,
          {
            id: `reply-${Date.now()}`,
            sender_type: 'agent',
            sender_name: 'Sales & Orders Agent',
            body: items.length > 0
              ? `You have ${totalCount} items in your order cart:`
              : 'Your shopping cart is currently empty. Tap Browse Catalog below to select items.',
            created_at: new Date().toISOString(),
            card_type: items.length > 0 ? 'cart_summary' : undefined,
          },
        ]);
      } else if (lower.includes('track') || lower.includes('status') || lower.includes('dispatch') || lower.includes('order')) {
        const orderInfo = await trackOrder(textToSend);
        if (orderInfo) {
          setMessages((prev) => [
            ...prev,
            {
              id: `reply-${Date.now()}`,
              sender_type: 'agent',
              sender_name: 'Sales & Orders Agent',
              body: `Here is the current tracking status for order #${orderInfo.order_number}:`,
              created_at: new Date().toISOString(),
              card_type: 'order_receipt',
              card_data: {
                orderNumber: orderInfo.order_number,
                totalAmount: orderInfo.total_amount,
                status: orderInfo.status,
                deliveryEstimate: orderInfo.delivery_estimate,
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
              body: 'You do not have any active or past orders on record. Tap Browse Catalog to place your first order!',
              created_at: new Date().toISOString(),
            },
          ]);
        }
      } else {
        // Check if user is searching for a specific product name
        const searchMatches = await fetchCatalog(textToSend);
        if (searchMatches.length > 0) {
          setMessages((prev) => [
            ...prev,
            {
              id: `reply-${Date.now()}`,
              sender_type: 'agent',
              sender_name: 'Sales & Orders Agent',
              body: `Found ${searchMatches.length} catalogue item(s) matching "${textToSend}":`,
              created_at: new Date().toISOString(),
              card_type: 'catalog_carousel',
            },
          ]);
        } else {
          setMessages((prev) => [
            ...prev,
            {
              id: `reply-${Date.now()}`,
              sender_type: 'agent',
              sender_name: 'Sales & Orders Agent',
              body: `I can help you browse products, calculate tiered pricing, track shipments, and confirm orders directly. Try tapping one of the quick options below:`,
              created_at: new Date().toISOString(),
            },
          ]);
        }
      }
    } finally {
      setLoading(false);
    }
  };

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
                Sales & Orders Agent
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
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                    marginTop: '4px',
                  }}
                >
                  {catalogLoading ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px', color: '#64748b', fontSize: '13px' }}>
                      <Loader2 size={16} className="animate-spin" />
                      <span>Loading products from catalogue...</span>
                    </div>
                  ) : catalogItems.length === 0 ? (
                    <div style={{ padding: '12px', color: '#64748b', fontSize: '13px', textAlign: 'center' }}>
                      No catalogue items found.
                    </div>
                  ) : (
                    catalogItems.map((item) => {
                      const qty = quantities[item.id] || 1;
                      return (
                        <div
                          key={item.id}
                          style={{
                            backgroundColor: '#f8fafc',
                            borderRadius: '12px',
                            border: '1px solid #e2e8f0',
                            padding: '12px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '10px',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0, flex: 1 }}>
                            {item.image_url ? (
                              <img
                                src={item.image_url}
                                alt={item.name}
                                style={{ width: '36px', height: '36px', borderRadius: '8px', objectFit: 'cover' }}
                              />
                            ) : (
                              <span style={{ fontSize: '24px' }}>{item.icon || '📦'}</span>
                            )}
                            <div style={{ minWidth: 0 }}>
                              <div style={{ fontSize: '13px', fontWeight: 600, color: '#111b21', lineHeight: 1.3 }}>
                                {item.name}
                              </div>
                              <div style={{ fontSize: '12px', color: '#008069', fontWeight: 700, marginTop: '2px' }}>
                                ₹{item.price.toLocaleString('en-IN')} <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 400 }}>/ {item.uom}</span>
                              </div>
                            </div>
                          </div>

                          {/* Stepper & Add */}
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                backgroundColor: '#ffffff',
                                borderRadius: '8px',
                                border: '1px solid #cbd5e1',
                              }}
                            >
                              <button
                                onClick={() => handleQtyChange(item.id, -1)}
                                style={{ padding: '4px 6px', background: 'none', border: 'none', cursor: 'pointer', display: 'flex' }}
                              >
                                <Minus size={14} color="#475569" />
                              </button>
                              <span style={{ fontSize: '12px', fontWeight: 600, minWidth: '20px', textAlign: 'center' }}>
                                {qty}
                              </span>
                              <button
                                onClick={() => handleQtyChange(item.id, 1)}
                                style={{ padding: '4px 6px', background: 'none', border: 'none', cursor: 'pointer', display: 'flex' }}
                              >
                                <Plus size={14} color="#475569" />
                              </button>
                            </div>

                            <button
                              onClick={() => handleAddToCart(item)}
                              style={{
                                backgroundColor: '#008069',
                                color: '#ffffff',
                                border: 'none',
                                borderRadius: '8px',
                                padding: '6px 10px',
                                fontSize: '12px',
                                fontWeight: 600,
                                cursor: 'pointer',
                              }}
                            >
                              Add
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}

              {/* Interactive Card: Cart Summary */}
              {msg.card_type === 'cart_summary' && (
                <div
                  style={{
                    backgroundColor: '#ffffff',
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    padding: '14px',
                    marginTop: '4px',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.04)',
                  }}
                >
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#1e293b', marginBottom: '8px' }}>
                    🛒 Order Cart ({totalCount} items)
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '12px' }}>
                    {items.map((it) => (
                      <div key={it.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#475569' }}>
                        <span>{it.quantity} × {it.name}</span>
                        <span style={{ fontWeight: 600, color: '#1e293b' }}>₹{(it.price * it.quantity).toLocaleString('en-IN')}</span>
                      </div>
                    ))}
                  </div>

                  <div style={{ borderTop: '1px dashed #cbd5e1', paddingTop: '8px', marginBottom: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#64748b' }}>
                      <span>Subtotal</span>
                      <span>₹{subtotal.toLocaleString('en-IN')}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                      <span>Estimated GST (18%)</span>
                      <span>₹{(subtotal * 0.18).toLocaleString('en-IN')}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', fontWeight: 700, color: '#008069', marginTop: '4px' }}>
                      <span>Grand Total</span>
                      <span>₹{(subtotal * 1.18).toLocaleString('en-IN')}</span>
                    </div>
                  </div>

                  <button
                    onClick={handleCheckout}
                    disabled={submittingOrder}
                    style={{
                      width: '100%',
                      backgroundColor: '#008069',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '10px',
                      padding: '10px',
                      fontSize: '13px',
                      fontWeight: 600,
                      cursor: submittingOrder ? 'not-allowed' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                    }}
                  >
                    {submittingOrder ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        <span>Placing Order...</span>
                      </>
                    ) : (
                      <>
                        <span>Confirm & Place Order</span>
                        <ArrowRight size={16} />
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* Interactive Card: Order Receipt */}
              {msg.card_type === 'order_receipt' && msg.card_data && (
                <div
                  style={{
                    backgroundColor: '#ffffff',
                    borderRadius: '12px',
                    border: '1px solid #bbf7d0',
                    padding: '14px',
                    marginTop: '4px',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.04)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#16a34a', marginBottom: '8px' }}>
                    <CheckCircle2 size={18} />
                    <span style={{ fontSize: '14px', fontWeight: 700 }}>Order Placed #{msg.card_data.orderNumber}</span>
                  </div>

                  <div style={{ fontSize: '12px', color: '#475569', lineHeight: 1.6 }}>
                    <div><strong>Total Amount:</strong> ₹{Number(msg.card_data.totalAmount).toLocaleString('en-IN')}</div>
                    <div><strong>Status:</strong> {msg.card_data.status}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#0284c7', marginTop: '4px' }}>
                      <Truck size={14} />
                      <span>{msg.card_data.deliveryEstimate}</span>
                    </div>
                  </div>
                </div>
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
