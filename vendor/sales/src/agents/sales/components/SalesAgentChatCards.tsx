import React from 'react';
import { Plus, Minus, ArrowRight, CheckCircle2, Truck, Loader2 } from 'lucide-react';
import { SalesProductItem } from '../hooks/useSalesAgent';

export interface SalesCatalogCardProps {
  catalogLoading: boolean;
  catalogItems: SalesProductItem[];
  quantities: Record<string, number>;
  onQtyChange: (prodId: string, delta: number) => void;
  onAddToCart: (item: SalesProductItem) => void;
}

export const SalesCatalogCard: React.FC<SalesCatalogCardProps> = ({
  catalogLoading,
  catalogItems,
  quantities,
  onQtyChange,
  onAddToCart,
}) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '4px' }}>
    {catalogLoading ? (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {[1, 2, 3].map((k) => (
          <div key={k} style={{ height: '60px', borderRadius: '10px', backgroundColor: '#f1f5f9' }} />
        ))}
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

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
                <button onClick={() => onQtyChange(item.id, -1)} style={{ padding: '4px 6px', background: 'none', border: 'none', cursor: 'pointer', display: 'flex' }}>
                  <Minus size={14} color="#475569" />
                </button>
                <span style={{ fontSize: '12px', fontWeight: 600, minWidth: '20px', textAlign: 'center' }}>{qty}</span>
                <button onClick={() => onQtyChange(item.id, 1)} style={{ padding: '4px 6px', background: 'none', border: 'none', cursor: 'pointer', display: 'flex' }}>
                  <Plus size={14} color="#475569" />
                </button>
              </div>
              <button
                onClick={() => onAddToCart(item)}
                style={{ backgroundColor: '#008069', color: '#ffffff', border: 'none', borderRadius: '8px', padding: '6px 10px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
              >
                Add
              </button>
            </div>
          </div>
        );
      })
    )}
  </div>
);

export interface SalesCartSummaryCardProps {
  totalCount: number;
  items: { id: string; name: string; price: number; quantity: number }[];
  subtotal: number;
  submittingOrder: boolean;
  onCheckout: () => void;
}

export const SalesCartSummaryCard: React.FC<SalesCartSummaryCardProps> = ({
  totalCount,
  items,
  subtotal,
  submittingOrder,
  onCheckout,
}) => (
  <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '14px', marginTop: '4px', boxShadow: '0 2px 4px rgba(0,0,0,0.04)' }}>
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
      onClick={onCheckout}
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
);

export interface SalesOrderReceiptCardProps {
  orderNumber: string;
  totalAmount: number;
  status: string;
  deliveryEstimate: string;
}

export const SalesOrderReceiptCard: React.FC<SalesOrderReceiptCardProps> = ({
  orderNumber,
  totalAmount,
  status,
  deliveryEstimate,
}) => (
  <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #bbf7d0', padding: '14px', marginTop: '4px', boxShadow: '0 2px 4px rgba(0,0,0,0.04)' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#16a34a', marginBottom: '8px' }}>
      <CheckCircle2 size={18} />
      <span style={{ fontSize: '14px', fontWeight: 700 }}>Order Placed #{orderNumber}</span>
    </div>
    <div style={{ fontSize: '12px', color: '#475569', lineHeight: 1.6 }}>
      <div><strong>Total Amount:</strong> ₹{Number(totalAmount).toLocaleString('en-IN')}</div>
      <div><strong>Status:</strong> {status}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#0284c7', marginTop: '4px' }}>
        <Truck size={14} />
        <span>{deliveryEstimate}</span>
      </div>
    </div>
  </div>
);
