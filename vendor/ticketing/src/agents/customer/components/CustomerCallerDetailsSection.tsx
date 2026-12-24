import React from 'react';
import { User } from 'lucide-react';

interface CustomerCallerDetailsSectionProps {
  callerName: string;
  onCallerNameChange: (val: string) => void;
  callerPhone: string;
  onCallerPhoneChange: (val: string) => void;
  callerEmail: string;
  onCallerEmailChange: (val: string) => void;
  callerDesignation: string;
  onCallerDesignationChange: (val: string) => void;
  disabled?: boolean;
  compact?: boolean;
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '7px 10px',
  fontSize: '12px',
  borderRadius: '6px',
  border: '1px solid var(--color-border-default, rgb(203, 213, 225))',
  boxSizing: 'border-box',
};

const labelStyle: React.CSSProperties = {
  fontSize: '11px',
  color: 'var(--color-text-secondary, rgb(100, 116, 139))',
  display: 'block',
  marginBottom: '2px',
};

export const CustomerCallerDetailsSection: React.FC<CustomerCallerDetailsSectionProps> = ({
  callerName,
  onCallerNameChange,
  callerPhone,
  onCallerPhoneChange,
  callerEmail,
  onCallerEmailChange,
  callerDesignation,
  onCallerDesignationChange,
  disabled = false,
  compact = false,
}) => {
  return (
    <div
      data-testid="customer-caller-details-section"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        padding: compact ? '10px' : '12px',
        backgroundColor: 'var(--color-surface-subtle, rgb(248, 250, 252))',
        borderRadius: '8px',
        border: '1px solid var(--color-border-subtle, rgb(226, 232, 240))',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <label
          style={{
            fontSize: '12px',
            fontWeight: 700,
            color: 'var(--color-text-primary, rgb(51, 65, 85))',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
          }}
        >
          <User size={14} color="var(--color-primary, rgb(0, 128, 105))" />
          {compact ? 'Contact & Caller (Auto-filled)' : 'Contact & Caller Information (Auto-filled)'}
        </label>
        <span style={{ fontSize: '11px', color: 'var(--color-text-secondary, rgb(100, 116, 139))' }}>Editable</span>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: compact ? '1fr 1fr' : 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '8px',
        }}
      >
        <div>
          <label style={labelStyle}>Caller Name</label>
          <input
            type="text"
            value={callerName}
            onChange={(e) => onCallerNameChange(e.target.value)}
            placeholder="Your Name"
            disabled={disabled}
            style={inputStyle}
          />
        </div>
        <div>
          <label style={labelStyle}>Contact Phone</label>
          <input
            type="tel"
            value={callerPhone}
            onChange={(e) => onCallerPhoneChange(e.target.value)}
            placeholder="Phone number"
            disabled={disabled}
            style={inputStyle}
          />
        </div>
        <div>
          <label style={labelStyle}>Contact Email</label>
          <input
            type="email"
            value={callerEmail}
            onChange={(e) => onCallerEmailChange(e.target.value)}
            placeholder="Email address"
            disabled={disabled}
            style={inputStyle}
          />
        </div>
        <div>
          <label style={labelStyle}>Designation</label>
          <input
            type="text"
            value={callerDesignation}
            onChange={(e) => onCallerDesignationChange(e.target.value)}
            placeholder="e.g. Manager, Customer"
            disabled={disabled}
            style={inputStyle}
          />
        </div>
      </div>
    </div>
  );
};
