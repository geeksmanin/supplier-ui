import React from 'react';
import { Select, Subscription3DIcon } from '@geeksman/core-ui';
import { X, Sparkles, Loader2, Building2 } from 'lucide-react';
import type { SubscriptionBuyModalViewProps } from './SubscriptionBuyModal.types';

export const SubscriptionBuyModalDesktop: React.FC<SubscriptionBuyModalViewProps> = ({
  isOpen,
  onClose,
  loading,
  loadingPlans,
  plans,
  selectedOrgId,
  setSelectedOrgId,
  selectedPlanId,
  setSelectedPlanId,
  selectedPlan,
  durationMonths,
  setDurationMonths,
  seats,
  setSeats,
  pricingQuote,
  orgOptions,
  onSubmit,
}) => {
  if (!isOpen) return null;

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

        <form onSubmit={onSubmit} className="customer-sub-modal-form">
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
              <div style={{ height: '38px', borderRadius: '8px', backgroundColor: 'var(--color-surface-muted, #f1f5f9)' }} />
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

          {pricingQuote.indicative && selectedPlan && (
            <div className="customer-sub-modal-summary">
              <div className="customer-sub-modal-summary-row">
                <span>{seats} × ₹{selectedPlan.ratePerSeat.toLocaleString('en-IN')} ({durationMonths} mo)</span>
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
