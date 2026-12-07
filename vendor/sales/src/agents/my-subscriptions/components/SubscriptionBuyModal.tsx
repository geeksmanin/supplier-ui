import React, { useState, useMemo, useEffect } from 'react';
import { useToast, Select, Subscription3DIcon } from '@geeksman/core-ui';
import { X, Sparkles, Loader2, Building2 } from 'lucide-react';
import type { BuyCustomerSubscriptionPayload } from '../../../hooks/useCustomerSubscriptionBuy';
import { useSubscriptionPlans } from '../../../hooks/useSubscriptionPlans';
import type { SoftwarePlan } from '../../../hooks/useSubscriptionPlans';

// Minimal duck-type satisfied by both Organisation (contacts) and BusinessOverviewData (useCustomerOrganisations)
export interface OrgOption {
  id: string;
  name: string;
  trade_name?: string;
  is_primary?: boolean;
}

export interface SubscriptionBuyModalProps {
  isOpen: boolean;
  onClose: () => void;
  organisations: OrgOption[];
  initialOrgId?: string;
  onSuccess: () => void;
  onBuySubscription: (payload: BuyCustomerSubscriptionPayload) => Promise<unknown>;
}

export const SubscriptionBuyModal: React.FC<SubscriptionBuyModalProps> = ({
  isOpen,
  onClose,
  organisations,
  initialOrgId,
  onSuccess,
  onBuySubscription,
}) => {
  const { showToast } = useToast();
  const { plans, loadingPlans } = useSubscriptionPlans();
  const [loading, setLoading] = useState(false);
  const [selectedOrgId, setSelectedOrgId] = useState<string>(initialOrgId || '');
  const [selectedPlanId, setSelectedPlanId] = useState<string>('');
  const [durationMonths, setDurationMonths] = useState<number>(12);
  const [seats, setSeats] = useState<number>(1);

  // Auto-select primary org and first plan when modal opens or data loads
  useEffect(() => {
    if (initialOrgId) {
      setSelectedOrgId(initialOrgId);
    } else if (organisations.length > 0) {
      const primary = organisations.find((o) => o.is_primary) || organisations[0];
      setSelectedOrgId(primary?.id || '');
    }
  }, [initialOrgId, organisations, isOpen]);

  useEffect(() => {
    if (plans.length > 0 && !selectedPlanId) {
      setSelectedPlanId(plans[0].id);
    }
  }, [plans, selectedPlanId]);

  const selectedPlan = useMemo(
    () => plans.find((p) => p.id === selectedPlanId) || plans[0] || null,
    [plans, selectedPlanId],
  );

  // Pricing is indicative only — the backend enforces the real price on creation.
  const pricingQuote = useMemo(() => {
    if (!selectedPlan || selectedPlan.ratePerSeat === 0) {
      return { baseAmount: 0, discountAmount: 0, taxAmount: 0, totalAmount: 0, indicative: false };
    }
    const rate = selectedPlan.ratePerSeat;
    const baseAmount = rate * seats * (durationMonths / 12);
    const discountPercent = durationMonths >= 36 ? 15 : durationMonths >= 24 ? 10 : 0;
    const discountAmount = (baseAmount * discountPercent) / 100;
    const taxableAmount = baseAmount - discountAmount;
    const taxAmount = (taxableAmount * 18) / 100;
    return { baseAmount, discountAmount, taxAmount, totalAmount: taxableAmount + taxAmount, indicative: true };
  }, [selectedPlan, seats, durationMonths]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrgId) {
      showToast('Please select a business organization', 'warning');
      return;
    }
    if (!selectedPlan) {
      showToast('Please select a software plan', 'warning');
      return;
    }
    setLoading(true);
    try {
      await onBuySubscription({
        owner_id: selectedOrgId,
        owner_type: 'organisation',
        subscription_name: selectedPlan.name,
        product_id: selectedPlan.productId,
        product_variant_id: selectedPlan.variantId,
        duration_months: durationMonths,
        quantity: Number(seats),
        // unit_price and renewal_price are intentionally omitted — the backend enforces pricing.
        remarks: `Customer purchase of ${selectedPlan.name} for ${durationMonths} months`,
      });
      onSuccess();
      onClose();
    } catch {
      // Toast is already handled in useCustomerSubscriptionBuy hook
    } finally {
      setLoading(false);
    }
  };

  const orgOptions = organisations.map((org) => ({
    value: org.id,
    label: `${org.trade_name || org.name || 'Business'}${org.is_primary ? ' (Primary)' : ''}`,
  }));

  return (
    <div className="customer-sub-modal-backdrop" onClick={onClose}>
      <div className="customer-sub-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="customer-sub-modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Subscription3DIcon size={22} />
            <div>
              <h3 className="customer-sub-modal-title">Buy Software License</h3>
              <p className="customer-sub-modal-sub">Activate instant self-service ERP license</p>
            </div>
          </div>
          <button type="button" onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="customer-sub-modal-form">
          <div className="customer-sub-modal-field">
            <label className="customer-sub-modal-label">
              <Building2 size={13} color="var(--primary, #008069)" />
              <span>Target Business Organisation</span>
            </label>
            <Select value={selectedOrgId} onChange={(val) => setSelectedOrgId(String(val))} options={orgOptions} placeholder="Select Business" />
          </div>

          <div className="customer-sub-modal-field">
            <label className="customer-sub-modal-label">Software Plan Edition</label>
            {loadingPlans ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 0', color: '#64748b' }}>
                <Loader2 size={14} className="animate-spin" /> Loading plans...
              </div>
            ) : (
              <Select
                value={selectedPlanId}
                onChange={(val) => setSelectedPlanId(String(val))}
                options={plans.map((p) => ({
                  value: p.id,
                  label: p.ratePerSeat > 0
                    ? `${p.name} (₹${p.ratePerSeat.toLocaleString('en-IN')}/yr)`
                    : p.name,
                }))}
              />
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <div className="customer-sub-modal-field">
              <label className="customer-sub-modal-label">License Duration</label>
              <Select
                value={String(durationMonths)}
                onChange={(val) => setDurationMonths(Number(val))}
                options={[
                  { value: '12', label: '1 Year (Standard)' },
                  { value: '24', label: '2 Years (10% Off)' },
                  { value: '36', label: '3 Years (15% Off)' },
                ]}
              />
            </div>
            <div className="customer-sub-modal-field">
              <label className="customer-sub-modal-label">User Seats</label>
              <input
                type="number"
                min={1}
                max={50}
                value={seats}
                onChange={(e) => setSeats(Math.max(1, Number(e.target.value)))}
                className="customer-sub-modal-input"
              />
            </div>
          </div>

          {pricingQuote.indicative && (
            <div className="customer-sub-modal-summary">
              <div className="customer-sub-modal-summary-row">
                <span>{seats} × ₹{selectedPlan!.ratePerSeat.toLocaleString('en-IN')} ({durationMonths} mo)</span>
                <span>₹{pricingQuote.baseAmount.toLocaleString('en-IN')}</span>
              </div>
              {pricingQuote.discountAmount > 0 && (
                <div className="customer-sub-modal-summary-row" style={{ color: 'var(--success)' }}>
                  <span>Multi-Year Discount</span>
                  <span>-₹{pricingQuote.discountAmount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="customer-sub-modal-summary-row">
                <span>GST (18%)</span>
                <span>₹{pricingQuote.taxAmount.toLocaleString('en-IN')}</span>
              </div>
              <div className="customer-sub-modal-summary-total">
                <span>Estimated Total</span>
                <span>₹{pricingQuote.totalAmount.toLocaleString('en-IN')}</span>
              </div>
              <p style={{ fontSize: '11px', color: '#94a3b8', margin: '6px 0 0', fontStyle: 'italic' }}>
                * Final price confirmed by sales team after order submission.
              </p>
            </div>
          )}

          <div className="customer-sub-modal-actions">
            <button type="button" onClick={onClose} className="customer-sub-modal-btn-cancel" disabled={loading}>Cancel</button>
            <button type="submit" className="customer-sub-modal-btn-submit" disabled={loading || loadingPlans}>
              {loading ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
              <span>{loading ? 'Submitting...' : 'Submit License Request'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
