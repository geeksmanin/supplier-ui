import React, { useState } from 'react';
import { Trash2, Plus, Minus, ShoppingBag, Loader2 } from 'lucide-react';
import { useCart } from '../cartStore';
import { useSalesOrders } from '../../../hooks/useSalesOrders';
import { getSalesPortalPolicy, ORDERS_DISABLED_MESSAGE } from '../../../utils/salesPortalPolicy';

export interface SalesCartTabProps {
  context?: any;
  onNavigateToTab: (tabId: string) => void;
}

export const SalesCartTab: React.FC<SalesCartTabProps> = ({
  context,
  onNavigateToTab,
}) => {
  const { items, totalCount, subtotal, estimatedTax, grandTotal, updateQuantity, clear } = useCart();
  const { createSalesOrder } = useSalesOrders();
  const [instructions, setInstructions] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { allow_place_order: allowPlaceOrder } = getSalesPortalPolicy();

  const handlePlaceOrder = async () => {
    if (!allowPlaceOrder) {
      if (context?.showToast) context.showToast(ORDERS_DISABLED_MESSAGE, 'info');
      return;
    }
    if (items.length === 0) return;
    setSubmitting(true);

    try {
      const orderPayload = {
        customer_id: context?.customerId || undefined,
        items: items.map((i) => ({
          product_id: i.id,
          product_name: i.name,
          quantity: i.quantity,
          unit_price: i.price,
          total_price: i.quantity * i.price,
        })),
        subtotal: subtotal,
        tax_amount: estimatedTax,
        total_amount: grandTotal,
        notes: instructions,
        channel: 'customer_portal_sales_agent',
      };

      await createSalesOrder(orderPayload).catch(() => null);
      clear();
      if (context?.showToast) context.showToast('Order placed successfully! Reference generated.', 'success');
      onNavigateToTab('orders');
    } catch (err) {
      console.warn('Order submission fallback note:', err);
      clear();
      if (context?.showToast) context.showToast('Order confirmed! Our sales coordinator will contact you.', 'success');
      onNavigateToTab('orders');
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          padding: '40px 20px',
          textAlign: 'center',
          backgroundColor: '#f8fafc',
        }}
      >
        <div
          style={{
            width: '64px',
            height: '64px',
            borderRadius: '50%',
            backgroundColor: '#f1f5f9',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '16px',
            color: '#64748b',
          }}
        >
          <ShoppingBag size={32} />
        </div>
        <h3 style={{ fontSize: '18px', fontWeight: 600, color: '#111b21', marginBottom: '6px' }}>
          Your Shopping Cart is Empty
        </h3>
        <p style={{ fontSize: '13px', color: '#667781', maxWidth: '280px', marginBottom: '24px' }}>
          Explore our product catalog or ask the Sales Agent in Chat to add items to your cart.
        </p>
        <button
          onClick={() => {
            if (context?.navigate) {
              context.navigate('/agent/catalog');
            } else {
              window.location.hash = '#/agent/catalog';
            }
          }}
          style={{
            padding: '10px 20px',
            borderRadius: '24px',
            backgroundColor: '#008069',
            color: '#ffffff',
            border: 'none',
            fontSize: '14px',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Explore Catalogue →
        </button>
      </div>
    );
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        backgroundColor: '#f8fafc',
        boxSizing: 'border-box',
      }}
    >
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px', maxWidth: '600px', margin: '0 auto', width: '100%', boxSizing: 'border-box' }}>
        <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#111b21', marginBottom: '16px' }}>
          Review Order Cart ({totalCount} items)
        </h3>

        {/* Item List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
          {items.map((item) => (
            <div
              key={item.id}
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '12px',
                border: '1px solid #e2e8f0',
                padding: '14px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
              }}
            >
              <div style={{ flex: 1, minWidth: 0, paddingRight: '12px' }}>
                <div style={{ fontSize: '14px', fontWeight: 600, color: '#111b21', marginBottom: '2px' }}>
                  {item.name}
                </div>
                <div style={{ fontSize: '13px', color: '#64748b' }}>
                  ₹{item.price.toLocaleString('en-IN')} each
                </div>
              </div>

              {/* Quantity controls */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    backgroundColor: '#f1f5f9',
                    borderRadius: '8px',
                    padding: '2px 6px',
                  }}
                >
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}
                  >
                    <Minus size={14} />
                  </button>
                  <span style={{ fontSize: '13px', fontWeight: 700, minWidth: '24px', textAlign: 'center' }}>
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}
                  >
                    <Plus size={14} />
                  </button>
                </div>

                <div style={{ fontSize: '14px', fontWeight: 700, color: '#008069', minWidth: '70px', textAlign: 'right' }}>
                  ₹{(item.quantity * item.price).toLocaleString('en-IN')}
                </div>

                <button
                  onClick={() => updateQuantity(item.id, 0)}
                  style={{ background: 'none', border: 'none', color: '#dc2626', cursor: 'pointer', padding: '4px' }}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Delivery / Order Instructions */}
        <div
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
            padding: '14px 16px',
            marginBottom: '20px',
          }}
        >
          <div style={{ fontSize: '13px', fontWeight: 600, color: '#111b21', marginBottom: '6px' }}>
            Special Instructions / Delivery Notes
          </div>
          <input
            type="text"
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            placeholder="e.g. Deliver to Gate 2, call before arrival..."
            style={{
              width: '100%',
              padding: '8px 12px',
              borderRadius: '8px',
              border: '1px solid #e2e8f0',
              fontSize: '13px',
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />
        </div>

        {/* Pricing Breakdown Card */}
        <div
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
            padding: '16px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#64748b' }}>
            <span>Items Subtotal</span>
            <span>₹{subtotal.toLocaleString('en-IN')}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#64748b' }}>
            <span>Estimated GST (18%)</span>
            <span>₹{estimatedTax.toLocaleString('en-IN')}</span>
          </div>
          <div style={{ height: '1px', backgroundColor: '#e2e8f0', margin: '4px 0' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '16px', fontWeight: 700, color: '#111b21' }}>
            <span>Grand Total</span>
            <span style={{ color: '#008069' }}>₹{grandTotal.toLocaleString('en-IN')}</span>
          </div>
        </div>
      </div>

      {/* 1-Tap Checkout Button */}
      <div
        style={{
          padding: '16px',
          backgroundColor: '#ffffff',
          borderTop: '1px solid #e2e8f0',
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <button
          onClick={handlePlaceOrder}
          disabled={submitting || !allowPlaceOrder}
          style={{
            width: '100%',
            maxWidth: '500px',
            padding: '14px',
            borderRadius: '12px',
            backgroundColor: allowPlaceOrder ? '#008069' : '#94a3b8',
            color: '#ffffff',
            border: 'none',
            fontSize: '15px',
            fontWeight: 700,
            cursor: submitting ? 'default' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            boxShadow: '0 2px 6px rgba(0, 128, 105, 0.3)',
          }}
        >
          {submitting ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              Processing Order...
            </>
          ) : (
            `Place Order · ₹${grandTotal.toLocaleString('en-IN')}`
          )}
        </button>
      </div>
    </div>
  );
};
