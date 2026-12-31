import React, { useRef } from 'react';
import { resolveMediaUrl, CachedImage } from '@geeksman/core-ui';
import {
  ShoppingBag,
  Trash2,
  MessageSquare,
  CheckCircle,
  Grid,
  RefreshCw,
} from 'lucide-react';
import { OrderCartProps } from './OrderCart';
import { OrderCartSelect } from './OrderCartSelect';
import { OrderCartAddressModal } from './OrderCartAddressModal';
import { styles } from './OrderCart.desktop.styles';
import { getSalesPortalPolicy, ORDERS_DISABLED_MESSAGE } from '../../utils/salesPortalPolicy';

export const OrderCartDesktop: React.FC<OrderCartProps> = ({
  draftCart,
  resolvedDraftLines,
  loadingDraft,
  updateDraftQty,
  removeDraftItem,
  submitDraftOrder,
  addresses,
  billingAddress,
  setBillingAddress,
  shippingAddress,
  setShippingAddress,
  createAddress,
  refreshCart,
  remarks,
  setRemarks,
  showAddressModal,
  setShowAddressModal,
  newAddressType,
  setNewAddressType,
  newAddressLine1,
  setNewAddressLine1,
  newAddressLine2,
  setNewAddressLine2,
  newAddressCity,
  setNewAddressCity,
  newAddressState,
  setNewAddressState,
  newAddressPostalCode,
  setNewAddressPostalCode,
  newAddressCountry,
  setNewAddressCountry,
  newAddressIsDefault,
  setNewAddressIsDefault,
  isSubmittingAddress,
  onQuickAddAddress,
  onEmptyCart,
  onGoToCatalog,
}) => {
  const leftColumnRef = useRef<HTMLDivElement>(null);
  const handleWheel = (e: React.WheelEvent) => {
    if (leftColumnRef.current && !leftColumnRef.current.contains(e.target as Node)) {
      leftColumnRef.current.scrollTop += e.deltaY;
    }
  };

  const subtotal = resolvedDraftLines.reduce((sum, line) => sum + (line.quantity * (line.price || 0)), 0);

  const DEFAULT_PLACEHOLDER = '/assets/pharmaceutical-placeholder-premium.png';

  const resolveImageUrl = (path?: string) => {
    if (!path || typeof path !== 'string' || !path.trim()) {
      return DEFAULT_PLACEHOLDER;
    }
    const clean = path.trim();
    if (clean.startsWith('data:') || clean.startsWith('blob:')) {
      return clean;
    }
    return resolveMediaUrl(clean) || DEFAULT_PLACEHOLDER;
  };

  const formatAddressString = (addr: any) => {
    return [addr.address_line1, addr.address_line2, addr.city, addr.state, addr.postal_code, addr.country]
      .filter(Boolean)
      .join(', ');
  };

  return (
    <div onWheel={handleWheel} style={styles.container}>
      <style>{`
        .cart-refresh-btn {
          background: #ffffff;
          border: 1px solid #e5e7eb;
          border-radius: 1rem;
          width: 38px;
          height: 38px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          color: #4b5563;
          box-shadow: 0 2px 4px rgba(0,0,0,0.02);
          flex-shrink: 0;
          transition: all 0.2s ease;
          outline: none;
        }
        .cart-refresh-btn:hover {
          background: #f1f5f9;
          color: #1f2937;
          border-color: #cbd5e1;
          transform: scale(1.05);
        }
        .cart-refresh-btn:active {
          background: #e2e8f0;
          transform: scale(0.95);
        }
      `}</style>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.headerTitle}>Order Cart</h1>
          <p style={styles.headerSubtitle}>Review items and place your product order</p>
        </div>
        <div style={styles.headerActions}>
          {draftCart.length > 0 && (
            <button 
              onClick={onEmptyCart} 
              style={styles.emptyCartHeaderBtn}
            >
              <Trash2 size={14} />
              Empty Cart
            </button>
          )}
          <button
            type="button"
            className="cart-refresh-btn"
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); refreshCart?.(); }}
            title="Refresh Cart"
          >
            <RefreshCw 
              size={16} 
              style={{ 
                animation: loadingDraft ? 'spin 1s linear infinite' : 'none' 
              }} 
            />
          </button>
        </div>
      </div>

      {/* Dedicated Checkout Container */}
      <div style={styles.layoutGrid}>
        {/* Left Column: Cart Items */}
        <div ref={leftColumnRef} style={styles.leftColumn}>
          {loadingDraft ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>{[1, 2, 3].map((k) => (<div key={k} style={{ height: "88px", borderRadius: "1rem", backgroundColor: "#f1f5f9" }} />))}</div>
          ) : resolvedDraftLines.length === 0 ? (
            <div style={styles.emptyCartCard}>
              <ShoppingBag size={54} style={{ opacity: 0.15, color: 'var(--text-muted)' }} />
              <div>
                <h3 style={styles.asideTitle}>Your Order Cart is Empty</h3>
                <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>Add some products from the catalogue to place an order.</p>
              </div>
              <button
                onClick={onGoToCatalog}
                style={styles.goToCatalogBtn}
              >
                <Grid size={16} /> Go to Catalogue
              </button>
            </div>
          ) : (
            resolvedDraftLines.map((line) => {
              const variantImg = resolveImageUrl(line.image_url || line.media_paths?.[0]);
              return (
                <div key={line.id} style={styles.itemCard}>
                  <CachedImage 
                    src={variantImg} 
                    alt={line.sku} 
                    style={styles.itemImg} 
                    onError={(e) => {
                      const target = e.currentTarget;
                      if (!target.src.endsWith(DEFAULT_PLACEHOLDER)) {
                        target.src = DEFAULT_PLACEHOLDER;
                      }
                    }}
                  />
                  <div>
                    <h3 style={styles.itemName}>{line.product_name}</h3>
                    <p style={styles.itemSku}>SKU: {line.sku}</p>
                    <p style={styles.itemPrice}>₹{(line.price || 0).toFixed(2)}</p>
                  </div>
                  
                  <div style={styles.itemRightCol}>
                    <div style={styles.qtyControl}>
                      <button 
                        onClick={() => updateDraftQty(line.id, line.quantity - 1)}
                        style={styles.qtyBtn}
                      >
                        -
                      </button>
                      <input
                        type="number"
                        defaultValue={line.quantity}
                        key={line.quantity}
                        onBlur={(e) => updateDraftQty(line.id, parseInt(e.target.value) || 1)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            (e.target as HTMLInputElement).blur();
                          }
                        }}
                        style={styles.qtyInput}
                      />
                      <button 
                        onClick={() => updateDraftQty(line.id, line.quantity + 1)}
                        style={styles.qtyBtn}
                      >
                        +
                      </button>
                    </div>
                    
                    <button 
                      onClick={() => removeDraftItem(line.id)}
                      style={styles.removeBtn}
                    >
                      <Trash2 size={12} /> Remove
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right Column: Order Summary & Address Card */}
        <div style={styles.rightColumn}>
          {/* Addresses Card */}
          {resolvedDraftLines.length > 0 && (
            <aside style={styles.cardAside}>
              <h2 style={styles.asideTitle}>Delivery & Billing</h2>
              
              {/* Billing Address */}
              <div style={{ marginBottom: '1.25rem', textAlign: 'left' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <label style={styles.addressLabel}>Billing Address</label>
                  <button 
                    onClick={() => { setNewAddressType('BILLING'); setShowAddressModal(true); }}
                    style={styles.addAddressBtn}
                  >
                    + Add New
                  </button>
                </div>
                <OrderCartSelect
              styles={styles}
                  value={billingAddress}
                  onChange={(val) => setBillingAddress(val)}
                  placeholder="-- Select Billing Address --"
                  options={addresses.map((a: any) => {
                    const str = formatAddressString(a);
                    const val = `${a.type}: ${str}`;
                    return { value: val, label: val };
                  })}
                />
              </div>

              {/* Shipping Address */}
              <div style={{ textAlign: 'left' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <label style={styles.addressLabel}>Shipping Address</label>
                  <button 
                    onClick={() => { setNewAddressType('SHIPPING'); setShowAddressModal(true); }}
                    style={styles.addAddressBtn}
                  >
                    + Add New
                  </button>
                </div>
                <OrderCartSelect
              styles={styles}
                  value={shippingAddress}
                  onChange={(val) => setShippingAddress(val)}
                  placeholder="-- Select Shipping Address --"
                  options={addresses.map((a: any) => {
                    const str = formatAddressString(a);
                    const val = `${a.type}: ${str}`;
                    return { value: val, label: val };
                  })}
                />
              </div>
            </aside>
          )}

          {/* Order Summary Card */}
          <aside style={styles.cardAside}>
            <h2 style={styles.asideTitle}>Order Summary</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
              <div style={styles.summaryRow}>
                <span>Subtotal ({resolvedDraftLines.length} items)</span>
                <span>₹{subtotal.toFixed(2)}</span>
              </div>
              <div style={styles.summaryTotalRow}>
                <span>Total Order Value</span>
                <span style={{ color: 'var(--primary)' }}>₹{subtotal.toFixed(2)}</span>
              </div>
            </div>

            <div style={{ marginBottom: '1.5rem', textAlign: 'left' }}>
              <label style={{ ...styles.addressLabel, display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <MessageSquare size={14} /> Order Remarks
              </label>
              <textarea
                placeholder="Add any specific instructions..."
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                rows={4}
                style={styles.remarksTextarea}
              />
            </div>

            {!getSalesPortalPolicy().allow_place_order && (
              <div
                style={{
                  padding: '0.65rem 0.75rem',
                  borderRadius: '8px',
                  backgroundColor: '#fef3c7',
                  border: '1px solid #fcd34d',
                  color: '#92400e',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                }}
              >
                {ORDERS_DISABLED_MESSAGE}
              </div>
            )}

            <button 
              onClick={() => submitDraftOrder(remarks, billingAddress, shippingAddress)}
              disabled={resolvedDraftLines.length === 0 || !getSalesPortalPolicy().allow_place_order}
              style={{
                ...styles.placeOrderBtn,
                cursor: resolvedDraftLines.length === 0 || !getSalesPortalPolicy().allow_place_order ? 'not-allowed' : 'pointer',
                opacity: resolvedDraftLines.length === 0 || !getSalesPortalPolicy().allow_place_order ? 0.6 : 1,
              }}
            >
              <CheckCircle size={18} />
              {getSalesPortalPolicy().allow_place_order ? 'Place Order' : 'Orders Paused'}
            </button>
          </aside>
        </div>
      </div>

      {/* Quick Add Address Modal */}
      <OrderCartAddressModal
        showAddressModal={showAddressModal}
        setShowAddressModal={setShowAddressModal}
        newAddressType={newAddressType}
        setNewAddressType={setNewAddressType}
        newAddressLine1={newAddressLine1}
        setNewAddressLine1={setNewAddressLine1}
        newAddressLine2={newAddressLine2}
        setNewAddressLine2={setNewAddressLine2}
        newAddressCity={newAddressCity}
        setNewAddressCity={setNewAddressCity}
        newAddressState={newAddressState}
        setNewAddressState={setNewAddressState}
        newAddressPostalCode={newAddressPostalCode}
        setNewAddressPostalCode={setNewAddressPostalCode}
        newAddressCountry={newAddressCountry}
        setNewAddressCountry={setNewAddressCountry}
        newAddressIsDefault={newAddressIsDefault}
        setNewAddressIsDefault={setNewAddressIsDefault}
        isSubmittingAddress={isSubmittingAddress}
        onQuickAddAddress={onQuickAddAddress}
        styles={styles}
      />
    </div>
  );
};
