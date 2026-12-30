import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast, resolveMediaUrl, CachedImage } from '@geeksman/core-ui';
import {
  Clock,
  ShoppingBag,
  Trash2,
  MessageSquare,
  CheckCircle,
  Grid,
  RefreshCw,
  ChevronDown
} from 'lucide-react';
import { OrderCartProps } from './OrderCart';
import { styles } from './OrderCart.desktop.styles';
import { getSalesPortalPolicy, ORDERS_DISABLED_MESSAGE } from '../../utils/salesPortalPolicy';

interface CustomSelectProps {
  value: string;
  onChange: (val: string) => void;
  options: { value: string; label: string }[];
  placeholder: string;
}

const CustomSelect: React.FC<CustomSelectProps> = ({ value, onChange, options, placeholder }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const selectedOption = options.find(opt => opt.value === value);

  return (
    <div ref={containerRef} style={styles.customSelectContainer}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        style={{
          ...styles.customSelectBtn,
          border: isOpen ? '1.5px solid var(--primary)' : '1.5px solid var(--border)',
          color: selectedOption ? 'var(--text-dark, #1f2937)' : 'var(--text-muted, #94a3b8)',
          fontWeight: selectedOption ? 500 : 400,
        }}
      >
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '90%' }}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          size={16}
          style={{
            transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.2s ease',
            color: 'var(--text-muted)',
            flexShrink: 0
          }}
        />
      </button>

      {isOpen && (
        <div style={styles.customSelectMenu}>
          <div
            onClick={() => {
              onChange('');
              setIsOpen(false);
            }}
            style={styles.customSelectOption}
          >
            {placeholder}
          </div>
          {options.map((opt) => (
            <div
              key={opt.value}
              onClick={() => {
                onChange(opt.value);
                setIsOpen(false);
              }}
              style={styles.customSelectOption}
            >
              {opt.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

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
  refreshCart
}) => {
  const navigate = useNavigate();
  const leftColumnRef = useRef<HTMLDivElement>(null);
  const handleWheel = (e: React.WheelEvent) => {
    if (leftColumnRef.current && !leftColumnRef.current.contains(e.target as Node)) {
      leftColumnRef.current.scrollTop += e.deltaY;
    }
  };
  const [remarks, setRemarks] = useState('');
  
  // New address modal states
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [newAddressType, setNewAddressType] = useState<'BILLING' | 'SHIPPING'>('BILLING');
  const [newAddressLine1, setNewAddressLine1] = useState('');
  const [newAddressLine2, setNewAddressLine2] = useState('');
  const [newAddressCity, setNewAddressCity] = useState('');
  const [newAddressState, setNewAddressState] = useState('');
  const [newAddressPostalCode, setNewAddressPostalCode] = useState('');
  const [newAddressCountry, setNewAddressCountry] = useState('India');
  const [newAddressIsDefault, setNewAddressIsDefault] = useState(true);
  const [isSubmittingAddress, setIsSubmittingAddress] = useState(false);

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

  const { showToast } = useToast();

  const handleQuickAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddressLine1 || !newAddressCity || !newAddressCountry) {
      showToast('Please fill in all required fields.', 'error');
      return;
    }
    setIsSubmittingAddress(true);
    try {
      const payload = {
        type: newAddressType,
        address_line1: newAddressLine1,
        address_line2: newAddressLine2,
        city: newAddressCity,
        state: newAddressState,
        postal_code: newAddressPostalCode,
        country: newAddressCountry,
        is_default: newAddressIsDefault
      };
      const success = await createAddress(payload);
      if (success) {
        setShowAddressModal(false);
        showToast('Address saved successfully.', 'success');
        setNewAddressLine1('');
        setNewAddressLine2('');
        setNewAddressCity('');
        setNewAddressState('');
        setNewAddressPostalCode('');
      } else {
        showToast('Failed to save address. Please try again.', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Error creating address.', 'error');
    } finally {
      setIsSubmittingAddress(false);
    }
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
              onClick={() => {
                localStorage.setItem('customer_order_cart', '[]');
                window.dispatchEvent(new Event('customer-cart-update'));
              }} 
              style={styles.emptyCartHeaderBtn}
            >
              <Trash2 size={14} />
              Empty Cart
            </button>
          )}
          <button
            type="button"
            className="cart-refresh-btn"
            onClick={async (e) => {
              e.preventDefault();
              e.stopPropagation();
              if (refreshCart) {
                await refreshCart();
              }
            }}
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
            <div style={styles.loadingCard}>
              <div style={{ display: 'inline-block', animation: 'spin 1s linear infinite' }}>
                <Clock size={40} color="var(--primary)" />
              </div>
              <div style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>Loading cart details...</div>
            </div>
          ) : resolvedDraftLines.length === 0 ? (
            <div style={styles.emptyCartCard}>
              <ShoppingBag size={54} style={{ opacity: 0.15, color: 'var(--text-muted)' }} />
              <div>
                <h3 style={styles.asideTitle}>Your Order Cart is Empty</h3>
                <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>Add some products from the catalogue to place an order.</p>
              </div>
              <button
                onClick={() => navigate('/catalog')}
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
                <CustomSelect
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
                <CustomSelect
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
      {showAddressModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalCard}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <h3 style={{ ...styles.asideTitle, margin: 0 }}>Quick Add Address</h3>
              <button 
                onClick={() => setShowAddressModal(false)}
                style={{ background: 'transparent', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: 'var(--text-muted)', lineHeight: 1 }}
              >
                &times;
              </button>
            </div>
            <form onSubmit={handleQuickAddAddress} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ ...styles.addressLabel, display: 'block', marginBottom: '0.35rem' }}>Address Type</label>
                <CustomSelect
                  value={newAddressType}
                  onChange={(val) => setNewAddressType(val as any)}
                  placeholder="-- Select Address Type --"
                  options={[
                    { value: 'BILLING', label: 'Billing Address' },
                    { value: 'SHIPPING', label: 'Shipping Address' },
                    { value: 'OFFICE', label: 'Office Address' },
                    { value: 'WAREHOUSE', label: 'Warehouse Address' }
                  ]}
                />
              </div>

              <div>
                <label style={{ ...styles.addressLabel, display: 'block', marginBottom: '0.35rem' }}>Address Line 1 *</label>
                <input 
                  type="text" 
                  required 
                  value={newAddressLine1} 
                  onChange={e => setNewAddressLine1(e.target.value)}
                  placeholder="Street, Company name, c/o"
                  style={styles.modalInput}
                />
              </div>

              <div>
                <label style={{ ...styles.addressLabel, display: 'block', marginBottom: '0.35rem' }}>Address Line 2</label>
                <input 
                  type="text" 
                  value={newAddressLine2} 
                  onChange={e => setNewAddressLine2(e.target.value)}
                  placeholder="Apartment, suite, unit, building, floor"
                  style={styles.modalInput}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ ...styles.addressLabel, display: 'block', marginBottom: '0.35rem' }}>City *</label>
                  <input 
                    type="text" 
                    required 
                    value={newAddressCity} 
                    onChange={e => setNewAddressCity(e.target.value)}
                    style={styles.modalInput}
                  />
                </div>
                <div>
                  <label style={{ ...styles.addressLabel, display: 'block', marginBottom: '0.35rem' }}>State</label>
                  <input 
                    type="text" 
                    value={newAddressState} 
                    onChange={e => setNewAddressState(e.target.value)}
                    style={styles.modalInput}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ ...styles.addressLabel, display: 'block', marginBottom: '0.35rem' }}>Postal Code</label>
                  <input 
                    type="text" 
                    value={newAddressPostalCode} 
                    onChange={e => setNewAddressPostalCode(e.target.value)}
                    style={styles.modalInput}
                  />
                </div>
                <div>
                  <label style={{ ...styles.addressLabel, display: 'block', marginBottom: '0.35rem' }}>Country *</label>
                  <input 
                    type="text" 
                    required 
                    value={newAddressCountry} 
                    onChange={e => setNewAddressCountry(e.target.value)}
                    style={styles.modalInput}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.25rem' }}>
                <input 
                  type="checkbox" 
                  id="is_default"
                  checked={newAddressIsDefault}
                  onChange={e => setNewAddressIsDefault(e.target.checked)}
                  style={{ width: '16px', height: '16px' }}
                />
                <label htmlFor="is_default" style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Set as default address</label>
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <button 
                  type="button" 
                  onClick={() => setShowAddressModal(false)}
                  style={styles.modalCancelBtn}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={isSubmittingAddress}
                  style={{
                    ...styles.modalSubmitBtn,
                    cursor: isSubmittingAddress ? 'not-allowed' : 'pointer',
                    opacity: isSubmittingAddress ? 0.7 : 1,
                  }}
                >
                  {isSubmittingAddress ? 'Saving...' : 'Save Address'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
