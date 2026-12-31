import React from 'react';
import { Sparkles, ChevronDown, Edit3 } from 'lucide-react';
import { styles } from '../SettingsMobile.styles';

export type AccordionSection = 'status' | 'preferences' | 'apps' | 'version' | null;

export * from './PreferencesAccordion';
export * from './AppVersionAccordions';

export interface StatusAccordionProps {
  isExpanded: boolean;
  onToggle: () => void;
  bio: string;
  onEditBio: () => void;
}

export const StatusAccordion: React.FC<StatusAccordionProps> = ({
  isExpanded,
  onToggle,
  bio,
  onEditBio,
}) => {
  return (
    <section style={styles.accordionCard}>
      <button
        id="accordion-header-status"
        type="button"
        aria-expanded={isExpanded}
        aria-controls="accordion-content-status"
        onClick={onToggle}
        style={styles.accordionHeaderBtn}
      >
        <div style={styles.accordionHeaderLeft}>
          <div style={styles.accordionIconBoxGreen || styles.accordionIconBox}>
            <Sparkles size={17} />
          </div>
          <div style={styles.accordionTitleCol}>
            <span style={styles.accordionTitle}>Status &amp; About</span>
            {!isExpanded && <span style={styles.accordionSubtitle}>"{bio}"</span>}
          </div>
        </div>
        <ChevronDown
          size={18}
          color="#64748B"
          style={{
            transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
            flexShrink: 0,
          }}
        />
      </button>

      <div
        id="accordion-content-status"
        role="region"
        aria-labelledby="accordion-header-status"
        style={{
          display: 'grid',
          gridTemplateRows: isExpanded ? '1fr' : '0fr',
          transition: 'grid-template-rows 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      >
        <div style={styles.overflowHidden}>
          <div style={styles.accordionContentInner}>
            <div style={styles.bioTextContent}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
                <p style={styles.bioText}>"{bio}"</p>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onEditBio();
                  }}
                  style={styles.inlineActionBtn}
                  aria-label="Edit Status Bio"
                >
                  <Edit3 size={15} color="#008069" />
                  <span>Edit</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
