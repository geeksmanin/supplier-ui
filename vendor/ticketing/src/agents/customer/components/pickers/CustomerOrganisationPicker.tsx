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
          color: '#475569',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
        }}
      >
        <Building2 size={14} color="#008069" />
        Select Organisation <span style={{ color: '#ef4444' }}>*</span>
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
