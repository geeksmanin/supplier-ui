import React from 'react';
import { Type, RotateCcw } from 'lucide-react';
import {
  SamwadDisplaySettings,
  SamwadFontSize,
  SamwadFontFamily,
} from '../../../hooks/useSamwadSettings';

interface AppearanceTypographyCardProps {
  settings: SamwadDisplaySettings;
  onUpdateSettings: (settings: Partial<SamwadDisplaySettings>) => void;
  onResetDefaults: () => void;
}

const fontSizes: { id: SamwadFontSize; label: string; desc: string }[] = [
  { id: 'small', label: 'Small', desc: '12.5px' },
  { id: 'normal', label: 'Normal', desc: '14px (Default)' },
  { id: 'large', label: 'Large', desc: '16px' },
  { id: 'xlarge', label: 'X-Large', desc: '18px' },
];

const fontFamilies: { id: SamwadFontFamily; label: string; desc: string }[] = [
  { id: 'system', label: 'System Default', desc: 'SF Pro / Segoe UI' },
  { id: 'modern', label: 'Clean Modern', desc: 'Inter Sans' },
  { id: 'compact', label: 'Compact', desc: 'High-Density Scanning' },
  { id: 'monospace', label: 'Monospace', desc: 'Code & Numeric Ledgers' },
];

export const AppearanceTypographyCard: React.FC<AppearanceTypographyCardProps> = ({
  settings,
  onUpdateSettings,
  onResetDefaults,
}) => {
  return (
    <div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 10,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 7,
            fontSize: '0.82rem',
            fontWeight: 700,
            color: '#1E293B',
            textTransform: 'uppercase',
          }}
        >
          <Type size={16} color="#008069" />
          <span>Chat Typography &amp; Font Size</span>
        </div>
        <button
          type="button"
          onClick={onResetDefaults}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            background: 'none',
            border: 'none',
            color: '#64748B',
            fontSize: '0.72rem',
            cursor: 'pointer',
          }}
        >
          <RotateCcw size={12} color="#64748B" />
          Reset
        </button>
      </div>

      {/* Font Size Pills */}
      <div style={{ marginBottom: 12 }}>
        <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748B', marginBottom: 6 }}>
          FONT SIZE
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
          {fontSizes.map((f) => {
            const isSelected = settings.fontSize === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => onUpdateSettings({ fontSize: f.id })}
                style={{
                  padding: '6px 4px',
                  borderRadius: 8,
                  border: isSelected ? '1.5px solid #008069' : '1px solid #CBD5E1',
                  backgroundColor: isSelected ? '#E8F5E9' : '#FFFFFF',
                  color: isSelected ? '#00695C' : '#1E293B',
                  fontSize: '0.76rem',
                  fontWeight: isSelected ? 700 : 500,
                  cursor: 'pointer',
                  textAlign: 'center',
                }}
              >
                <div>{f.label}</div>
                <div style={{ fontSize: '0.64rem', color: '#64748B' }}>{f.desc}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Font Family Pills */}
      <div>
        <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748B', marginBottom: 6 }}>
          FONT FAMILY
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 6 }}>
          {fontFamilies.map((fam) => {
            const isSelected = settings.fontFamily === fam.id;
            return (
              <button
                key={fam.id}
                type="button"
                onClick={() => onUpdateSettings({ fontFamily: fam.id })}
                style={{
                  padding: '8px 10px',
                  borderRadius: 8,
                  border: isSelected ? '1.5px solid #008069' : '1px solid #CBD5E1',
                  backgroundColor: isSelected ? '#E8F5E9' : '#FFFFFF',
                  color: isSelected ? '#00695C' : '#1E293B',
                  fontSize: '0.78rem',
                  fontWeight: isSelected ? 700 : 500,
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <div style={{ fontWeight: 600 }}>{fam.label}</div>
                <div style={{ fontSize: '0.68rem', color: '#64748B' }}>{fam.desc}</div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
