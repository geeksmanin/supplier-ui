import React, { useMemo } from 'react';
import { Select, SelectOption } from '@geeksman/core-ui';
import { useContactDesignations } from '../../../hooks/useContactDesignations';

export interface DesignationSelectProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  customerScope?: boolean;
  compact?: boolean;
  style?: React.CSSProperties;
  testId?: string;
}

export const DesignationSelect: React.FC<DesignationSelectProps> = ({
  value,
  onChange,
  placeholder = 'Select Designation *',
  disabled = false,
  customerScope = false,
  compact = false,
  style,
  testId = 'designation-select',
}) => {
  const { options } = useContactDesignations(customerScope);

  const mergedOptions: SelectOption[] = useMemo(() => {
    const trimmed = (value || '').trim();
    const base: SelectOption[] = options.map((opt) => ({
      value: opt.value,
      label: opt.label,
    }));
    if (trimmed && !base.some((o) => o.value.toLowerCase() === trimmed.toLowerCase())) {
      return [{ value: trimmed, label: trimmed }, ...base];
    }
    return base;
  }, [options, value]);

  return (
    <div
      data-testid={testId}
      style={{
        minWidth: compact ? '155px' : '180px',
        width: '100%',
        ...style,
      }}
    >
      <Select
        value={value || ''}
        onChange={(val) => onChange(String(Array.isArray(val) ? (val[0] || '') : (val || '')))}
        options={mergedOptions}
        placeholder={placeholder}
        disabled={disabled}
      />
    </div>
  );
};
