import React from 'react';
import { Select, Subscription3DIcon } from '@geeksman/core-ui';
import { X, RefreshCw, Loader2, AlertTriangle, Plus, Minus } from 'lucide-react';
import { SubscriptionRenewModalViewProps } from './SubscriptionRenewModal.types';

const formatINR = (val: number) =>
  `₹${Number(val || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const SubscriptionRenewModalMobile: React.FC<SubscriptionRenewModalViewProps> = ({
  isOpen,
  onClose,
  subscription,
  loading,
  calculating,
  durationMonths,
  setDurationMonths,
  extendableResources,
  onToggleResource,
  onStepResource,
  reductionWarning,
  summary,
  onSubmit,
}) => {
  if (!isOpen || !subscription) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.45)',
        backdropFilter: 'blur(4px)',
        zIndex: 100000,
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
      }}
      onClick={onClose}
    >
      <div
        data-testid="customer-renew-modal"
        style={{
          width: '100%',
          backgroundColor: 'var(--color-surface, #FFFFFF)',
          borderTopLeftRadius: '20px',
          borderTopRightRadius: '20px',
          boxShadow: '0 -4px 24px rgba(0, 0, 0, 0.15)',
          padding: '20px 16px',
          fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          maxHeight: '90vh',
          overflowY: 'auto',
          boxSizing: 'border-box',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Subscription3DIcon size={18} />
            <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: 'var(--color-text-primary, #0F172A)' }}>
              Renew Subscription
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Renewal Modal"
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', color: 'var(--color-text-muted, #64748B)' }}
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div>
            <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-text-primary, #0F172A)' }}>
              {subscription.subscription_name}
            </div>
            <div style={{ fontSize: '11px', color: 'var(--color-text-muted, #64748B)', fontFamily: 'monospace' }}>
              License: {subscription.license_number}
            </div>
          </div>

          <div>
            <label className="sub-form-sublabel">Renewal Duration</label>
            <Select
              value={String(durationMonths)}
              onChange={(val: any) => setDurationMonths(Number(val))}
              options={[
                { value: '1', label: '1 Month' },
                { value: '3', label: '3 Months' },
                { value: '6', label: '6 Months' },
                { value: '12', label: '12 Months (1 Year)' },
                { value: '24', label: '24 Months (2 Years)' },
                { value: '36', label: '36 Months (3 Years)' },
              ]}
            />
          </div>

          {extendableResources.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-text-primary, #0F172A)' }}>
                Additional Resource Renewal Options
              </div>
              {extendableResources.map((res) => {
                const isSelected = res.desired_quantity > res.included_quantity;
                const maxCap = res.max_allowed > 0 ? res.max_allowed : null;

                return (
                  <div
                    key={res.resource_type}
                    style={{
                      border: '1px solid var(--color-border, #E2E8F0)',
                      borderRadius: '10px',
                      padding: '10px',
                      backgroundColor: isSelected ? 'var(--color-surface, #FFFFFF)' : 'var(--color-surface-muted, #F8FAFC)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                      <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', cursor: 'pointer', flex: 1 }}>
                        <input
                          type="checkbox"
                          data-testid={`resource-toggle-${res.resource_type}`}
                          checked={isSelected}
                          onChange={() => onToggleResource(res.resource_type)}
                          style={{ marginTop: '2px' }}
                        />
                        <div>
                          <div style={{ fontSize: '13px', fontWeight: 600 }}>{res.display_name}</div>
                          <div style={{ fontSize: '11px', color: 'var(--color-text-muted, #64748B)' }}>
                            Bundled: {res.included_quantity} • Current: {res.active_quantity}
                            {maxCap !== null ? ` • Max: ${maxCap}` : ''}
                          </div>
                        </div>
                      </label>
                      <span style={{ fontSize: '12px', fontWeight: 700 }}>
                        {res.desired_quantity > res.included_quantity ? formatINR(res.line_total) : '₹0.00'}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '11px', color: 'var(--color-text-muted, #64748B)' }}>
                        ₹{res.addon_renewal_rate.toLocaleString('en-IN')}/unit
                      </span>
                      <div style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--color-border, #CBD5E1)', borderRadius: '8px' }}>
                        <button
                          type="button"
                          data-testid={`resource-dec-${res.resource_type}`}
                          disabled={res.desired_quantity <= res.included_quantity}
                          onClick={() => onStepResource(res.resource_type, -1)}
                          style={{ padding: '4px 10px', border: 'none', background: 'transparent' }}
                        >
                          <Minus size={13} />
                        </button>
                        <span data-testid={`resource-qty-${res.resource_type}`} style={{ minWidth: '26px', textAlign: 'center', fontSize: '12px', fontWeight: 700 }}>
                          {res.desired_quantity}
                        </span>
                        <button
                          type="button"
                          data-testid={`resource-inc-${res.resource_type}`}
                          disabled={maxCap !== null && res.desired_quantity >= maxCap}
                          onClick={() => onStepResource(res.resource_type, 1)}
                          style={{ padding: '4px 10px', border: 'none', background: 'transparent' }}
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {reductionWarning && (
            <div
              data-testid="renewal-reduction-warning"
              style={{
                backgroundColor: 'var(--color-warning-bg, #FEF3C7)',
                border: '1px solid var(--color-warning-border, #F59E0B)',
                borderRadius: '10px',
                padding: '10px',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '8px',
                fontSize: '11px',
                color: 'var(--color-warning-text, #92400E)',
              }}
            >
              <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: '2px' }} />
              <span>{reductionWarning}</span>
            </div>
          )}

          <div
            data-testid="renewal-summary"
            style={{
              backgroundColor: 'var(--color-info-bg, #EFF6FF)',
              borderRadius: '12px',
              border: '1px solid var(--color-info-border, #BFDBFE)',
              padding: '10px 12px',
              display: 'flex',
              flexDirection: 'column',
              gap: '4px',
            }}
          >
            <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-info-text, #1E3A8A)' }}>
              Renewal Summary {calculating ? '(Updating...)' : ''}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--color-info-text, #1E40AF)' }}>
              <span>Base Subscription:</span>
              <span style={{ fontWeight: 600 }}>{formatINR(summary.basePrice)}</span>
            </div>
            {extendableResources
              .filter((r) => r.desired_quantity > r.included_quantity)
              .map((r) => (
                <div key={r.resource_type} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--color-info-text, #1E40AF)' }}>
                  <span>{r.display_name} ({r.desired_quantity - r.included_quantity} extra):</span>
                  <span style={{ fontWeight: 600 }}>{formatINR(r.line_total)}</span>
                </div>
              ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--color-info-text, #1E40AF)' }}>
              <span>
                {summary.igstRate > 0
                  ? `Subtotal / IGST (${summary.igstRate}%):`
                  : `Subtotal / GST (${summary.taxRate}% = CGST ${summary.cgstRate}% + SGST ${summary.sgstRate}%):`}
              </span>
              <span style={{ fontWeight: 600 }}>
                {formatINR(summary.subtotal)} + {formatINR(summary.taxAmount)}
              </span>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '13px',
                fontWeight: 700,
                color: 'var(--color-info-text, #1E3A8A)',
                paddingTop: '4px',
                borderTop: '1px dashed var(--color-info-border, #93C5FD)',
              }}
            >
              <span>Final Payable:</span>
              <span>{formatINR(summary.totalAmount)}</span>
            </div>
            <div style={{ fontSize: '10px', color: 'var(--color-primary, #2563EB)', fontWeight: 600 }}>
              📅 New Expiry: {summary.newEndDate}
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              gap: '8px',
              marginTop: '6px',
              position: 'sticky',
              bottom: 0,
              backgroundColor: 'var(--color-surface, #FFFFFF)',
              paddingTop: '10px',
              paddingBottom: '4px',
              borderTop: '1px solid var(--color-border, #E2E8F0)',
            }}
          >
            <button type="button" onClick={onClose} className="sub-form-btn-cancel" style={{ flex: 1, textAlign: 'center' }}>
              Cancel
            </button>
            <button type="button" onClick={onSubmit} data-testid="confirm-renewal-btn" disabled={loading || calculating} className="sub-form-btn-submit" style={{ flex: 2, justifyContent: 'center' }}>
              {loading ? <Loader2 size={15} className="animate-spin" /> : <RefreshCw size={15} />}
              <span>Confirm Renewal</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
