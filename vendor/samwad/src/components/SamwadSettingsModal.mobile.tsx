import React from 'react';
import { X, MapPin, RotateCcw, Check, Building2 } from 'lucide-react';
import { SamvadLogo } from './SamvadLogo';
import { SamwadFontSize, SamwadFontFamily } from '../hooks/useSamwadSettings';
import { SamwadSettingsModalViewProps } from './SamwadSettingsModal.types';

const overlayStyle: React.CSSProperties = {
  position: 'fixed',
  inset: 0,
  backgroundColor: 'rgba(15, 23, 42, 0.65)',
  backdropFilter: 'blur(6px)',
  WebkitBackdropFilter: 'blur(6px)',
  zIndex: 99999,
  display: 'flex',
  alignItems: 'flex-end',
  justifyContent: 'center',
  boxSizing: 'border-box',
};

const sheetStyle: React.CSSProperties = {
  width: '100%',
  maxHeight: '85vh',
  backgroundColor: '#FFFFFF',
  borderTopLeftRadius: 20,
  borderTopRightRadius: 20,
  overflow: 'hidden',
  display: 'flex',
  flexDirection: 'column',
  boxSizing: 'border-box',
};

const fontSizes: { id: SamwadFontSize; label: string; desc: string }[] = [
  { id: 'small', label: 'Small', desc: '12.5px' },
  { id: 'normal', label: 'Normal', desc: '14px' },
  { id: 'large', label: 'Large', desc: '16px' },
  { id: 'xlarge', label: 'X-Large', desc: '18px' },
];

const fontFamilies: { id: SamwadFontFamily; label: string; desc: string }[] = [
  { id: 'system', label: 'System', desc: 'Default' },
  { id: 'modern', label: 'Modern', desc: 'Inter' },
  { id: 'compact', label: 'Compact', desc: 'SF Compact' },
  { id: 'monospace', label: 'Mono', desc: 'SF Mono' },
];

export const SamwadSettingsModalMobile: React.FC<SamwadSettingsModalViewProps> = ({
  isOpen,
  onClose,
  activeBranch,
  activeBranchDetails,
  availableBranches,
  isMultiBranch,
  setActiveBranch,
  settings,
  updateSettings,
  resetDefaults,
}) => {
  if (!isOpen) return null;

  const handleBranchSwitch = (code: string) => {
    if (code === activeBranch) return;
    setActiveBranch(code);
  };

  return (
    <div style={overlayStyle} onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="samwad-settings-mobile-title">
      <div style={sheetStyle} onClick={(e) => e.stopPropagation()}>
        {/* Drag Handle & Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', borderBottom: '1px solid #F1F5F9' }}>
          <div>
            <h3 id="samwad-settings-mobile-title" style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#0F172A' }}>
              Display &amp; Branch Settings
            </h3>
            <span style={{ fontSize: 11, color: '#64748B' }}>Configure operating branch &amp; chat typography</span>
          </div>
          <button type="button" onClick={onClose} style={{ background: 'none', border: 'none', padding: 4, cursor: 'pointer' }}>
            <X size={20} color="#64748B" />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: 16, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Branch Section */}
          <div style={{ backgroundColor: '#F8FAFC', borderRadius: 12, padding: 12, border: '1px solid #E2E8F0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 700, color: '#334155', textTransform: 'uppercase', marginBottom: 8 }}>
              <MapPin size={14} color="#008069" />
              <span>Operating Branch</span>
            </div>
            {isMultiBranch && availableBranches && availableBranches.length > 1 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {availableBranches.map((b) => {
                  const isSelected = activeBranch === b.code;
                  return (
                    <button key={b.code} type="button" onClick={() => handleBranchSwitch(b.code)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', borderRadius: 8, backgroundColor: isSelected ? '#EFF6FF' : '#FFFFFF', border: isSelected ? '1.5px solid #2563EB' : '1px solid #E2E8F0' }}>
                      <div style={{ textAlign: 'left' }}>
                        <div style={{ fontSize: 13, fontWeight: 600, color: isSelected ? '#1E3A8A' : '#111B21' }}>{b.name}</div>
                        <div style={{ fontSize: 11, color: '#64748B' }}>Code: {b.code} {b.is_head_office ? '• Head Office' : ''}</div>
                      </div>
                      {isSelected && <Check size={16} color="#2563EB" />}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 10, backgroundColor: '#FFFFFF', borderRadius: 8, border: '1px solid #E2E8F0' }}>
                <Building2 size={18} color="#008069" />
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{activeBranchDetails?.name || activeBranch || 'Head Office'}</div>
                  <div style={{ fontSize: 11, color: '#64748B' }}>Code: {activeBranch || 'HQ'}</div>
                </div>
              </div>
            )}
          </div>

          {/* Font Size */}
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 8 }}>Font Size</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
              {fontSizes.map((f) => (
                <button key={f.id} type="button" onClick={() => updateSettings({ fontSize: f.id })} style={{ padding: '8px 4px', borderRadius: 8, backgroundColor: settings.fontSize === f.id ? '#008069' : '#F8FAFC', color: settings.fontSize === f.id ? '#FFFFFF' : '#334155', border: '1px solid #E2E8F0', fontWeight: 600, fontSize: 12 }}>
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Font Family */}
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 8 }}>Font Family</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 6 }}>
              {fontFamilies.map((f) => (
                <button key={f.id} type="button" onClick={() => updateSettings({ fontFamily: f.id })} style={{ padding: '8px 10px', borderRadius: 8, backgroundColor: settings.fontFamily === f.id ? '#7C3AED' : '#F8FAFC', color: settings.fontFamily === f.id ? '#FFFFFF' : '#334155', border: '1px solid #E2E8F0', fontWeight: 600, fontSize: 12 }}>
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* App Info & Version */}
          <div style={{ padding: '10px 12px', backgroundColor: '#F8FAFC', borderRadius: 10, border: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <SamvadLogo size={20} />
              <div>
                <div style={{ fontSize: 12.5, fontWeight: 700, color: '#0F172A' }}>संवाद Samvad</div>
                <div style={{ fontSize: 11, color: '#64748B', marginTop: 1 }}>
                  Version: <strong style={{ color: '#008069' }}>{(typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : 'samvad-v1.0.0').replace('samvad-', '')}</strong>
                </div>
              </div>
            </div>
            <div style={{ fontSize: 10.5, color: '#94A3B8', textAlign: 'right' }}>
              {typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : 'samvad-v1.0.0'}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderTop: '1px solid #F1F5F9' }}>
          <button type="button" onClick={resetDefaults} style={{ display: 'flex', alignItems: 'center', gap: 4, background: 'none', border: 'none', color: '#64748B', fontSize: 12, fontWeight: 600 }}>
            <RotateCcw size={13} />
            <span>Reset</span>
          </button>
          <button type="button" onClick={onClose} style={{ backgroundColor: '#008069', color: '#FFFFFF', border: 'none', borderRadius: 8, padding: '8px 18px', fontSize: 13, fontWeight: 700 }}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
