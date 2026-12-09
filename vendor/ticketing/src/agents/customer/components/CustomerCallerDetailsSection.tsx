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
  border: '1px solid #cbd5e1',
  boxSizing: 'border-box',
};

const labelStyle: React.CSSProperties = {
  fontSize: '11px',
  color: '#64748b',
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
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        padding: compact ? '10px' : '12px',
        backgroundColor: '#f8fafc',
        borderRadius: '8px',
        border: '1px solid #e2e8f0',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <label
          style={{
            fontSize: '12px',
            fontWeight: 700,
            color: '#334155',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
          }}
        >
          <User size={14} color="#008069" />
          {compact ? 'Contact & Caller (Auto-filled)' : 'Contact & Caller Information (Auto-filled)'}
        </label>
        <span style={{ fontSize: '11px', color: '#64748b' }}>Editable</span>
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
