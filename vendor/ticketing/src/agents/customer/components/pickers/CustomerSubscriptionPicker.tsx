import React from 'react';
import { Award } from 'lucide-react';
import { Select } from '@geeksman/core-ui';
import { CustomerReferenceSubscription } from '../../../../types/customerSupport';

interface CustomerSubscriptionPickerProps {
  subscriptions: CustomerReferenceSubscription[];
  selectedSubscriptionId: string;
  onSelectSubscription: (id: string, name: string) => void;
  disabled?: boolean;
}

export const CustomerSubscriptionPicker: React.FC<CustomerSubscriptionPickerProps> = ({
  subscriptions,
  selectedSubscriptionId,
  onSelectSubscription,
  disabled = false,
}) => {
  const selected = subscriptions.find((s) => s.id === selectedSubscriptionId);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <label style={{ fontSize: '12px', fontWeight: 600, color: '#475569', display: 'flex', alignItems: 'center', gap: '6px' }}>
        <Award size={14} color="#8b5cf6" />
        Select Subscription / License <span style={{ color: '#ef4444' }}>*</span>
      </label>

      <Select
        value={selectedSubscriptionId}
        onChange={(val) => {
          const id = String(val || '');
          const sub = subscriptions.find((s) => s.id === id);
          onSelectSubscription(id, sub ? `${sub.name} (${sub.plan_name})` : '');
        }}
        disabled={disabled}
        placeholder={`-- Choose a subscription (${subscriptions.length} available) --`}
        options={subscriptions.map((sub) => ({
          value: sub.id,
          label: `${sub.name} · ${sub.plan_name} (${sub.status})`,
        }))}
      />

      {selected && (
        <div
          style={{
            padding: '10px 12px',
            borderRadius: '8px',
            backgroundColor: '#f5f3ff',
            border: '1px solid #ddd6fe',
            fontSize: '12px',
            display: 'flex',
            justifyContent: 'space-between',
          }}
        >
          <span>Plan: <strong>{selected.plan_name}</strong></span>
          <span>Status: <strong style={{ color: '#7c3aed' }}>{selected.status}</strong></span>
          {selected.valid_until && (
            <span>Valid Until: <strong>{new Date(selected.valid_until).toLocaleDateString()}</strong></span>
          )}
        </div>
      )}
    </div>
  );
};
