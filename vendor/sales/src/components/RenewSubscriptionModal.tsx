import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { apiClient, useToast, Button } from '@geeksman/core-ui';
import { RefreshCw, X, Award, ShieldCheck, Users, Building, Calculator, Calendar, Check, AlertCircle, Info, Plus, Minus, Tag, TrendingDown } from 'lucide-react';

export interface RenewSubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  subscription: any;
  onSuccess?: (updatedSub: any) => void;
}

export const RenewSubscriptionModal: React.FC<RenewSubscriptionModalProps> = ({
  isOpen,
  onClose,
  subscription,
  onSuccess,
}) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [calculating, setCalculating] = useState(false);
  const [durationMonths, setDurationMonths] = useState(12);
  const [remarks, setRemarks] = useState('Annual Subscription Renewal');
  const [pricingResult, setPricingResult] = useState<any>(null);

  const [showPricingOverride, setShowPricingOverride] = useState(false);
  const [customBaseRenewalPrice, setCustomBaseRenewalPrice] = useState<number>(0);

  useEffect(() => {
    if (isOpen && subscription) {
      setCustomBaseRenewalPrice(Number(subscription.renewal_price || subscription.unit_price || 0));
    }
  }, [isOpen, subscription]);

  // Editable resource desired quantities for this renewal cycle
  const [desiredResources, setDesiredResources] = useState<Array<{
    resource_code: string;
    display_name: string;
    included_qty: number;
    purchased_headroom: number;
    active_qty: number;
    desired_qty: number;
    extra_rate: number;
    renewal_rate: number;
  }>>([]);

  const [catalogueVariant, setCatalogueVariant] = useState<any>(null);
  const [hsnRecord, setHsnRecord] = useState<any>(null);

  // Fetch current catalogue variant rules & HSN rates when modal opens
  useEffect(() => {
    if (!isOpen || !subscription) return;
    const variantId = subscription.product_variant_id || subscription.productVariantId;
    if (!variantId) return;

    apiClient.get(`/catalogue/variants/${variantId}`)
      .then(res => {
        const v = res.data?.data;
        if (v) {
          setCatalogueVariant(v);
          if (v.hsn) {
            apiClient.get(`/catalogue/hsn-reference/${v.hsn}`)
              .then(hsnRes => {
                if (hsnRes.data?.data) setHsnRecord(hsnRes.data.data);
              })
              .catch(() => {});
          }
        }
      })
      .catch(() => {});
  }, [isOpen, subscription]);

  // Initialize resources when modal opens with subscription data
  useEffect(() => {
    if (!isOpen || !subscription) return;

    const subResources = subscription.resources || subscription.Resources || [];
    if (subResources.length > 0) {
      setDesiredResources(subResources.map((r: any) => ({
        resource_code: r.resource_type || r.resource_code || 'USER',
        display_name: r.display_name || r.resource_type || 'User Seats',
        included_qty: Number(r.included_quantity) || 0,
        purchased_headroom: Number(r.purchased_headroom) || 0,
        active_qty: Number(r.active_quantity) || 1,
        desired_qty: Number(r.active_quantity) || 1,
        extra_rate: Number(r.addon_purchase_rate) || 0,
        renewal_rate: Number(r.addon_renewal_rate) || 0,
      })));
    } else {
      const qty = Number(subscription.quantity) || 1;
      setDesiredResources([{
        resource_code: 'USER',
        display_name: 'User Seats',
        included_qty: 1,
        purchased_headroom: Math.max(0, qty - 1),
        active_qty: qty,
        desired_qty: qty,
        extra_rate: 3000,
        renewal_rate: 1000,
      }]);
    }
  }, [isOpen, subscription]);

  // Live pricing recalculation with Current Catalog vs Stored Customer rate comparison
  const calculatePricing = useCallback(async () => {
    if (!subscription || desiredResources.length === 0) return;

    setCalculating(true);
    const catalogBasePrice = Number(catalogueVariant?.price || catalogueVariant?.sale_price || 0);
    const catalogRenewalPrice = Number(catalogueVariant?.subscription_rule?.base_renewal_price || catalogBasePrice);
    const currentResourceRates = (catalogueVariant?.subscription_rule?.resource_rules || []).map((cr: any) => ({
      resource_type: (cr.resource_type || cr.resource_code || 'USER').trim().toUpperCase(),
      addon_purchase_rate: Number(cr.addon_purchase_rate ?? cr.extra_purchase_rate ?? 0),
      addon_renewal_rate: Number(cr.addon_renewal_rate ?? cr.renewal_rate ?? 0),
    }));

    try {
      const payload = {
        duration_months: durationMonths,
        current_base_price: catalogBasePrice,
        current_renewal_price: catalogRenewalPrice,
        current_resource_rates: currentResourceRates,
        renewal_price: customBaseRenewalPrice,
        resources: desiredResources.map(r => ({
          resource_code: r.resource_code,
          resource_type: r.resource_code,
          desired_qty: r.desired_qty,
          addon_renewal_rate: r.renewal_rate,
          addon_purchase_rate: r.extra_rate
        }))
      };

      const res = await apiClient.post(`/sales/subscriptions/${subscription.id}/renewal-pricing`, payload);
      if (res.data?.data) {
        setPricingResult(res.data.data);
        return;
      }
    } catch (err) {
      console.warn('Backend renewal-pricing quote endpoint error, using local comparative calculation:', err);
    } finally {
      setCalculating(false);
    }

    // Fallback local estimation with full comparative fields
    const storedBase = customBaseRenewalPrice > 0
      ? customBaseRenewalPrice
      : Number(subscription.renewal_price || subscription.unit_price || 5000);
    const currentBase = catalogRenewalPrice > 0 ? catalogRenewalPrice : storedBase;
    let storedAddonSubtotal = 0;
    let currentAddonSubtotal = 0;

    const resList = desiredResources.map(r => {
      const extraNeeded = Math.max(0, r.desired_qty - r.included_qty);
      const prevHeadroom = r.purchased_headroom;
      let renewed = 0;
      let newlyPurchased = 0;
      if (extraNeeded <= prevHeadroom) {
        renewed = extraNeeded;
      } else {
        renewed = prevHeadroom;
        newlyPurchased = extraNeeded - prevHeadroom;
      }

      const storedRenRate = Number(r.renewal_rate || 0);
      const storedPurRate = Number(r.extra_rate || 0);

      const matchedRule = (catalogueVariant?.subscription_rule?.resource_rules || []).find(
        (cr: any) => (cr.resource_type || cr.resource_code || '').trim().toUpperCase() === r.resource_code.trim().toUpperCase()
      );
      const currentRenRate = matchedRule ? Number(matchedRule.addon_renewal_rate ?? matchedRule.renewal_rate ?? storedRenRate) : storedRenRate;
      const currentPurRate = matchedRule ? Number(matchedRule.addon_purchase_rate ?? matchedRule.extra_purchase_rate ?? storedPurRate) : storedPurRate;

      const lineTotal = (renewed * storedRenRate) + (newlyPurchased * storedPurRate);
      const currentLineTotal = (renewed * currentRenRate) + (newlyPurchased * currentPurRate);

      storedAddonSubtotal += lineTotal;
      currentAddonSubtotal += currentLineTotal;

      return {
        resource_type: r.resource_code,
        display_name: r.display_name,
        included_quantity: r.included_qty,
        active_quantity: r.active_qty,
        desired_quantity: r.desired_qty,
        purchased_headroom: prevHeadroom,
        renewed_addons: renewed,
        newly_purchased_addons: newlyPurchased,
        current_purchase_rate: currentPurRate,
        current_renewal_rate: currentRenRate,
        stored_purchase_rate: storedPurRate,
        stored_renewal_rate: storedRenRate,
        applied_rate: storedRenRate,
        line_total: lineTotal,
        current_line_total: currentLineTotal
      };
    });

    const storedSubtotal = storedBase + storedAddonSubtotal;
    const currentSubtotal = currentBase + currentAddonSubtotal;
    const taxRate = 18.0;
    const taxAmount = (storedSubtotal * taxRate) / 100;
    const totalAmount = storedSubtotal + taxAmount;
    const currentTotalAmount = currentSubtotal + ((currentSubtotal * taxRate) / 100);
    const savings = Math.max(0, currentTotalAmount - totalAmount);

    setPricingResult({
      subscription_id: subscription.id,
      duration_months: durationMonths,
      current_base_price: currentBase,
      stored_base_price: storedBase,
      applied_base_price: storedBase,
      resources: resList,
      current_subtotal: currentSubtotal,
      stored_subtotal: storedSubtotal,
      applied_subtotal: storedSubtotal,
      tax_rate: taxRate,
      tax_amount: taxAmount,
      total_amount: totalAmount,
      current_total_amount: currentTotalAmount,
      savings
    });
  }, [subscription, desiredResources, durationMonths, catalogueVariant, customBaseRenewalPrice]);

  useEffect(() => {
    if (isOpen && desiredResources.length > 0) {
      calculatePricing();
    }
  }, [isOpen, desiredResources, calculatePricing]);

  const handleStep = (code: string, delta: number) => {
    setDesiredResources(prev => prev.map(r => {
      if (r.resource_code !== code) return r;
      const minQty = r.included_qty > 0 ? r.included_qty : 1;
      const maxCap = r.included_qty + r.purchased_headroom + 20; // Allow re-expansion or adding
      const nextQty = Math.max(minQty, Math.min(maxCap, r.desired_qty + delta));
      return { ...r, desired_qty: nextQty };
    }));
  };

  const handleUpdateResourceRate = (code: string, field: 'renewal_rate' | 'extra_rate', val: number) => {
    setDesiredResources(prev => prev.map(r => {
      if (r.resource_code !== code) return r;
      return { ...r, [field]: val };
    }));
  };

  const handleRenew = async () => {
    if (!subscription?.id) return;

    setLoading(true);
    try {
      const payload = {
        duration_months: durationMonths,
        renewal_price: customBaseRenewalPrice,
        resources: desiredResources.map(r => ({
          resource_code: r.resource_code,
          desired_qty: r.desired_qty,
          addon_renewal_rate: r.renewal_rate,
          addon_purchase_rate: r.extra_rate
        })),
        remarks: remarks || 'Subscription renewed'
      };

      const res = await apiClient.post(`/sales/subscriptions/${subscription.id}/renew`, payload);
      showToast('Subscription renewed successfully!', 'success');
      if (onSuccess) {
        onSuccess(res.data?.data);
      }
      onClose();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to renew subscription', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !subscription) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(15, 23, 42, 0.65)',
      backdropFilter: 'blur(3px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1050,
      padding: '1rem',
      boxSizing: 'border-box'
    }}>
      <div style={{
        backgroundColor: '#ffffff',
        borderRadius: '16px',
        maxWidth: '560px',
        width: '100%',
        maxHeight: '90vh',
        overflowY: 'auto',
        boxShadow: '0 20px 40px rgba(0, 0, 0, 0.2)',
        border: '1px solid #e2e8f0',
        display: 'flex',
        flexDirection: 'column'
      }}>
        {/* Header */}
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
              backgroundColor: 'rgba(37, 99, 235, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#2563eb'
            }}>
              <RefreshCw size={18} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: '#0f172a' }}>
                Renew Subscription Contract
              </h3>
              <p style={{ margin: '2px 0 0', fontSize: '0.75rem', color: '#64748b' }}>
                {subscription.subscription_name || 'Active License'} • <span style={{ fontFamily: 'monospace' }}>{subscription.license_number}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: '#64748b',
              padding: '4px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Content Body */}
        <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

          {/* Marg Headroom Memory Info Callout */}
          <div style={{
            backgroundColor: '#eff6ff',
            border: '1px solid #bfdbfe',
            borderRadius: '10px',
            padding: '0.85rem 1rem',
            display: 'flex',
            gap: '10px',
            fontSize: '0.78rem',
            color: '#1e40af'
          }}>
            <Info size={18} style={{ flexShrink: 0, marginTop: '2px', color: '#2563eb' }} />
            <div>
              <strong style={{ display: 'block', marginBottom: '3px' }}>Marg ERP Headroom Protection</strong>
              If you downsize seats for this renewal year, previously purchased extra user seats are permanently preserved in your license headroom. You can re-activate them anytime at the economical renewal fee (₹1,000/seat) instead of the initial purchase price!
            </div>
          </div>

          {/* Resource Quota Steppers */}
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 800, color: '#334155', marginBottom: '0.6rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Renewal Seat & Quota Allocation
            </label>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {desiredResources.map(r => {
                const totalHeadroomSeats = r.included_qty + r.purchased_headroom;
                const isDownsized = r.desired_qty < totalHeadroomSeats;
                const dormantSeats = Math.max(0, totalHeadroomSeats - r.desired_qty);

                return (
                  <div
                    key={r.resource_code}
                    style={{
                      border: '1px solid #e2e8f0',
                      borderRadius: '10px',
                      padding: '0.85rem 1rem',
                      backgroundColor: '#ffffff',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.5rem'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div>
                        <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#0f172a' }}>
                          {r.display_name}
                        </span>
                        <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
                          Capacity: {totalHeadroomSeats} seats ({r.included_qty} included + {r.purchased_headroom} extra in headroom)
                        </div>
                      </div>

                      {/* Stepper */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <button
                          type="button"
                          onClick={() => handleStep(r.resource_code, -1)}
                          disabled={r.desired_qty <= r.included_qty}
                          style={{
                            width: '28px',
                            height: '28px',
                            borderRadius: '6px',
                            border: '1px solid #cbd5e1',
                            backgroundColor: '#ffffff',
                            cursor: r.desired_qty <= r.included_qty ? 'not-allowed' : 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#334155'
                          }}
                        >
                          <Minus size={14} />
                        </button>

                        <span style={{ minWidth: '28px', textAlign: 'center', fontSize: '0.95rem', fontWeight: 900, color: '#0f172a' }}>
                          {r.desired_qty}
                        </span>

                        <button
                          type="button"
                          onClick={() => handleStep(r.resource_code, 1)}
                          style={{
                            width: '28px',
                            height: '28px',
                            borderRadius: '6px',
                            border: '1px solid #cbd5e1',
                            backgroundColor: '#ffffff',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#334155'
                          }}
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>

                    {isDownsized && (
                      <div style={{ fontSize: '0.72rem', color: '#b45309', backgroundColor: '#fef3c7', padding: '3px 8px', borderRadius: '4px', fontWeight: 700 }}>
                        ⚠️ Downsizing: {dormantSeats} seat{dormantSeats === 1 ? '' : 's'} will remain dormant in headroom (saved renewal cost)
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Renewal Duration */}
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 800, color: '#334155', marginBottom: '0.4rem' }}>
              Renewal Duration
            </label>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              {[12, 24, 36].map(m => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setDurationMonths(m)}
                  style={{
                    flex: 1,
                    padding: '0.5rem',
                    borderRadius: '8px',
                    border: durationMonths === m ? '2px solid #2563eb' : '1px solid #cbd5e1',
                    backgroundColor: durationMonths === m ? '#eff6ff' : '#ffffff',
                    color: durationMonths === m ? '#1d4ed8' : '#334155',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  {m / 12} Year{m > 12 ? 's' : ''} ({m} mo)
                </button>
              ))}
            </div>
          </div>

          {/* Custom Renewal Pricing Override Card */}
          <div style={{
            border: '1px dashed #93c5fd',
            borderRadius: '12px',
            backgroundColor: showPricingOverride ? '#f0f9ff' : '#fafafa',
            padding: '0.85rem 1rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.75rem'
          }}>
            <div
              onClick={() => setShowPricingOverride(!showPricingOverride)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Tag size={16} color="#0284c7" />
                <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#0369a1' }}>
                  Custom Renewal Pricing (Admin Rate Override)
                </span>
              </div>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#0284c7' }}>
                {showPricingOverride ? 'Collapse ▲' : '+ Edit Pricing ▼'}
              </span>
            </div>

            {showPricingOverride && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.25rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#334155', marginBottom: '0.35rem' }}>
                    Base Plan Renewal Rate (Annual ₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={customBaseRenewalPrice}
                    onChange={(e) => setCustomBaseRenewalPrice(Number(e.target.value))}
                    style={{
                      width: '100%',
                      padding: '0.45rem 0.75rem',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      fontSize: '0.85rem',
                      fontWeight: 700,
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                {desiredResources.map(r => (
                  <div key={r.resource_code} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', backgroundColor: '#ffffff', padding: '0.5rem 0.75rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 700, color: '#475569' }}>
                        {r.display_name} Renewal Rate (₹/seat)
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={r.renewal_rate}
                        onChange={(e) => handleUpdateResourceRate(r.resource_code, 'renewal_rate', Number(e.target.value))}
                        style={{
                          width: '100%',
                          padding: '0.35rem 0.5rem',
                          borderRadius: '6px',
                          border: '1px solid #cbd5e1',
                          fontSize: '0.8rem',
                          boxSizing: 'border-box'
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 700, color: '#475569' }}>
                        {r.display_name} Addon Purchase Rate (₹/seat)
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={r.extra_rate}
                        onChange={(e) => handleUpdateResourceRate(r.resource_code, 'extra_rate', Number(e.target.value))}
                        style={{
                          width: '100%',
                          padding: '0.35rem 0.5rem',
                          borderRadius: '6px',
                          border: '1px solid #cbd5e1',
                          fontSize: '0.8rem',
                          boxSizing: 'border-box'
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Rate Comparison Box: Current Catalog vs Stored Customer Price */}
          {pricingResult && (
            <div style={{
              backgroundColor: '#f8fafc',
              borderRadius: '12px',
              border: '1.5px solid #dbeafe',
              overflow: 'hidden'
            }}>
              <div style={{
                padding: '0.65rem 1rem',
                backgroundColor: '#eff6ff',
                borderBottom: '1px solid #bfdbfe',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Tag size={15} color="#2563eb" />
                  <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#1e3a8a' }}>
                    Rate Comparison: Current Catalog vs Stored Price
                  </span>
                </div>
                {pricingResult.savings > 0 ? (
                  <span style={{
                    fontSize: '0.72rem',
                    fontWeight: 800,
                    backgroundColor: '#dcfce7',
                    color: '#15803d',
                    padding: '2px 8px',
                    borderRadius: '12px',
                    border: '1px solid #86efac'
                  }}>
                    Customer Saves ₹{Number(pricingResult.savings).toLocaleString('en-IN')}
                  </span>
                ) : (
                  <span style={{
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    backgroundColor: '#f1f5f9',
                    color: '#475569',
                    padding: '2px 8px',
                    borderRadius: '12px'
                  }}>
                    Contract Rates Active
                  </span>
                )}
              </div>

              {/* Comparison Table */}
              <div style={{ padding: '0.75rem 1rem' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.78rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '1.5px solid #e2e8f0', textAlign: 'left', color: '#64748b', fontSize: '0.7rem' }}>
                      <th style={{ padding: '0.35rem 0' }}>Plan / Resource</th>
                      <th style={{ padding: '0.35rem 0.5rem', textAlign: 'right' }}>Current Price</th>
                      <th style={{ padding: '0.35rem 0.5rem', textAlign: 'right' }}>Stored Price</th>
                      <th style={{ padding: '0.35rem 0', textAlign: 'right', color: '#16a34a' }}>Applied Rate</th>
                    </tr>
                  </thead>
                  <tbody>
                    {/* Base Plan Row */}
                    <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '0.5rem 0', fontWeight: 700, color: '#0f172a' }}>
                        Base Contract (Annual)
                      </td>
                      <td style={{ padding: '0.5rem 0.5rem', textAlign: 'right', color: '#64748b' }}>
                        ₹{Number(pricingResult.current_base_price || pricingResult.base_renewal_price || 0).toLocaleString('en-IN')}
                      </td>
                      <td style={{ padding: '0.5rem 0.5rem', textAlign: 'right', fontWeight: 700, color: '#0f172a' }}>
                        ₹{Number(pricingResult.stored_base_price || pricingResult.base_renewal_price || 0).toLocaleString('en-IN')}
                      </td>
                      <td style={{ padding: '0.5rem 0', textAlign: 'right', fontWeight: 800, color: '#16a34a' }}>
                        ₹{Number(pricingResult.applied_base_price || pricingResult.stored_base_price || pricingResult.base_renewal_price || 0).toLocaleString('en-IN')}
                      </td>
                    </tr>

                    {/* Resources Rows */}
                    {((pricingResult.resources && pricingResult.resources.length > 0) ? pricingResult.resources : desiredResources).map((r: any) => {
                      const name = r.display_name || r.resource_type || r.resource_code || 'Resource';
                      const desired = r.desired_quantity || r.desired_qty || 0;
                      const currentRate = r.current_renewal_rate || r.renewal_rate || 0;
                      const storedRate = r.stored_renewal_rate || r.renewal_rate || 0;
                      const appliedRate = r.applied_rate || storedRate;

                      return (
                        <tr key={r.resource_type || r.resource_code} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '0.45rem 0', color: '#334155' }}>
                            <span style={{ fontWeight: 600 }}>{name}</span>
                            <span style={{ fontSize: '0.7rem', color: '#94a3b8', marginLeft: '4px' }}>
                              ({desired} seat{desired !== 1 ? 's' : ''})
                            </span>
                          </td>
                          <td style={{ padding: '0.45rem 0.5rem', textAlign: 'right', color: '#64748b' }}>
                            ₹{Number(currentRate).toLocaleString('en-IN')}/seat
                          </td>
                          <td style={{ padding: '0.45rem 0.5rem', textAlign: 'right', fontWeight: 700, color: '#0f172a' }}>
                            ₹{Number(storedRate).toLocaleString('en-IN')}/seat
                          </td>
                          <td style={{ padding: '0.45rem 0', textAlign: 'right', fontWeight: 800, color: '#16a34a' }}>
                            ₹{Number(appliedRate).toLocaleString('en-IN')}/seat
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Summary Totals Bar */}
              <div style={{
                backgroundColor: '#ffffff',
                borderTop: '1px solid #e2e8f0',
                padding: '0.85rem 1rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.35rem',
                fontSize: '0.8rem'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b' }}>
                  <span>Current Catalog Total (Standard):</span>
                  <span style={{ textDecoration: pricingResult.savings > 0 ? 'line-through' : 'none' }}>
                    ₹{Number(pricingResult.current_total_amount || pricingResult.current_subtotal || pricingResult.subtotal || 0).toLocaleString('en-IN')}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#475569' }}>
                  <span>Stored Custom Subtotal:</span>
                  <span style={{ fontWeight: 700, color: '#1e293b' }}>
                    ₹{Number(pricingResult.applied_subtotal || pricingResult.stored_subtotal || pricingResult.subtotal || 0).toLocaleString('en-IN')}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#475569' }}>
                  <span>GST ({pricingResult.tax_rate || 18}%):</span>
                  <span style={{ fontWeight: 700, color: '#1e293b' }}>
                    ₹{Number(pricingResult.tax_amount || 0).toLocaleString('en-IN')}
                  </span>
                </div>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  paddingTop: '6px',
                  borderTop: '1.5px solid #cbd5e1',
                  marginTop: '2px',
                  alignItems: 'baseline'
                }}>
                  <span style={{ fontSize: '0.92rem', fontWeight: 900, color: '#0f172a' }}>
                    Total Renewal Payable:
                  </span>
                  <span style={{ fontSize: '1.2rem', fontWeight: 900, color: '#16a34a' }}>
                    ₹{Number(pricingResult.total_amount || 0).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Action Footer */}
        <div style={{
          padding: '1rem 1.5rem',
          borderTop: '1px solid #f1f5f9',
          display: 'flex',
          justifyContent: 'flex-end',
          gap: '0.75rem',
          backgroundColor: '#f8fafc',
          borderBottomLeftRadius: '16px',
          borderBottomRightRadius: '16px'
        }}>
          <Button
            variant="secondary"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </Button>

          <Button
            variant="primary"
            onClick={handleRenew}
            disabled={loading}
            style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            {loading ? <RefreshCw size={14} className="animate-spin" /> : <ShieldCheck size={14} />}
            {loading ? 'Renewing...' : 'Confirm & Renew License'}
          </Button>
        </div>
      </div>
    </div>
  );
};
