import React from 'react';
import { Globe, Check, X } from 'lucide-react';
import { styles } from '../SettingsMobile.styles';

export interface MobileLanguageModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: string;
  onSelectLanguage: (lang: string) => void;
}

export const MobileLanguageModal: React.FC<MobileLanguageModalProps> = ({
  isOpen,
  onClose,
  language,
  onSelectLanguage,
}) => {
  if (!isOpen) return null;

  return (
    <div style={styles.modalOverlay} onClick={onClose} role="dialog" aria-modal="true">
      <div style={styles.modalSheet} onClick={(e) => e.stopPropagation()}>
        <div style={styles.modalHeader}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Globe size={18} color="#2563EB" />
            <h3 style={styles.modalTitle}>App Language</h3>
          </div>
          <button type="button" onClick={onClose} style={styles.modalCloseBtn} title="Close">
            <X size={18} color="#64748B" />
          </button>
        </div>
        <div style={styles.modalBody}>
          {[
            { id: 'English / हिन्दी', title: 'English / हिन्दी (Bilingual)', desc: 'Standard dual-language interface' },
            { id: 'English', title: 'English', desc: 'English only format' },
            { id: 'हिन्दी', title: 'हिन्दी (Hindi)', desc: 'Devanagari script format' },
          ].map((langOption) => {
            const isSelected = language === langOption.id;
            return (
              <button
                key={langOption.id}
                type="button"
                onClick={() => onSelectLanguage(langOption.id)}
                style={{
                  ...styles.optionRow,
                  backgroundColor: isSelected ? '#EFF6FF' : 'transparent',
                  borderColor: isSelected ? '#93C5FD' : '#F1F5F9',
                  alignItems: 'flex-start',
                  padding: '12px 14px',
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', textAlign: 'left' }}>
                  <span style={{ fontSize: '14px', fontWeight: isSelected ? 600 : 500, color: '#111B21' }}>
                    {langOption.title}
                  </span>
                  <span style={{ fontSize: '12px', color: '#64748B' }}>{langOption.desc}</span>
                </div>
                {isSelected && <Check size={18} color="#2563EB" style={{ marginTop: '2px', flexShrink: 0 }} />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
