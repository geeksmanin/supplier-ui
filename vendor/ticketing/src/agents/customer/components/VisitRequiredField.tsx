import React from 'react';
import { MapPin } from 'lucide-react';

export interface VisitRequiredFieldProps {
  visitRequired: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
  maxWidth?: string;
  fieldLabel?: string;
  remoteLabel?: string;
  visitLabel?: string;
}

const fieldWrapperStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '6px',
};

const labelStyle: React.CSSProperties = {
  fontSize: '12px',
  fontWeight: 600,
  color: '#475569',
  display: 'flex',
  alignItems: 'center',
  gap: '4px',
};

const getToggleBtnStyle = (active: boolean, tone: 'neutral' | 'visit'): React.CSSProperties => {
  if (tone === 'visit') {
    return {
      flex: 1,
      padding: '8px',
      borderRadius: '6px',
      fontSize: '12px',
      fontWeight: active ? 700 : 500,
      backgroundColor: active ? '#e0f2fe' : '#f8fafc',
      color: active ? '#0369a1' : '#64748b',
      border: active ? '1px solid #38bdf8' : '1px solid #e2e8f0',
      cursor: 'pointer',
    };
  }
  return {
    flex: 1,
    padding: '8px',
    borderRadius: '6px',
    fontSize: '12px',
    fontWeight: active ? 700 : 500,
    backgroundColor: active ? '#e2e8f0' : '#f8fafc',
    color: active ? '#0f172a' : '#64748b',
    border: active ? '1px solid #94a3b8' : '1px solid #e2e8f0',
    cursor: 'pointer',
  };
};

export const VisitRequiredField: React.FC<VisitRequiredFieldProps> = ({
  visitRequired,
  onChange,
  disabled = false,
  maxWidth,
  fieldLabel = 'Visit Required?',
  remoteLabel = 'No (Remote)',
  visitLabel = '🏠 Yes, Visit Required',
}) => {
  const rowStyle: React.CSSProperties = maxWidth
    ? { display: 'flex', gap: '8px', maxWidth }
    : { display: 'flex', gap: '8px' };

  return (
    <div style={fieldWrapperStyle}>
      <label style={labelStyle}>
        <MapPin size={14} color="#0284c7" />
        {fieldLabel}
      </label>
      <div style={rowStyle}>
        <button
          type="button"
          data-testid="ticket-visit-required-no"
          aria-pressed={!visitRequired}
          onClick={() => onChange(false)}
          disabled={disabled}
          style={getToggleBtnStyle(!visitRequired, 'neutral')}
        >
          {remoteLabel}
        </button>
        <button
          type="button"
          data-testid="ticket-visit-required-yes"
          aria-pressed={visitRequired}
          onClick={() => onChange(true)}
          disabled={disabled}
          style={getToggleBtnStyle(visitRequired, 'visit')}
        >
          {visitLabel}
        </button>
      </div>
    </div>
  );
};
