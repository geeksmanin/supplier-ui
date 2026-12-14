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
          }))}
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
            gap: '8px 16px',
            justifyContent: 'space-between',
          }}
        >
          <span>Plan: <strong>{selectedDisplayName}</strong></span>
          <span>
            Status:{' '}
            <strong
              style={{
                color: isExpired
                  ? 'var(--color-danger-text, rgb(220, 38, 38))'
                  : 'var(--color-accent-text, rgb(124, 58, 237))',
              }}
            >
              {selected.status}
            </strong>
          </span>
          {selected.organisation_name && (
            <span>Org: <strong>{selected.organisation_name}</strong></span>
          )}
          {selected.valid_until && (
            <span>Valid Until: <strong>{new Date(selected.valid_until).toLocaleDateString()}</strong></span>
          )}
        </div>
      )}
    </div>
  );
};
