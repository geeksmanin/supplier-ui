import React from 'react';
import { Type, X } from 'lucide-react';
import { SamwadFontSize, SamwadFontFamily, SamwadDisplaySettings } from '../../hooks/useSamwadSettings';
import { styles } from '../SettingsMobile.styles';

export interface MobileTypographyModalProps {
  isOpen: boolean;
  onClose: () => void;
  displaySettings: SamwadDisplaySettings;
  onUpdateSettings: (updates: Partial<SamwadDisplaySettings>) => void;
}

export const MobileTypographyModal: React.FC<MobileTypographyModalProps> = ({
  isOpen,
  onClose,
  displaySettings,
  onUpdateSettings,
}) => {
  if (!isOpen) return null;

  return (
    <div style={styles.modalOverlay} onClick={onClose} role="dialog" aria-modal="true">
      <div style={styles.modalSheet} onClick={(e) => e.stopPropagation()}>
        <div style={styles.modalHeader}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Type size={18} color="#7C3AED" />
            <h3 style={styles.modalTitle}>Chat Typography &amp; Font</h3>
          </div>
          <button type="button" onClick={onClose} style={styles.modalCloseBtn} title="Close">
            <X size={18} color="#64748B" />
          </button>
        </div>
        <div style={styles.modalBody}>
          <div style={{ marginBottom: '16px' }}>
            <div style={{ fontSize: '13px', fontWeight: 700, color: '#334155', marginBottom: '8px' }}>
              Font Size
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px' }}>
              {(['small', 'normal', 'large', 'xlarge'] as SamwadFontSize[]).map((sz) => {
                const isSelected = displaySettings.fontSize === sz;
                return (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => onUpdateSettings({ fontSize: sz })}
                    style={{
                      padding: '10px 4px',
                      borderRadius: '8px',
                      backgroundColor: isSelected ? '#008069' : '#F8FAFC',
                      color: isSelected ? '#FFFFFF' : '#334155',
                      border: isSelected ? '1px solid #008069' : '1px solid #E2E8F0',
                      fontWeight: isSelected ? 700 : 500,
                      fontSize: '12px',
                      cursor: 'pointer',
                      textTransform: 'capitalize',
                    }}
                  >
                    {sz}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div style={{ fontSize: '13px', fontWeight: 700, color: '#334155', marginBottom: '8px' }}>
              Font Family
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '6px' }}>
              {(['system', 'modern', 'compact', 'monospace'] as SamwadFontFamily[]).map((fam) => {
                const isSelected = displaySettings.fontFamily === fam;
                return (
                  <button
                    key={fam}
                    type="button"
                    onClick={() => onUpdateSettings({ fontFamily: fam })}
                    style={{
                      padding: '10px 8px',
                      borderRadius: '8px',
                      backgroundColor: isSelected ? '#7C3AED' : '#F8FAFC',
                      color: isSelected ? '#FFFFFF' : '#334155',
                      border: isSelected ? '1px solid #7C3AED' : '1px solid #E2E8F0',
                      fontWeight: isSelected ? 700 : 500,
                      fontSize: '12px',
                      cursor: 'pointer',
                      textTransform: 'capitalize',
                    }}
                  >
                    {fam}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
