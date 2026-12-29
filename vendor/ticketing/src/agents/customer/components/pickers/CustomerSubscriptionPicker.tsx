import React from 'react';
import { Award } from 'lucide-react';
import { Select } from '@geeksman/core-ui';
import { CustomerReferenceSubscription } from '../../../../types/customerSupport';
import {
  formatSubscriptionDropdownLabel,
  formatSubscriptionReferenceName,
} from '../../../../utils/subscriptionLabel';

interface CustomerSubscriptionPickerProps {
  subscriptions: CustomerReferenceSubscription[];
  selectedSubscriptionId: string;
  onSelectSubscription: (id: string, name: string) => void;
  disabled?: boolean;
  needsOrganisationSelection?: boolean;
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

export const CustomerSubscriptionPicker: React.FC<CustomerSubscriptionPickerProps> = ({
  subscriptions,
  selectedSubscriptionId,
  onSelectSubscription,
  disabled = false,
  needsOrganisationSelection = false,
}) => {
  const selected = subscriptions.find((s) => s.id === selectedSubscriptionId);
  const selectedDisplayName = selected ? formatSubscriptionReferenceName(selected) : '';
  const isExpired = selected?.status?.toUpperCase().includes('EXPIRED');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-text-primary, rgb(71, 85, 105))', display: 'flex', alignItems: 'center', gap: '6px' }}>
        <Award size={14} color="var(--color-accent, rgb(139, 92, 246))" />
        Select Subscription / License <span style={{ color: 'var(--color-danger, rgb(239, 68, 68))' }}>*</span>
      </label>

      <div data-testid="customer-sub-picker">
        <Select
          value={selectedSubscriptionId}
          onChange={(val) => {
            const id = String(val || '');
            const sub = subscriptions.find((s) => s.id === id);
            onSelectSubscription(id, sub ? formatSubscriptionReferenceName(sub) : '');
          }}
          disabled={disabled || needsOrganisationSelection}
          placeholder={
            needsOrganisationSelection
              ? '-- Select an organisation first --'
              : `-- Choose a subscription (${subscriptions.length} available) --`
          }
          noOptionsText="No subscriptions found for this organisation"
          options={subscriptions.map((sub) => ({
            value: sub.id,
            label: formatSubscriptionDropdownLabel(sub),
            meta: {
              displayName: formatSubscriptionReferenceName(sub),
              licenseKey: sub.license_key,
              remarks: sub.remarks,
              status: sub.status,
            },
          }))}
          renderOption={(opt) => {
            const meta = (opt.meta || {}) as Record<string, any>;
            const subName = String(meta.displayName || opt.label);
            const licenseKey = meta.licenseKey ? String(meta.licenseKey) : '';
            const remarks = meta.remarks ? String(meta.remarks) : '';
            const status = meta.status ? String(meta.status) : 'ACTIVE';

            return (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', width: '100%' }}>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontSize: '13px', fontWeight: 600, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {subName}
                  </div>
                  {(licenseKey || remarks) && (
                    <div style={{ fontSize: '11px', color: '#64748b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: '1px' }}>
                      {[licenseKey ? `Key: ${licenseKey}` : '', remarks ? `Notes: ${remarks}` : ''].filter(Boolean).join(' • ')}
                    </div>
                  )}
                </div>
                <span style={getStatusBadgeStyle(status)}>{status}</span>
              </div>
            );
          }}
        />
      </div>

      {selected && (
        <div
          style={{
            padding: '10px 12px',
            borderRadius: '8px',
            backgroundColor: isExpired
              ? 'var(--color-danger-surface, rgb(254, 242, 242))'
              : 'var(--color-accent-surface, rgb(245, 243, 255))',
            border: isExpired
              ? '1px solid var(--color-danger-border, rgb(254, 202, 202))'
              : '1px solid var(--color-accent-border, rgb(221, 214, 254))',
            fontSize: '12px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: '8px 16px',
            justifyContent: 'space-between',
          }}
        >
          <span>Plan: <strong>{selectedDisplayName}</strong></span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            Status: <span style={getStatusBadgeStyle(selected.status)}>{selected.status}</span>
          </span>
          {selected.license_key && (
            <span>License: <strong>{selected.license_key}</strong></span>
          )}
          {selected.remarks && (
            <span>Notes: <strong>{selected.remarks}</strong></span>
          )}
          {selected.organisation_name && (
            <span>Org: <strong>{selected.organisation_name}</strong></span>
          )}
          {selected.valid_until && (
            <span>Valid Until: <strong>{new Date(selected.valid_until).toLocaleDateString()}</strong></span>
          )}
        </div>
      )}

      {selected && (
        <div
          data-testid="raise-ticket-sub-resources"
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
          {!selected.resources || selected.resources.length === 0 ? (
            <div style={{ color: 'var(--color-text-muted, #64748b)', fontSize: '11.5px' }}>
              No additional resources configured.
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '5px' }}>
              {selected.resources.map((res, idx) => {
                const label = res.display_name || res.resource_type || res.resource_code || 'Resource';
                const includedQty = Number(res.included_quantity ?? 0);
                const activeQty = Number(res.active_quantity ?? includedQty);
                const purchasedQty = res.purchased_quantity !== undefined ? Number(res.purchased_quantity) : Math.max(0, activeQty - includedQty);
                const usedQty = res.used_quantity !== undefined ? Number(res.used_quantity) : undefined;
                const availQty = res.available_quantity !== undefined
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
      )}
    </div>
  );
};
