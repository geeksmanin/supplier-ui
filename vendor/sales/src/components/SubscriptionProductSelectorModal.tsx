import React, { useState, useEffect, useCallback } from 'react';
import { apiClient, useToast, Button, Select } from '@geeksman/core-ui';
import { Package, Sparkles, X } from 'lucide-react';

export interface SubscriptionSelectorResult {
  productId: string;
  variantId: string;
  productName: string;
  variantName: string;
  licenseNumber: string;
  durationMonths: number;
  unitPrice: number;
  quantity: number;
  totalPrice: number;
  resources: Array<{
    variant_id: string;
    resource_type: string;
    display_name: string;
    included_quantity: number;
    purchased_headroom: number;
    active_quantity: number;
    addon_purchase_rate: number;
    addon_renewal_rate: number;
  }>;
}

export interface SubscriptionProductSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (result: SubscriptionSelectorResult) => void;
  initialProductId?: string;
  initialVariantId?: string;
}

export const SubscriptionProductSelectorModal: React.FC<SubscriptionProductSelectorModalProps> = ({
  isOpen,
  onClose,
  onSelect,
  initialProductId,
  initialVariantId,
}) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState<any[]>([]);
  const [selectedProductId, setSelectedProductId] = useState<string>(initialProductId || '');
  const [selectedVariantId, setSelectedVariantId] = useState<string>(initialVariantId || '');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [durationMonths, setDurationMonths] = useState(12);
  const [unitPrice, setUnitPrice] = useState(0);
  const [quantity, setQuantity] = useState(1);

  // Resource capacity allocations
  const [resources] = useState<Array<{
    variant_id: string;
    resource_type: string;
    display_name: string;
    included_quantity: number;
    purchased_headroom: number;
    active_quantity: number;
    addon_purchase_rate: number;
    addon_renewal_rate: number;
  }>>([]);

  const handleGenerateLicense = useCallback(() => {
    const randomHex = Math.random().toString(36).substring(2, 6).toUpperCase();
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    setLicenseNumber(`LIC-SUB-${randomHex}-${randomNum}`);
  }, []);

  // Fetch subscription products on open
  useEffect(() => {
    if (!isOpen) return;

    if (!licenseNumber) {
      handleGenerateLicense();
    }

    const fetchSubscriptionProducts = async () => {
      setLoading(true);
      try {
        const res = await apiClient.get('/catalogue/products', { params: { product_type: 'subscription', limit: 50 } });
        const list = res.data?.data || res.data || [];
        setProducts(list);

        if (list.length > 0 && !selectedProductId) {
          const first = list[0];
          setSelectedProductId(String(first.id));
          const vars = first.variants || first.Variants || [];
          if (vars.length > 0) {
            setSelectedVariantId(String(vars[0].id));
            setUnitPrice(Number(vars[0].retail_price || vars[0].selling_price || first.retail_price || 0));
          } else {
            setSelectedVariantId(String(first.id));
            setUnitPrice(Number(first.retail_price || first.selling_price || 0));
          }
        }
      } catch (err) {
        showToast('Failed to load subscription catalog', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchSubscriptionProducts();
  }, [isOpen, handleGenerateLicense, selectedProductId, showToast, licenseNumber]);

  // Handle product change
  const handleProductChange = (prodId: string) => {
    setSelectedProductId(prodId);
    const prod = products.find(p => String(p.id) === String(prodId));
    if (prod) {
      const vars = prod.variants || prod.Variants || [];
      if (vars.length > 0) {
        const v = vars[0];
        setSelectedVariantId(String(v.id));
        setUnitPrice(Number(v.retail_price || v.selling_price || prod.retail_price || 0));
      } else {
        setSelectedVariantId(String(prod.id));
        setUnitPrice(Number(prod.retail_price || prod.selling_price || 0));
      }
    }
  };

  // Handle variant / edition change
  const handleVariantChange = (varId: string) => {
    setSelectedVariantId(varId);
    const prod = products.find(p => String(p.id) === String(selectedProductId));
    if (prod) {
      const vars = prod.variants || prod.Variants || [];
      const v = vars.find((x: any) => String(x.id) === String(varId));
      if (v) {
        setUnitPrice(Number(v.retail_price || v.selling_price || prod.retail_price || 0));
      }
    }
  };

  const selectedProduct = products.find(p => String(p.id) === String(selectedProductId));
  const availableVariants = selectedProduct?.variants || selectedProduct?.Variants || [];

  const handleConfirmSelection = () => {
    if (!selectedProductId || !selectedVariantId) {
      showToast('Please select a valid subscription product and edition', 'warning');
      return;
    }

    const prodName = selectedProduct?.name || 'Subscription Product';
    const varObj = availableVariants.find((v: any) => String(v.id) === String(selectedVariantId));
    const varName = varObj?.name || varObj?.label || prodName;

    const totalPrice = unitPrice * quantity * (durationMonths / 12);

    onSelect({
      productId: selectedProductId,
      variantId: selectedVariantId,
      productName: prodName,
      variantName: varName,
      licenseNumber: licenseNumber || `LIC-${Date.now()}`,
      durationMonths,
      unitPrice,
      quantity,
      totalPrice,
      resources
    });

    onClose();
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(15, 23, 42, 0.65)',
      backdropFilter: 'blur(3px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 10050,
      padding: '1rem',
      boxSizing: 'border-box'
    }}>
      <div style={{
        backgroundColor: '#ffffff',
        borderRadius: '16px',
        maxWidth: '620px',
        width: '100%',
        maxHeight: '90vh',
        overflowY: 'auto',
        boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
        border: '1px solid #e2e8f0',
        display: 'flex',
        flexDirection: 'column'
      }}>
        {/* Modal Header */}
        <div style={{
          padding: '1.25rem 1.5rem',
          borderBottom: '1px solid #f1f5f9',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: '#f8fafc'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              boxShadow: '0 4px 10px rgba(37, 99, 235, 0.3)'
            }}>
              <Package size={18} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: '#0f172a' }}>
                Select Subscription Product & Edition
              </h3>
              <p style={{ margin: '2px 0 0', fontSize: '0.75rem', color: '#64748b' }}>
                Configure subscription plan, license keys, duration, and seat allocations
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', padding: '4px' }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Content */}
        <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          
          {/* Subscription Product Picker */}
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 800, color: '#334155', marginBottom: '0.35rem' }}>
              Subscription Product <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <Select
              value={selectedProductId}
              onChange={val => handleProductChange(val)}
              disabled={loading}
              options={products.map(p => ({
                value: p.id,
                label: `${p.name} (${p.code || 'SUB'})`
              }))}
            />
          </div>

          {/* Plan Edition Selector */}
          {availableVariants.length > 0 && (
            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 800, color: '#334155', marginBottom: '0.35rem' }}>
                Plan Edition / Tier <span style={{ color: '#ef4444' }}>*</span>
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '0.5rem' }}>
                {availableVariants.map((v: any) => {
                  const isSelected = String(v.id) === String(selectedVariantId);
                  const price = v.retail_price || v.selling_price || selectedProduct?.retail_price || 0;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => handleVariantChange(String(v.id))}
                      style={{
                        padding: '0.6rem 0.75rem',
                        borderRadius: '10px',
                        border: isSelected ? '2px solid #2563eb' : '1px solid #cbd5e1',
                        backgroundColor: isSelected ? '#eff6ff' : '#ffffff',
                        color: isSelected ? '#1d4ed8' : '#334155',
                        textAlign: 'center',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      <div style={{ fontSize: '0.825rem', fontWeight: 800 }}>{v.name || v.label || 'Standard Edition'}</div>
                      <div style={{ fontSize: '0.75rem', color: isSelected ? '#2563eb' : '#64748b', marginTop: '2px', fontWeight: 700 }}>
                        ₹{Number(price).toLocaleString('en-IN')}/yr
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Duration Presets */}
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 800, color: '#334155', marginBottom: '0.35rem' }}>
              Subscription Duration
            </label>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {[
                { label: '1 Month', months: 1 },
                { label: '3 Months', months: 3 },
                { label: '6 Months', months: 6 },
                { label: '1 Year', months: 12 },
                { label: '2 Years', months: 24 },
                { label: '3 Years', months: 36 }
              ].map(d => (
                <button
                  key={d.months}
                  type="button"
                  onClick={() => setDurationMonths(d.months)}
                  style={{
                    flex: 1,
                    minWidth: '70px',
                    padding: '0.45rem',
                    borderRadius: '8px',
                    border: durationMonths === d.months ? '2px solid #2563eb' : '1px solid #cbd5e1',
                    backgroundColor: durationMonths === d.months ? '#eff6ff' : '#ffffff',
                    color: durationMonths === d.months ? '#1d4ed8' : '#334155',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          {/* Quantity & Unit Price Row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr 1fr', gap: '0.85rem' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                <label style={{ fontSize: '0.78rem', fontWeight: 800, color: '#334155' }}>
                  License Key / Serial
                </label>
                <button
                  type="button"
                  onClick={handleGenerateLicense}
                  style={{ background: 'none', border: 'none', color: '#2563eb', fontSize: '0.65rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '2px' }}
                >
                  <Sparkles size={10} /> Auto
                </button>
              </div>
              <input
                type="text"
                value={licenseNumber}
                onChange={e => setLicenseNumber(e.target.value.toUpperCase())}
                style={{
                  width: '100%',
                  height: '36px',
                  padding: '0 0.65rem',
                  borderRadius: '7px',
                  border: '1px solid #cbd5e1',
                  fontSize: '0.82rem',
                  fontFamily: 'monospace',
                  fontWeight: 700,
                  outline: 'none'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 800, color: '#334155', marginBottom: '0.25rem' }}>
                Licenses (Qty)
              </label>
              <input
                type="number"
                min={1}
                value={quantity}
                onChange={e => setQuantity(Math.max(1, Number(e.target.value)))}
                style={{
                  width: '100%',
                  height: '36px',
                  padding: '0 0.65rem',
                  borderRadius: '7px',
                  border: '1px solid #cbd5e1',
                  fontSize: '0.85rem',
                  fontWeight: 800,
                  outline: 'none'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 800, color: '#334155', marginBottom: '0.25rem' }}>
                Unit Rate (₹/yr)
              </label>
              <input
                type="number"
                value={unitPrice}
                onChange={e => setUnitPrice(Number(e.target.value))}
                style={{
                  width: '100%',
                  height: '36px',
                  padding: '0 0.65rem',
                  borderRadius: '7px',
                  border: '1px solid #cbd5e1',
                  fontSize: '0.85rem',
                  fontWeight: 800,
                  outline: 'none'
                }}
              />
            </div>
          </div>

          {/* Price Calculation Summary */}
          <div style={{
            backgroundColor: '#f8fafc',
            border: '1.5px solid #e2e8f0',
            borderRadius: '10px',
            padding: '0.85rem 1rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div>
              <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Estimated Subtotal ({durationMonths} months):</div>
              <div style={{ fontSize: '1.15rem', fontWeight: 900, color: '#16a34a', marginTop: '2px' }}>
                ₹{Number(unitPrice * quantity * (durationMonths / 12)).toLocaleString('en-IN')}
              </div>
            </div>
            <Button
              variant="primary"
              onClick={handleConfirmSelection}
              style={{ fontWeight: 800, padding: '0.5rem 1.25rem', fontSize: '0.85rem' }}
            >
              Confirm Selection
            </Button>
          </div>

        </div>
      </div>
    </div>
  );
};
