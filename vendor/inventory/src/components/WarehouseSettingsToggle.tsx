import React from 'react';

interface ToggleSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  activeColor?: string;
  compact?: boolean;
}

export const WarehouseToggleSwitch: React.FC<ToggleSwitchProps> = ({
  checked,
  onChange,
  activeColor = '#2563eb',
  compact = false,
}) => {
  const width = compact ? 44 : 48;
  const height = compact ? 24 : 26;
  const knobSize = compact ? 18 : 20;
  const knobLeft = checked ? `${width - knobSize - 3}px` : '3px';

  return (
    <label style={{ position: 'relative', display: 'inline-block', width: `${width}px`, height: `${height}px`, cursor: 'pointer', flexShrink: 0 }}>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        style={{ opacity: 0, width: 0, height: 0 }}
      />
      <span
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: checked ? activeColor : '#cbd5e1',
          borderRadius: `${height}px`,
          transition: '0.2s',
        }}
      >
        <span
          style={{
            position: 'absolute',
            height: `${knobSize}px`,
            width: `${knobSize}px`,
            left: knobLeft,
            bottom: '3px',
            backgroundColor: '#ffffff',
            borderRadius: '50%',
            transition: '0.2s',
            boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
          }}
        />
      </span>
    </label>
  );
};

interface PolicyRowProps {
  title: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  activeBg: string;
  activeColor: string;
  badgeBg: string;
  badgeColor: string;
  activeLabel?: string;
  inactiveLabel?: string;
  compact?: boolean;
}

export const WarehousePolicyRow: React.FC<PolicyRowProps> = ({
  title,
  description,
  checked,
  onChange,
  activeBg,
  activeColor,
  badgeBg,
  badgeColor,
  activeLabel = 'Enforced',
  inactiveLabel = 'Optional',
  compact = false,
}) => (
  <div
    style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: '0.75rem',
      padding: compact ? '0.85rem 1rem' : '1rem 1.25rem',
      borderRadius: '10px',
      border: '1px solid #f1f5f9',
      backgroundColor: checked ? activeBg : '#fafbfc',
    }}
  >
    <div style={{ maxWidth: compact ? '78%' : '80%' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
        <span style={{ fontWeight: 600, fontSize: compact ? '0.85rem' : '0.9rem', color: '#0f172a' }}>{title}</span>
        <span
          style={{
            fontSize: '0.7rem',
            fontWeight: 600,
            padding: '2px 8px',
            borderRadius: '12px',
            backgroundColor: checked ? badgeBg : '#f1f5f9',
            color: checked ? badgeColor : '#64748b',
          }}
        >
          {checked ? activeLabel : inactiveLabel}
        </span>
      </div>
      <p style={{ fontSize: compact ? '0.75rem' : '0.8rem', color: '#64748b', margin: '0.35rem 0 0 0' }}>{description}</p>
    </div>
    <WarehouseToggleSwitch checked={checked} onChange={onChange} activeColor={activeColor} compact={compact} />
  </div>
);
