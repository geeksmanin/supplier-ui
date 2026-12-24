import React from 'react';
import { Select, Subscription3DIcon } from '@geeksman/core-ui';
import { X, RefreshCw, Loader2, AlertTriangle, Plus, Minus } from 'lucide-react';
import { SubscriptionRenewModalViewProps } from './SubscriptionRenewModal.types';

const formatINR = (val: number) =>
  `₹${Number(val || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const SubscriptionRenewModalDesktop: React.FC<SubscriptionRenewModalViewProps> = ({
  isOpen,
  inlineCard,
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

  const cardNode = (
    <div
      data-testid="customer-renew-modal"
      className="sub-form-card"
      style={{
        width: inlineCard ? '100%' : '540px',
        maxWidth: '100%',
        maxHeight: inlineCard ? undefined : '90vh',
        overflowY: inlineCard ? undefined : 'auto',
        margin: 0,
      }}
      onClick={(e) => e.stopPropagation()}
    >
        <div
          style={{
            paddingBottom: '14px',
            borderBottom: '1px solid var(--color-border, #E2E8F0)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Subscription3DIcon size={20} />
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

        <form onSubmit={onSubmit} style={{ paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--color-text-primary, #0F172A)' }}>
              {subscription.subscription_name}
            </div>
            <div style={{ fontSize: '12px', color: 'var(--color-text-muted, #64748B)', fontFamily: 'monospace', marginTop: '2px' }}>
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
                const extraCount = Math.max(0, res.desired_quantity - res.included_quantity);
                const maxCap = res.max_allowed > 0 ? res.max_allowed : null;

                return (
                  <div
                    key={res.resource_type}
                    style={{
                      border: '1px solid var(--color-border, #E2E8F0)',
                      borderRadius: '10px',
                      padding: '10px 12px',
                      backgroundColor: isSelected ? 'var(--color-surface, #FFFFFF)' : 'var(--color-surface-muted, #F8FAFC)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                    }}
                  >
                    <label style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', cursor: 'pointer', flex: 1 }}>
                      <input
                        type="checkbox"
                        data-testid={`resource-toggle-${res.resource_type}`}
                        checked={isSelected}
                        onChange={() => onToggleResource(res.resource_type)}
                        style={{ marginTop: '3px', cursor: 'pointer' }}
                      />
                      <div>
                        <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-text-primary, #0F172A)' }}>
                          {res.display_name}
                        </div>
                        <div style={{ fontSize: '11px', color: 'var(--color-text-muted, #64748B)', marginTop: '2px' }}>
                          Bundled: {res.included_quantity} • Current: {res.active_quantity}
                          {maxCap !== null ? ` • Max: ${maxCap}` : ''} • Renewal: ₹{res.addon_renewal_rate.toLocaleString('en-IN')}/unit
                        </div>
                      </div>
                    </label>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--color-border, #CBD5E1)', borderRadius: '8px', overflow: 'hidden' }}>
                        <button
                          type="button"
                          data-testid={`resource-dec-${res.resource_type}`}
                          aria-label={`Decrease ${res.display_name}`}
                          disabled={res.desired_quantity <= res.included_quantity}
                          onClick={() => onStepResource(res.resource_type, -1)}
                          style={{ padding: '4px 8px', border: 'none', background: 'transparent', cursor: 'pointer' }}
                        >
                          <Minus size={13} />
                        </button>
                        <span
                          data-testid={`resource-qty-${res.resource_type}`}
                          style={{ minWidth: '28px', textAlign: 'center', fontSize: '12px', fontWeight: 700 }}
                        >
                          {res.desired_quantity}
                        </span>
                        <button
                          type="button"
                          data-testid={`resource-inc-${res.resource_type}`}
                          aria-label={`Increase ${res.display_name}`}
                          disabled={maxCap !== null && res.desired_quantity >= maxCap}
                          onClick={() => onStepResource(res.resource_type, 1)}
                          style={{ padding: '4px 8px', border: 'none', background: 'transparent', cursor: 'pointer' }}
                        >
                          <Plus size={13} />
                        </button>
                      </div>

                      <div style={{ minWidth: '72px', textAlign: 'right', fontSize: '12px', fontWeight: 700, color: 'var(--color-text-primary, #0F172A)' }}>
                        {extraCount > 0 ? formatINR(res.line_total) : '₹0.00'}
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
                padding: '10px 12px',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '8px',
                fontSize: '12px',
                color: 'var(--color-warning-text, #92400E)',
              }}
            >
              <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
              <span>{reductionWarning}</span>
            </div>
          )}

          <div
            data-testid="renewal-summary"
            style={{
              backgroundColor: 'var(--color-info-bg, #EFF6FF)',
              borderRadius: '12px',
              border: '1px solid var(--color-info-border, #BFDBFE)',
              padding: '12px 14px',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
            }}
          >
            <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-info-text, #1E3A8A)', marginBottom: '2px' }}>
              Renewal Summary {calculating ? '(Updating...)' : ''}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--color-info-text, #1E40AF)' }}>
              <span>Base Subscription:</span>
              <span style={{ fontWeight: 600 }}>{formatINR(summary.basePrice)}</span>
            </div>

            {extendableResources
              .filter((r) => r.desired_quantity > r.included_quantity)
              .map((r) => (
                <div
                  key={r.resource_type}
                  style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--color-info-text, #1E40AF)' }}
                >
                  <span>
                    {r.display_name} ({r.desired_quantity - r.included_quantity} extra @ ₹{r.addon_renewal_rate.toLocaleString('en-IN')}):
                  </span>
                  <span style={{ fontWeight: 600 }}>{formatINR(r.line_total)}</span>
                </div>
              ))}

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--color-info-text, #1E40AF)', paddingTop: '4px', borderTop: '1px dashed var(--color-info-border, #93C5FD)' }}>
              <span>Subtotal:</span>
              <span style={{ fontWeight: 600 }}>{formatINR(summary.subtotal)}</span>
            </div>

            {summary.igstRate > 0 ? (
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--color-info-text, #1E40AF)' }}>
                <span>IGST ({summary.igstRate}%):</span>
                <span style={{ fontWeight: 600 }}>{formatINR(summary.igstAmount)}</span>
              </div>
            ) : (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--color-info-text, #1E40AF)' }}>
                  <span>CGST ({summary.cgstRate}%):</span>
                  <span style={{ fontWeight: 600 }}>{formatINR(summary.cgstAmount)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--color-info-text, #1E40AF)' }}>
                  <span>SGST ({summary.sgstRate}%):</span>
                  <span style={{ fontWeight: 600 }}>{formatINR(summary.sgstAmount)}</span>
                </div>
              </>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--color-info-text, #1E40AF)' }}>
              <span>Total GST ({summary.taxRate}%):</span>
              <span style={{ fontWeight: 600 }}>{formatINR(summary.taxAmount)}</span>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '14px',
                fontWeight: 700,
                color: 'var(--color-info-text, #1E3A8A)',
                paddingTop: '6px',
                borderTop: '1px dashed var(--color-info-border, #93C5FD)',
              }}
            >
              <span>Final Payable Amount:</span>
              <span>{formatINR(summary.totalAmount)}</span>
            </div>

            <div style={{ fontSize: '11px', color: 'var(--color-primary, #2563EB)', fontWeight: 600, marginTop: '2px' }}>
              📅 New Subscription Expiry Date: {summary.newEndDate}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
            <button type="button" onClick={onClose} className="sub-form-btn-cancel">
              Cancel
            </button>
            <button type="submit" data-testid="confirm-renewal-btn" disabled={loading || calculating} className="sub-form-btn-submit">
              {loading ? <Loader2 size={15} className="animate-spin" /> : <RefreshCw size={15} />}
              <span>Confirm Renewal</span>
            </button>
          </div>
        </form>
      </div>
  );

  if (inlineCard) {
    return cardNode;
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.45)',
        backdropFilter: 'blur(4px)',
        zIndex: 100000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
      }}
      onClick={onClose}
    >
      {cardNode}
    </div>
  );
};
