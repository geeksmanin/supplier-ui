import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { apiClient, Select, SelectOption } from '@geeksman/core-ui';
import { Award, Users, Building, Calculator, RefreshCw, Plus, Minus } from 'lucide-react';

export interface ResourceRuleItem {
  resource_code: string;
  resource_type?: string;
  display_name: string;
  included_quantity: number;
  max_allowed?: number;
  max_quantity?: number;
  addon_purchase_rate: number;
  addon_renewal_rate: number;
  extra_purchase_rate?: number;
  renewal_rate?: number;
}

export interface SubscriptionRuleData {
  base_renewal_price: number;
  billing_interval: string;
  resource_rules: ResourceRuleItem[];
}

export interface EditionVariant {
  id: string;
  productId: string;
  name: string;
  label: string;
  sku: string;
  price: number;
  sale_price?: number;
  product_type: string;
  subscription_rule?: SubscriptionRuleData;
  product_name?: string;
  variant_name?: string;
  brand_name?: string;
}

export interface SelectedResourceConfig {
  resource_type: string;
  display_name: string;
  included_quantity: number;
  purchased_headroom: number;
  active_quantity: number;
  addon_purchase_rate: number;
  addon_renewal_rate: number;
}

export interface PlanEditionSelectorProps {
  variants: EditionVariant[];
  selectedVariantId: string;
  onSelectVariant: (variantId: string, variant: EditionVariant) => void;
  resources: SelectedResourceConfig[];
  onChangeResources: (resources: SelectedResourceConfig[]) => void;
  onPriceCalculated?: (pricing: any) => void;
  disabled?: boolean;
  hidePricingSummary?: boolean;
}

export const PlanEditionSelector: React.FC<PlanEditionSelectorProps> = ({
  variants,
  selectedVariantId,
  onSelectVariant,
  resources,
  onChangeResources,
  onPriceCalculated,
  disabled = false,
  hidePricingSummary = false,
}) => {
  // Filter subscription-type variants
  const subscriptionVariants = useMemo(() => {
    return variants.filter(v => !v.product_type || v.product_type === 'subscription');
  }, [variants]);

  // Options for custom Select dropdown
  const variantOptions: SelectOption[] = useMemo(() => {
    return subscriptionVariants.map(v => {
      // 1. If v.label exists and doesn't contain raw "[SKU:", use it
      if (v.label && !v.label.includes('[SKU:')) {
        return {
          label: v.label,
          value: String(v.id),
          meta: v as any
        };
      }

      // 2. Otherwise assemble standard: Product Name | Variant Name | Brand | Sale Price (NO SKU CODE)
      const parts: string[] = [];
      const prodName = (v.product_name || v.name || '').trim();
      if (prodName) parts.push(prodName);

      const varName = (v.variant_name || '').trim();
      if (varName && varName.toLowerCase() !== prodName.toLowerCase()) {
        parts.push(varName);
      }

      const brand = (v.brand_name || '').trim();
      if (brand && brand.toLowerCase() !== prodName.toLowerCase() && (!varName || brand.toLowerCase() !== varName.toLowerCase())) {
        parts.push(brand);
      }

      const priceVal = v.sale_price ?? v.price ?? 0;
      if (priceVal > 0) {
        parts.push(`₹${Number(priceVal).toLocaleString('en-IN')}/yr`);
      }

      const finalLabel = parts.length > 0 ? parts.join(' | ') : (v.name || 'Subscription Variant');

      return {
        label: finalLabel,
        value: String(v.id),
        meta: v as any
      };
    });
  }, [subscriptionVariants]);

  // Find currently selected variant object
  const activeVariant = useMemo(() => {
    return subscriptionVariants.find(v => String(v.id) === String(selectedVariantId));
  }, [subscriptionVariants, selectedVariantId]);

  // Auto-select first subscription variant if none selected yet
  useEffect(() => {
    if (!selectedVariantId && subscriptionVariants.length > 0) {
      const first = subscriptionVariants[0];
      onSelectVariant(first.id, first);
    }
  }, [subscriptionVariants, selectedVariantId, onSelectVariant]);

  // Track active variant ID to avoid resetting resources when stepping quantities
  const prevVariantIdRef = React.useRef<string | null>(null);

  // When variant changes, initialize resource quantities with included rules
  useEffect(() => {
    if (!activeVariant) return;

    const variantIdStr = String(activeVariant.id);
    const variantChanged = prevVariantIdRef.current !== null && prevVariantIdRef.current !== variantIdStr;
    prevVariantIdRef.current = variantIdStr;

    const rules = activeVariant.subscription_rule?.resource_rules || [];
    if (rules.length === 0) return;

    const needsInit = resources.length === 0 || variantChanged;

    if (needsInit) {
      const initialResources: SelectedResourceConfig[] = rules.map(r => {
        const code = (r.resource_type || r.resource_code || 'USER').trim().toUpperCase();
        const inc = Number(r.included_quantity) || 0;
        return {
          resource_type: code,
          display_name: r.display_name || (code === 'USER' ? 'Users' : code === 'COMPANY' ? 'Companies' : code),
          included_quantity: inc,
          purchased_headroom: 0,
          active_quantity: inc > 0 ? inc : 1,
          addon_purchase_rate: Number(r.addon_purchase_rate ?? r.extra_purchase_rate ?? 0),
          addon_renewal_rate: Number(r.addon_renewal_rate ?? r.renewal_rate ?? 0),
        };
      });
      onChangeResources(initialResources);
    }
  }, [activeVariant]);

  // Pure 100% synchronous client-side pricing calculation (0ms latency, zero network calls)
  const pricingResult: any = useMemo(() => {
    if (!activeVariant) return null;

    const basePrice = Number(activeVariant.sale_price ?? activeVariant.price ?? 0);
    let addonSubtotal = 0;

    const breakdown = resources.map(r => {
      const extra = Math.max(0, (r.active_quantity || r.included_quantity) - (r.included_quantity || 0));
      const rate = Number(r.addon_purchase_rate || 0);
      const lineTotal = extra * rate;
      addonSubtotal += lineTotal;

      return {
        resource_type: r.resource_type,
        display_name: r.display_name,
        included_quantity: r.included_quantity,
        desired_quantity: r.active_quantity || r.included_quantity,
        newly_purchased_addons: extra,
        addon_purchase_rate: rate,
        addon_renewal_rate: Number(r.addon_renewal_rate || 0),
        line_total: lineTotal
      };
    });

    const taxableAmount = basePrice + addonSubtotal;
    const taxRate = 18.0;
    const taxAmount = (taxableAmount * taxRate) / 100;
    const totalAmount = taxableAmount + taxAmount;

    return {
      is_renewal: false,
      base_amount: basePrice,
      addons_amount: addonSubtotal,
      taxable_amount: taxableAmount,
      tax_rate: taxRate,
      tax_amount: taxAmount,
      total_amount: totalAmount,
      breakdown
    };
  }, [activeVariant, resources]);

  // Sync pricing result to parent component when pricingResult changes
  useEffect(() => {
    if (pricingResult && onPriceCalculated) {
      onPriceCalculated(pricingResult);
    }
  }, [pricingResult, onPriceCalculated]);

  // Helper to find rule matching resource type or code
  const findResourceRule = (rules: ResourceRuleItem[] | undefined, resourceTypeOrCode: string) => {
    if (!rules || !Array.isArray(rules) || !resourceTypeOrCode) return undefined;
    const target = resourceTypeOrCode.trim().toUpperCase();
    return rules.find(r => {
      const code = (r.resource_code || r.resource_type || '').trim().toUpperCase();
      return code === target;
    });
  };

  // Helper to extract maximum allowed quantity from rule object
  const getRuleMaxLimit = (rule: ResourceRuleItem | undefined): number => {
    if (!rule) return 999;
    const val = rule.max_allowed ?? rule.max_quantity ?? (rule as any).maxQuantity ?? (rule as any).max_limit ?? (rule as any).max;
    const num = Number(val);
    return (!isNaN(num) && num > 0) ? num : 999;
  };

  // Stepper handlers
  const handleQuantityStep = (resourceCode: string, delta: number) => {
    if (disabled) return;
    const targetCode = (resourceCode || '').trim().toUpperCase();

    onChangeResources(resources.map(r => {
      const currentCode = (r.resource_type || '').trim().toUpperCase();
      if (currentCode !== targetCode) return r;

      const rule = findResourceRule(activeVariant?.subscription_rule?.resource_rules, resourceCode);
      const minQty = r.included_quantity > 0 ? r.included_quantity : 1;
      const maxQty = getRuleMaxLimit(rule);

      const newQty = Math.min(maxQty, Math.max(minQty, r.active_quantity + delta));
      return {
        ...r,
        active_quantity: newQty,
        purchased_headroom: Math.max(0, newQty - r.included_quantity)
      };
    }));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
      {/* Subscription Variant Select Dropdown */}
      <div>
        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#334155', marginBottom: '0.4rem' }}>
          Subscription Product Variant / Plan <span style={{ color: '#ef4444' }}>*</span>
        </label>
        <Select
          options={variantOptions}
          value={selectedVariantId}
          onChange={(val) => {
            const match = subscriptionVariants.find(v => String(v.id) === String(val));
            if (match) {
              onSelectVariant(String(val), match);
            }
          }}
          placeholder={variantOptions.length > 0 ? "Search or select subscription variant..." : "Loading subscription variants..."}
          disabled={disabled || variantOptions.length === 0}
        />
      </div>

      {activeVariant && (
        <>
          {/* Edition Summary pill */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: '#eff6ff',
            border: '1px solid #bfdbfe',
            borderRadius: '7px',
            padding: '0.4rem 0.75rem',
            flexWrap: 'wrap',
            justifyContent: 'space-between'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
              <Award size={15} style={{ color: '#2563eb', flexShrink: 0 }} />
              <span style={{ fontSize: '0.82rem', fontWeight: 800, color: '#1e293b' }}>
                {activeVariant.name || activeVariant.label || ''}
              </span>
              <span style={{ fontSize: '0.72rem', color: '#475569' }}>
                Base: <strong>₹{Number(activeVariant.sale_price ?? activeVariant.price ?? 0).toLocaleString('en-IN')}</strong>/yr
              </span>
              {activeVariant.subscription_rule?.base_renewal_price ? (
                <span style={{ fontSize: '0.72rem', color: '#059669', fontWeight: 700 }}>
                  • Renewal: ₹{Number(activeVariant.subscription_rule.base_renewal_price).toLocaleString('en-IN')}/yr
                </span>
              ) : null}
            </div>
          </div>

          {/* Compact Inline Resource Steppers */}
          {resources.length > 0 && (
            <div style={{
              backgroundColor: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '7px',
              padding: '0.5rem 0.75rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.35rem'
            }}>
              <div style={{ fontSize: '0.68rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '2px' }}>
                Resource Quotas
              </div>

              {resources.map(res => {
                const rule = findResourceRule(activeVariant.subscription_rule?.resource_rules, res.resource_type);
                const maxLimit = getRuleMaxLimit(rule);
                const extraSeats = Math.max(0, res.active_quantity - res.included_quantity);
                const isUser = Boolean(res && res.resource_type && res.resource_type.toUpperCase() === 'USER');
                const Icon = isUser ? Users : Building;
                const atMin = res.active_quantity <= (res.included_quantity > 0 ? res.included_quantity : 1);
                const atMax = maxLimit > 0 ? res.active_quantity >= maxLimit : false;

                return (
                  <div
                    key={res.resource_type}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      backgroundColor: '#ffffff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '6px',
                      padding: '0.3rem 0.6rem',
                      height: '34px'
                    }}
                  >
                    <Icon size={13} style={{ color: isUser ? '#2563eb' : '#059669', flexShrink: 0 }} />
                    <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#334155', minWidth: '90px', flexShrink: 0 }}>
                      {res.display_name}
                    </span>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <button
                        type="button"
                        disabled={disabled || atMin}
                        onClick={() => handleQuantityStep(res.resource_type, -1)}
                        style={{
                          width: '22px',
                          height: '22px',
                          borderRadius: '4px',
                          border: '1px solid #cbd5e1',
                          backgroundColor: (disabled || atMin) ? '#f8fafc' : '#ffffff',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: (disabled || atMin) ? 'not-allowed' : 'pointer',
                          color: (disabled || atMin) ? '#cbd5e1' : '#334155',
                          flexShrink: 0
                        }}
                      >
                        <Minus size={11} />
                      </button>

                      <span style={{
                        minWidth: '24px',
                        textAlign: 'center',
                        fontSize: '0.88rem',
                        fontWeight: 800,
                        color: '#0f172a'
                      }}>
                        {res.active_quantity}
                      </span>

                      <button
                        type="button"
                        disabled={disabled || atMax}
                        onClick={() => handleQuantityStep(res.resource_type, 1)}
                        style={{
                          width: '22px',
                          height: '22px',
                          borderRadius: '4px',
                          border: '1px solid #cbd5e1',
                          backgroundColor: (disabled || atMax) ? '#f8fafc' : '#ffffff',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: (disabled || atMax) ? 'not-allowed' : 'pointer',
                          color: (disabled || atMax) ? '#cbd5e1' : '#334155',
                          flexShrink: 0
                        }}
                      >
                        <Plus size={11} />
                      </button>
                    </div>

                    <span style={{
                      fontSize: '0.65rem',
                      color: '#64748b',
                      backgroundColor: '#f1f5f9',
                      padding: '1px 5px',
                      borderRadius: '3px',
                      flexShrink: 0
                    }}>
                      {res.included_quantity} incl.{maxLimit < 999 ? ` (Max ${maxLimit})` : ''}
                    </span>

                    {extraSeats > 0 ? (
                      <span style={{ fontSize: '0.68rem', color: '#2563eb', fontWeight: 700, marginLeft: 'auto', flexShrink: 0 }}>
                        +{extraSeats} @ ₹{Number(res.addon_purchase_rate).toLocaleString('en-IN')} = ₹{Number(extraSeats * res.addon_purchase_rate).toLocaleString('en-IN')}
                      </span>
                    ) : (
                      <span style={{ fontSize: '0.65rem', color: '#94a3b8', marginLeft: 'auto', flexShrink: 0 }}>
                        No extra charge
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Pricing Breakdown Box */}
          {!hidePricingSummary && pricingResult && (
            <div style={{
              backgroundColor: '#ffffff',
              borderRadius: '7px',
              border: '1px solid #dbeafe',
              padding: '0.6rem 0.85rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.3rem'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.35rem', marginBottom: '0.1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <Calculator size={13} style={{ color: '#2563eb' }} />
                  <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#1e293b' }}>
                    Pricing Summary
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', fontSize: '0.75rem', color: '#475569' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>
                    Base — {activeVariant.name}
                    {(() => {
                      const incl = resources.reduce((sum, r) => sum + r.included_quantity, 0);
                      return incl > 0 ? ` (incl. ${incl} resource${incl !== 1 ? 's' : ''})` : '';
                    })()}:
                  </span>
                  <span style={{ fontWeight: 700, color: '#1e293b' }}>
                    ₹{Number(pricingResult.base_amount ?? pricingResult.base_price ?? 0).toLocaleString('en-IN')}
                  </span>
                </div>

                {(pricingResult.breakdown ?? pricingResult.resource_breakdown ?? []).map((rb: any) => {
                  const extra = rb.newly_purchased_addons ?? rb.charged_qty ?? 0;
                  const included = rb.included_quantity ?? rb.included_qty ?? 0;
                  const desired = rb.desired_quantity ?? rb.desired_qty ?? 0;
                  const rate = rb.addon_purchase_rate ?? rb.unit_rate ?? 0;
                  const lineTotal = rb.line_total ?? rb.amount ?? 0;
                  const key = rb.resource_type ?? rb.resource_code ?? rb.display_name;
                  if (extra <= 0) return null;
                  return (
                    <div key={key} style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>
                        {rb.display_name}: {included} incl. → {desired} selected → +{extra} @ ₹{Number(rate).toLocaleString('en-IN')}:
                      </span>
                      <span style={{ fontWeight: 700, color: '#1e293b' }}>₹{Number(lineTotal).toLocaleString('en-IN')}</span>
                    </div>
                  );
                })}

                {Number(pricingResult.addons_amount ?? pricingResult.addon_subtotal ?? 0) > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '2px', borderTop: '1px dotted #e2e8f0', color: '#64748b' }}>
                    <span>Taxable Amount:</span>
                    <span style={{ fontWeight: 600 }}>
                      ₹{Number(pricingResult.taxable_amount ?? pricingResult.subtotal ?? 0).toLocaleString('en-IN')}
                    </span>
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '3px', borderTop: '1px dashed #e2e8f0' }}>
                  <span>GST ({pricingResult.tax_rate || 18}%):</span>
                  <span style={{ fontWeight: 700, color: '#1e293b' }}>₹{Number(pricingResult.tax_amount).toLocaleString('en-IN')}</span>
                </div>

                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'baseline',
                  paddingTop: '4px',
                  borderTop: '1.5px solid #e2e8f0',
                  marginTop: '1px'
                }}>
                  <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#0f172a' }}>Total Payable:</span>
                  <span style={{ fontSize: '1rem', fontWeight: 900, color: '#2563eb' }}>
                    ₹{Number(pricingResult.total_amount).toLocaleString('en-IN')}
                  </span>
                </div>

                {(activeVariant.subscription_rule?.base_renewal_price ?? 0) > 0 && (
                  <div style={{
                    marginTop: '3px',
                    fontSize: '0.68rem',
                    color: '#059669',
                    fontWeight: 700,
                    backgroundColor: '#ecfdf5',
                    padding: '3px 6px',
                    borderRadius: '4px'
                  }}>
                    ℹ️ Est. renewal next yr: ₹{Number(activeVariant.subscription_rule?.base_renewal_price).toLocaleString('en-IN')} base + seat renewal rates + GST
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
