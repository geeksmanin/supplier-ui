import React from 'react';
import { Button, MobileBottomBanner } from '@geeksman/core-ui';
import { RefreshCw, ShieldCheck, Info, Plus, Minus, Tag } from 'lucide-react';
import type { RenewSubscriptionModalViewProps } from './RenewSubscriptionModal.types';
import { renewSubscriptionModalStyles as s } from './RenewSubscriptionModal.styles';
import { RenewSubscriptionComparisonBox } from './RenewSubscriptionComparisonBox';

export const RenewSubscriptionModalMobile: React.FC<RenewSubscriptionModalViewProps> = ({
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
  if (!subscription) return null;

  return (
    <MobileBottomBanner
      isOpen={isOpen}
      onClose={onClose}
      title="Renew Subscription"
      subtitle={`${subscription.subscription_name || 'Active License'} • ${subscription.license_number || ''}`}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '0.25rem 0 1rem' }}>
        <div style={s.callout}>
          <Info size={16} style={{ flexShrink: 0, marginTop: '2px', color: '#2563eb' }} />
          <div>
            <strong>Headroom Protection:</strong> Previously purchased extra seats remain preserved if you downsize this year.
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          {desiredResources.map(r => (
            <div key={r.resource_code} style={s.resourceCard}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#0f172a' }}>{r.display_name}</span>
                  <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
                    Cap: {r.included_qty + r.purchased_headroom} ({r.included_qty} inc)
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
                  <span style={{ minWidth: '24px', textAlign: 'center', fontWeight: 900 }}>{r.desired_qty}</span>
                  <button type="button" onClick={() => onStep(r.resource_code, 1)} style={{ ...s.stepperBtn, cursor: 'pointer' }}>
                    <Plus size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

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
                fontSize: '0.78rem',
                fontWeight: 700,
              }}
            >
              {m / 12}Y ({m}m)
            </button>
          ))}
        </div>

        <div style={{ border: '1px dashed #93c5fd', borderRadius: '10px', padding: '0.75rem', backgroundColor: '#f8fafc' }}>
          <div onClick={() => setShowPricingOverride(!showPricingOverride)} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#0369a1', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Tag size={14} /> Custom Rate Override
            </span>
            <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#0284c7' }}>
              {showPricingOverride ? 'Hide' : 'Edit'}
            </span>
          </div>
          {showPricingOverride && (
            <div style={{ marginTop: '0.65rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <input
                type="number"
                min="0"
                value={customBaseRenewalPrice}
                onChange={(e) => setCustomBaseRenewalPrice(Number(e.target.value))}
                style={s.rateInput}
              />
              {desiredResources.map(r => (
                <div key={r.resource_code} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                  <input type="number" min="0" value={r.renewal_rate} onChange={(e) => onUpdateResourceRate(r.resource_code, 'renewal_rate', Number(e.target.value))} style={s.rateInput} />
                  <input type="number" min="0" value={r.extra_rate} onChange={(e) => onUpdateResourceRate(r.resource_code, 'extra_rate', Number(e.target.value))} style={s.rateInput} />
                </div>
              ))}
            </div>
          )}
        </div>

        <RenewSubscriptionComparisonBox pricingResult={pricingResult} desiredResources={desiredResources} />

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Button variant="secondary" onClick={onClose} disabled={loading} style={{ flex: 1 }}>Cancel</Button>
          <Button variant="primary" onClick={onRenew} disabled={loading} style={{ flex: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
            {loading ? <RefreshCw size={14} className="animate-spin" /> : <ShieldCheck size={14} />}
            {loading ? 'Renewing...' : 'Renew License'}
          </Button>
        </div>
      </div>
    </MobileBottomBanner>
  );
};
