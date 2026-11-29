import React from 'react';
import { Select } from '@geeksman/core-ui';
import { BusinessRelationSelectorProps } from './BusinessRelationSelector.types';
import { orgFormStyles } from '../OrganisationForm.styles';

export const BusinessRelationSelectorMobile: React.FC<BusinessRelationSelectorProps> = ({
  relationType,
  onChange,
  options: customOptions,
  allowBoth = false,
  disabled = false,
  label = 'Business Relation Type *',
}) => {
  const defaultOptions = [
    { value: 'CUSTOMER', label: 'Customer / Client' },
    { value: 'SUPPLIER', label: 'Supplier / Vendor' },
    ...(allowBoth ? [{ value: 'BOTH', label: 'Both (Customer & Supplier)' }] : []),
  ];

  const selectOptions = customOptions && customOptions.length > 0 ? customOptions : defaultOptions;

  return (
    <div style={{ marginBottom: 14 }}>
      {label && (
        <label
          style={orgFormStyles.labelStyle || {
            display: 'block',
            fontSize: 12.5,
            fontWeight: 600,
            marginBottom: 6,
          }}
        >
          {label}
        </label>
      )}

      <Select
        options={selectOptions}
        value={relationType}
        onChange={(val) => {
          const selected = Array.isArray(val) ? val[0] : val;
          onChange(selected || 'CUSTOMER');
        }}
        disabled={disabled}
      />
    </div>
  );
};
