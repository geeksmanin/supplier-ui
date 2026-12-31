import React from 'react';
import {
  Settings,
  MapPin,
  Type,
  Bell,
  Globe,
  Database,
  Bot,
  ChevronRight,
  ChevronDown,
} from 'lucide-react';
import { styles } from '../SettingsMobile.styles';

export interface PreferencesAccordionProps {
  isExpanded: boolean;
  onToggle: () => void;
  activeBranch: string;
  tone: string;
  language: string;
  fontSize: string;
  cachedCount: number | null;
  pendingOutboxCount?: number;
  activeAgentsCount?: number;
  onOpenBranch: () => void;
  onOpenTypography: () => void;
  onOpenTone: () => void;
  onOpenLanguage: () => void;
  onOpenSync: () => void;
  onOpenAgents?: () => void;
}

export const PreferencesAccordion: React.FC<PreferencesAccordionProps> = ({
  isExpanded,
  onToggle,
  activeBranch,
  tone,
  language,
  fontSize,
  cachedCount,
  pendingOutboxCount = 0,
  activeAgentsCount,
  onOpenBranch,
  onOpenTypography,
  onOpenTone,
  onOpenLanguage,
  onOpenSync,
  onOpenAgents,
}) => {
  return (
    <section style={styles.accordionCard}>
      <button
        id="accordion-header-preferences"
        type="button"
        aria-expanded={isExpanded}
        aria-controls="accordion-content-preferences"
        onClick={onToggle}
        style={styles.accordionHeaderBtn}
      >
        <div style={styles.accordionHeaderLeft}>
          <div style={styles.accordionIconBoxBlue || styles.accordionIconBox}>
            <Settings size={17} />
          </div>
          <div style={styles.accordionTitleCol}>
            <span style={styles.accordionTitle}>Preferences</span>
            {!isExpanded && (
              <span style={styles.accordionSubtitle}>
                {tone} • {language}
              </span>
            )}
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
        id="accordion-content-preferences"
        role="region"
        aria-labelledby="accordion-header-preferences"
        style={{
          display: 'grid',
          gridTemplateRows: isExpanded ? '1fr' : '0fr',
          transition: 'grid-template-rows 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      >
        <div style={styles.overflowHidden}>
          <div style={styles.accordionContentInner}>
            {/* Operating Branch Row */}
            <button
              type="button"
              style={styles.listRow}
              onClick={onOpenBranch}
            >
              <div style={styles.rowLeft}>
                <div style={styles.rowIconContainerBlue || styles.rowIconContainer}>
                  <MapPin size={18} />
                </div>
                <div style={styles.rowLabelWrapper}>
                  <span style={styles.rowLabel}>Operating Branch</span>
                  <span style={styles.rowSubtitle}>Active warehouse &amp; transaction tenancy</span>
                </div>
              </div>
              <div style={styles.rowRight}>
                <span style={styles.activeBranchBadge || styles.rowValue}>
                  {activeBranch || 'HQ'}
                </span>
                <ChevronRight size={16} color="#94A3B8" />
              </div>
            </button>

            {/* Chat Typography Row */}
            <button
              type="button"
              style={styles.listRow}
              onClick={onOpenTypography}
            >
              <div style={styles.rowLeft}>
                <div style={styles.rowIconContainerPurple || styles.rowIconContainer}>
                  <Type size={18} />
                </div>
                <div style={styles.rowLabelWrapper}>
                  <span style={styles.rowLabel}>Chat Typography &amp; Font</span>
                  <span style={styles.rowSubtitle}>Font size ({fontSize}) &amp; style</span>
                </div>
              </div>
              <div style={styles.rowRight}>
                <span style={styles.rowValue}>{fontSize}</span>
                <ChevronRight size={16} color="#94A3B8" />
              </div>
            </button>

            {/* Notification Tone Row */}
            <button
              type="button"
              style={styles.listRow}
              onClick={onOpenTone}
            >
              <div style={styles.rowLeft}>
                <div style={styles.rowIconContainerGreen || styles.rowIconContainer}>
                  <Bell size={18} />
                </div>
                <div style={styles.rowLabelWrapper}>
                  <span style={styles.rowLabel}>Notification Tones</span>
                  <span style={styles.rowSubtitle}>Sound for incoming messages</span>
                </div>
              </div>
              <div style={styles.rowRight}>
                <span style={styles.rowValue}>{tone}</span>
                <ChevronRight size={16} color="#94A3B8" />
              </div>
            </button>

            {/* App Language Row */}
            <button
              type="button"
              style={styles.listRow}
              onClick={onOpenLanguage}
            >
              <div style={styles.rowLeft}>
                <div style={styles.rowIconContainerBlue || styles.rowIconContainer}>
                  <Globe size={18} />
                </div>
                <div style={styles.rowLabelWrapper}>
                  <span style={styles.rowLabel}>App Language</span>
                  <span style={styles.rowSubtitle}>Interface &amp; typing format</span>
                </div>
              </div>
              <div style={styles.rowRight}>
                <span style={styles.rowValue}>{language}</span>
                <ChevronRight size={16} color="#94A3B8" />
              </div>
            </button>

            {/* Operational Agents Row */}
            {onOpenAgents && (
              <button
                type="button"
                style={styles.listRow}
                onClick={onOpenAgents}
              >
                <div style={styles.rowLeft}>
                  <div style={styles.rowIconContainerGreen || styles.rowIconContainer}>
                    <Bot size={18} />
                  </div>
                  <div style={styles.rowLabelWrapper}>
                    <span style={styles.rowLabel}>Operational Agents</span>
                    <span style={styles.rowSubtitle}>Control assistant visibility</span>
                  </div>
                </div>
                <div style={styles.rowRight}>
                  <span style={styles.rowValue}>
                    {activeAgentsCount !== undefined ? `${activeAgentsCount} Active` : 'Configure'}
                  </span>
                  <ChevronRight size={16} color="#94A3B8" />
                </div>
              </button>
            )}

            {/* Offline Sync Queue Row */}
            <button
              type="button"
              style={{ ...styles.listRow, borderBottom: 'none' }}
              onClick={onOpenSync}
            >
              <div style={styles.rowLeft}>
                <div style={styles.rowIconContainerGreenSync || styles.rowIconContainer}>
                  <Database size={18} />
                </div>
                <div style={styles.rowLabelWrapper}>
                  <span style={styles.rowLabel}>Offline Sync Queue</span>
                  <span style={styles.rowSubtitle}>IndexedDB local storage</span>
                </div>
              </div>
              <div style={styles.rowRight}>
                <span style={styles.activeSyncBadge}>
                  <span style={styles.greenDot} />
                  {pendingOutboxCount > 0
                    ? `${pendingOutboxCount} unsent`
                    : cachedCount !== null
                      ? `${cachedCount} cached`
                      : 'Active'}
                </span>
                <ChevronRight size={16} color="#94A3B8" />
              </div>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
