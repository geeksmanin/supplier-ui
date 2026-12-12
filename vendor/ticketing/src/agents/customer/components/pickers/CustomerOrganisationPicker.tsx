import React from 'react';
import { Building2 } from 'lucide-react';
import { Select } from '@geeksman/core-ui';
import { CustomerReferenceOrganisation } from '../../../../types/customerSupport';

interface CustomerOrganisationPickerProps {
  organisations: CustomerReferenceOrganisation[];
  selectedOrganisationId: string;
  onSelectOrganisation: (orgId: string) => void;
  disabled?: boolean;
}

export const CustomerOrganisationPicker: React.FC<CustomerOrganisationPickerProps> = ({
  organisations,
  selectedOrganisationId,
  onSelectOrganisation,
  disabled = false,
}) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <label
        style={{
          fontSize: '12px',
          fontWeight: 600,
          color: 'var(--color-text-primary, rgb(71, 85, 105))',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
        }}
      >
        <Building2 size={14} color="var(--color-primary, rgb(0, 128, 105))" />
        Select Organisation <span style={{ color: 'var(--color-danger, rgb(239, 68, 68))' }}>*</span>
      </label>

      <div data-testid="customer-org-picker">
        <Select
          value={selectedOrganisationId}
          onChange={(val) => onSelectOrganisation(String(val || ''))}
          disabled={disabled}
          placeholder={`-- Choose an organisation (${organisations.length} available) --`}
          options={organisations.map((org) => ({
            value: org.id,
            label: org.code ? `${org.name} (${org.code})` : org.name,
          }))}
        />
      </div>
    </div>
  );
};
