import React from 'react';
import { Volume2, Check, X } from 'lucide-react';
import { styles } from '../SettingsMobile.styles';

export interface MobileToneModalProps {
  isOpen: boolean;
  onClose: () => void;
  tone: string;
  onSelectTone: (tone: string) => void;
}

export const MobileToneModal: React.FC<MobileToneModalProps> = ({
  isOpen,
  onClose,
  tone,
  onSelectTone,
}) => {
  if (!isOpen) return null;

  return (
    <div style={styles.modalOverlay} onClick={onClose} role="dialog" aria-modal="true">
      <div style={styles.modalSheet} onClick={(e) => e.stopPropagation()}>
        <div style={styles.modalHeader}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Volume2 size={18} color="#008069" />
            <h3 style={styles.modalTitle}>Notification Tone</h3>
          </div>
          <button type="button" onClick={onClose} style={styles.modalCloseBtn} title="Close">
            <X size={18} color="#64748B" />
          </button>
        </div>
        <div style={styles.modalBody}>
          {['WhatsApp Classic', 'Subtle Chime', 'Breeze', 'Mute / Silent'].map((toneOption) => {
            const isSelected = tone === toneOption;
            return (
              <button
                key={toneOption}
                type="button"
                onClick={() => onSelectTone(toneOption)}
                style={{
                  ...styles.optionRow,
                  backgroundColor: isSelected ? '#F0FDF4' : 'transparent',
                  borderColor: isSelected ? '#86EFAC' : '#F1F5F9',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontSize: '14px', fontWeight: isSelected ? 600 : 500, color: '#111B21' }}>
                    {toneOption}
                  </span>
                </div>
                {isSelected && <Check size={18} color="#008069" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
