import React from 'react';
import { Button } from '@geeksman/core-ui';
import { RefreshCw, X, ShieldCheck, Info, Plus, Minus, Tag } from 'lucide-react';
import type { DesiredResourceItem } from '../hooks/useRenewSubscriptionModal';
import { renewSubscriptionModalStyles as s } from './RenewSubscriptionModal.styles';
import { RenewSubscriptionComparisonBox } from './RenewSubscriptionComparisonBox';

export interface RenewSubscriptionModalViewProps {
  isOpen: boolean;
  onClose: () => void;
  subscription: any;
  loading: boolean;
  durationMonths: number;
  setDurationMonths: (m: number) => void;
  pricingResult: any;
  showPricingOverride: boolean;
  setShowPricingOverride: (v: boolean) => void;
  customBaseRenewalPrice: number;
  setCustomBaseRenewalPrice: (v: number) => void;
  desiredResources: DesiredResourceItem[];
  onStep: (code: string, delta: number) => void;
  onUpdateResourceRate: (code: string, field: 'renewal_rate' | 'extra_rate', val: number) => void;
  onRenew: () => void;
}

export const RenewSubscriptionModalDesktop: React.FC<RenewSubscriptionModalViewProps> = ({
  isOpen,
  onClose,
  subscription,
  loading,
  durationMonths,
  setDurationMonths,
  pricingResult,
  showPricingOverride,
  setShowPricingOverride,
  customBaseRenewalPrice,
  setCustomBaseRenewalPrice,
  desiredResources,
  onStep,
  onUpdateResourceRate,
  onRenew,
}) => {
  if (!isOpen || !subscription) return null;

  return (
    <div style={s.overlay}>
      <div style={s.card}>
        <div style={s.header}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={s.headerIcon}>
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
          <button type="button" onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', padding: '4px' }}>
            <X size={18} />
          </button>
        </div>

        <div style={s.body}>
          <div style={s.callout}>
            <Info size={18} style={{ flexShrink: 0, marginTop: '2px', color: '#2563eb' }} />
            <div>
              <strong style={{ display: 'block', marginBottom: '3px' }}>Marg ERP Headroom Protection</strong>
              If you downsize seats for this renewal year, previously purchased extra user seats are permanently preserved in your license headroom.
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 800, color: '#334155', marginBottom: '0.6rem', textTransform: 'uppercase' }}>
              Renewal Seat & Quota Allocation
            </label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {desiredResources.map(r => {
                const totalHeadroomSeats = r.included_qty + r.purchased_headroom;
                const isDownsized = r.desired_qty < totalHeadroomSeats;
                const dormantSeats = Math.max(0, totalHeadroomSeats - r.desired_qty);

                return (
                  <div key={r.resource_code} style={s.resourceCard}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div>
                        <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#0f172a' }}>{r.display_name}</span>
                        <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
                          Capacity: {totalHeadroomSeats} seats ({r.included_qty} included + {r.purchased_headroom} extra)
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <button
                          type="button"
                          onClick={() => onStep(r.resource_code, -1)}
                          disabled={r.desired_qty <= r.included_qty}
                          style={{ ...s.stepperBtn, cursor: r.desired_qty <= r.included_qty ? 'not-allowed' : 'pointer' }}
                        >
                          <Minus size={14} />
                        </button>
                        <span style={{ minWidth: '28px', textAlign: 'center', fontSize: '0.95rem', fontWeight: 900, color: '#0f172a' }}>
                          {r.desired_qty}
                        </span>
                        <button type="button" onClick={() => onStep(r.resource_code, 1)} style={{ ...s.stepperBtn, cursor: 'pointer' }}>
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>
                    {isDownsized && (
                      <div style={{ fontSize: '0.72rem', color: '#b45309', backgroundColor: '#fef3c7', padding: '3px 8px', borderRadius: '4px', fontWeight: 700 }}>
                        ⚠️ Downsizing: {dormantSeats} seat{dormantSeats === 1 ? '' : 's'} will remain dormant in headroom
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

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
                    cursor: 'pointer',
                  }}
                >
                  {m / 12} Year{m > 12 ? 's' : ''} ({m} mo)
                </button>
              ))}
            </div>
          </div>

          <div style={{ border: '1px dashed #93c5fd', borderRadius: '12px', backgroundColor: showPricingOverride ? '#f0f9ff' : '#fafafa', padding: '0.85rem 1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div onClick={() => setShowPricingOverride(!showPricingOverride)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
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
                    style={{ ...s.rateInput, padding: '0.45rem 0.75rem', fontSize: '0.85rem', fontWeight: 700 }}
                  />
                </div>
                {desiredResources.map(r => (
                  <div key={r.resource_code} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', backgroundColor: '#ffffff', padding: '0.5rem 0.75rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 700, color: '#475569' }}>
                        {r.display_name} Renewal (₹/seat)
                      </label>
                      <input type="number" min="0" value={r.renewal_rate} onChange={(e) => onUpdateResourceRate(r.resource_code, 'renewal_rate', Number(e.target.value))} style={s.rateInput} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 700, color: '#475569' }}>
                        {r.display_name} Addon (₹/seat)
                      </label>
                      <input type="number" min="0" value={r.extra_rate} onChange={(e) => onUpdateResourceRate(r.resource_code, 'extra_rate', Number(e.target.value))} style={s.rateInput} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <RenewSubscriptionComparisonBox pricingResult={pricingResult} desiredResources={desiredResources} />
        </div>

        <div style={s.footer}>
          <Button variant="secondary" onClick={onClose} disabled={loading}>Cancel</Button>
          <Button variant="primary" onClick={onRenew} disabled={loading} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            {loading ? <RefreshCw size={14} className="animate-spin" /> : <ShieldCheck size={14} />}
            {loading ? 'Renewing...' : 'Confirm & Renew License'}
          </Button>
        </div>
      </div>
    </div>
  );
};
