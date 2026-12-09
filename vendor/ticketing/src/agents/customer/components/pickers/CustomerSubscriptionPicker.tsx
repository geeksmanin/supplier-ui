import React from 'react';
import { Award } from 'lucide-react';
import { Select } from '@geeksman/core-ui';
import { CustomerReferenceSubscription } from '../../../../types/customerSupport';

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
  const isExpired = selected?.status?.toUpperCase().includes('EXPIRED');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <label style={{ fontSize: '12px', fontWeight: 600, color: '#475569', display: 'flex', alignItems: 'center', gap: '6px' }}>
        <Award size={14} color="#8b5cf6" />
        Select Subscription / License <span style={{ color: '#ef4444' }}>*</span>
      </label>

      <div data-testid="customer-sub-picker">
        <Select
          value={selectedSubscriptionId}
          onChange={(val) => {
            const id = String(val || '');
            const sub = subscriptions.find((s) => s.id === id);
            onSelectSubscription(id, sub ? `${sub.name} (${sub.plan_name})` : '');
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
            label: `${sub.name} · ${sub.plan_name} (${sub.status})`,
          }))}
        />
      </div>

      {selected && (
        <div
          style={{
            padding: '10px 12px',
            borderRadius: '8px',
            backgroundColor: isExpired ? '#fef2f2' : '#f5f3ff',
            border: isExpired ? '1px solid #fecaca' : '1px solid #ddd6fe',
            fontSize: '12px',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '8px 16px',
            justifyContent: 'space-between',
          }}
        >
          <span>Plan: <strong>{selected.plan_name}</strong></span>
          <span>
            Status:{' '}
            <strong style={{ color: isExpired ? '#dc2626' : '#7c3aed' }}>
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
