import React from 'react';
import type { SubscriptionResourceSummary } from '../../types/customerSupport';

export interface SubscriptionSummaryDetails {
  id: string;
  name: string;
  license_number?: string;
  status?: string;
  valid_until?: string;
  remarks?: string;
  resources?: SubscriptionResourceSummary[];
}

export function mapSubscriptionSummaryDetails(s: any): SubscriptionSummaryDetails {
  let metaObj: Record<string, any> = {};
  if (s?.metadata) {
    try {
      metaObj = typeof s.metadata === 'string' ? JSON.parse(s.metadata) : s.metadata;
    } catch {
      metaObj = {};
    }
  }
  const name = s?.subscription_name || s?.product_name || s?.name || s?.plan_name || s?.product?.name || 'Subscription';
  const rawNotes = s?.remarks || s?.notes || metaObj?.remarks || metaObj?.notes;
  return {
    id: String(s?.id || ''),
    name: String(name),
    license_number: s?.license_number || s?.license_key || undefined,
    status: s?.status || undefined,
    valid_until: s?.valid_until || s?.end_date || s?.expiry_date || undefined,
    remarks: rawNotes ? String(rawNotes).trim() : undefined,
    resources: Array.isArray(s?.resources) ? s.resources : [],
  };
}

interface SubscriptionResourcesCardProps {
  subscription: SubscriptionSummaryDetails;
  testId?: string;
}

const getStatusBadgeStyle = (status?: string): React.CSSProperties => {
  const upper = String(status || 'ACTIVE').toUpperCase();
  const isExpired = upper.includes('EXPIRED') || upper.includes('CANCEL');
  const isExpiring = upper.includes('EXPIRING');

  return {
    display: 'inline-flex',
    alignItems: 'center',
    padding: '2px 8px',
    borderRadius: '999px',
    fontSize: '10px',
    fontWeight: 700,
    letterSpacing: '0.03em',
    textTransform: 'uppercase',
    whiteSpace: 'nowrap',
    backgroundColor: isExpired ? '#fee2e2' : isExpiring ? '#fef3c7' : '#dcfce7',
    color: isExpired ? '#991b1b' : isExpiring ? '#92400e' : '#166534',
    border: `1px solid ${isExpired ? '#fecaca' : isExpiring ? '#fde68a' : '#bbf7d0'}`,
  };
};

export const SubscriptionResourcesCard: React.FC<SubscriptionResourcesCardProps> = ({
  subscription,
  testId = 'staff-ticket-sub-resources',
}) => {
  const isExpired = String(subscription.status || '').toUpperCase().includes('EXPIRED');
  const resources = subscription.resources;

  return (
    <div
      data-testid={testId}
      style={{
        marginTop: '0.5rem',
        marginBottom: '0.5rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
      }}
    >
      <div
        style={{
          padding: '8px 12px',
          borderRadius: '8px',
          backgroundColor: isExpired ? '#fef2f2' : '#f5f3ff',
          border: `1px solid ${isExpired ? '#fecaca' : '#ddd6fe'}`,
          fontSize: '12px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: '6px 14px',
          justifyContent: 'space-between',
        }}
      >
        <span>
          Plan: <strong>{subscription.name}</strong>
        </span>
        {subscription.status && (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            Status: <span style={getStatusBadgeStyle(subscription.status)}>{subscription.status}</span>
          </span>
        )}
        {subscription.license_number && (
          <span>
            License: <strong>{subscription.license_number}</strong>
          </span>
        )}
        {subscription.remarks && (
          <span>
            Notes: <strong>{subscription.remarks}</strong>
          </span>
        )}
        {subscription.valid_until && (
          <span>
            Valid Until: <strong>{new Date(subscription.valid_until).toLocaleDateString()}</strong>
          </span>
        )}
      </div>

      <div
        style={{
          padding: '10px 12px',
          borderRadius: '8px',
          border: '1px solid var(--color-border, #e2e8f0)',
          backgroundColor: 'var(--color-surface-muted, #f8fafc)',
          fontSize: '12px',
          display: 'flex',
          flexDirection: 'column',
          gap: '6px',
        }}
      >
        <div style={{ fontWeight: 700, color: 'var(--color-text-primary, #0f172a)', fontSize: '11.5px' }}>
          Licensed Resources &amp; Add-ons
        </div>
        {!resources || resources.length === 0 ? (
          <div style={{ color: 'var(--color-text-muted, #64748b)', fontSize: '11.5px' }}>
            No additional resources configured.
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '5px' }}>
            {resources.map((res, idx) => {
              const label = res.display_name || res.resource_type || res.resource_code || 'Resource';
              const includedQty = Number(res.included_quantity ?? 0);
              const activeQty = Number(res.active_quantity ?? includedQty);
              const purchasedQty =
                res.purchased_quantity !== undefined
                  ? Number(res.purchased_quantity)
                  : Math.max(0, activeQty - includedQty);
              const usedQty = res.used_quantity !== undefined ? Number(res.used_quantity) : undefined;
              const availQty =
                res.available_quantity !== undefined
                  ? Number(res.available_quantity)
                  : usedQty !== undefined
                    ? Math.max(0, activeQty - usedQty)
                    : undefined;

              return (
                <div
                  key={String(res.id ?? res.resource_type ?? res.resource_code ?? idx)}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '6px',
                    padding: '5px 8px',
                    borderRadius: '6px',
                    backgroundColor: 'var(--color-surface, #ffffff)',
                    border: '1px solid var(--color-border, #e2e8f0)',
                  }}
                >
                  <span style={{ fontWeight: 600, color: 'var(--color-text-primary, #0f172a)' }}>{label}</span>
                  <span style={{ color: 'var(--color-text-muted, #64748b)', fontSize: '11px' }}>
                    Licensed: <strong>{activeQty}</strong>
                    {' '}• Bundled: {includedQty}
                    {purchasedQty > 0 ? ` • Extra: ${purchasedQty}` : ''}
                    {usedQty !== undefined ? ` • Used: ${usedQty}` : ''}
                    {availQty !== undefined ? ` • Avail: ${availQty}` : ''}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
