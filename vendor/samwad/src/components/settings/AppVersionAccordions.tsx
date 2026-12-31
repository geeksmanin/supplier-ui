import React from 'react';
import {
  Smartphone,
  Globe,
  Download,
  X,
  Info,
  RefreshCw,
  ChevronDown,
} from 'lucide-react';
import { styles } from '../SettingsMobile.styles';

export interface AppsAccordionProps {
  isExpanded: boolean;
  onToggle: () => void;
  downloadApk: () => void;
  installPwa: () => void;
  isStandalone: boolean;
  instructionText: string | null;
  clearInstructions: () => void;
}

export const AppsAccordion: React.FC<AppsAccordionProps> = ({
  isExpanded,
  onToggle,
  downloadApk,
  installPwa,
  isStandalone,
  instructionText,
  clearInstructions,
}) => {
  return (
    <section style={styles.accordionCard}>
      <button
        id="accordion-header-apps"
        type="button"
        aria-expanded={isExpanded}
        aria-controls="accordion-content-apps"
        onClick={onToggle}
        style={styles.accordionHeaderBtn}
      >
        <div style={styles.accordionHeaderLeft}>
          <div style={styles.accordionIconBoxEmerald || styles.accordionIconBox}>
            <Smartphone size={17} />
          </div>
          <div style={styles.accordionTitleCol}>
            <span style={styles.accordionTitle}>Apps &amp; Installation</span>
            {!isExpanded && <span style={styles.accordionSubtitle}>Android APK &amp; Web PWA</span>}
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
        id="accordion-content-apps"
        role="region"
        aria-labelledby="accordion-header-apps"
        style={{
          display: 'grid',
          gridTemplateRows: isExpanded ? '1fr' : '0fr',
          transition: 'grid-template-rows 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      >
        <div style={styles.overflowHidden}>
          <div style={styles.accordionContentInner}>
            {/* Download Android App */}
            <div
              onClick={downloadApk}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  downloadApk();
                }
              }}
              role="button"
              tabIndex={0}
              style={styles.appCardRow}
            >
              <div style={styles.appIconBoxEmerald || styles.appIconBox}>
                <Smartphone size={22} color="#059669" />
              </div>
              <div style={styles.appInfoCol}>
                <div style={styles.appTitleLine}>
                  <span style={styles.appTitle}>Download Android App</span>
                  <span style={styles.apkBadge}>APK</span>
                </div>
                <div style={styles.appDesc}>Native APK with background push &amp; fast load</div>
              </div>
              <div style={styles.appActionIcon}>
                <Download size={18} color="#008069" />
              </div>
            </div>

            {/* Install Web App (PWA) */}
            <div
              onClick={installPwa}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  installPwa();
                }
              }}
              role="button"
              tabIndex={0}
              style={{ ...styles.appCardRow, borderBottom: 'none' }}
            >
              <div style={styles.appIconBoxBlue || styles.appIconBox}>
                <Globe size={22} color="#2563EB" />
              </div>
              <div style={styles.appInfoCol}>
                <div style={styles.appTitleLine}>
                  <span style={styles.appTitle}>Install Web App (PWA)</span>
                  {isStandalone ? (
                    <span style={styles.installedBadge}>Installed</span>
                  ) : (
                    <span style={styles.homeScreenBadge}>Home Screen</span>
                  )}
                </div>
                <div style={styles.appDesc}>
                  {isStandalone
                    ? 'Running as standalone installed application'
                    : 'Add to home screen for instant full-screen access'}
                </div>
              </div>
              <div style={styles.appActionIcon}>
                <Download size={18} color="#2563EB" />
              </div>
            </div>

            {/* Instruction alert banner if needed */}
            {instructionText && (
              <div style={styles.instructionBanner}>
                <div style={styles.flex1}>{instructionText}</div>
                <button
                  type="button"
                  onClick={clearInstructions}
                  style={styles.instructionCloseBtn}
                  aria-label="Dismiss instructions"
                >
                  <X size={16} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export interface VersionAccordionProps {
  isExpanded: boolean;
  onToggle: () => void;
  webViewVersion: string;
  androidVersion: string;
  androidVersionCode: number | string;
  isCheckingUpdate: boolean;
  onBuildTap: () => void;
  onCheckForUpdates: () => Promise<void>;
}

export const VersionAccordion: React.FC<VersionAccordionProps> = ({
  isExpanded,
  onToggle,
  webViewVersion,
  androidVersion,
  androidVersionCode,
  isCheckingUpdate,
  onBuildTap,
  onCheckForUpdates,
}) => {
  return (
    <section style={styles.accordionCard}>
      <button
        id="accordion-header-version"
        type="button"
        aria-expanded={isExpanded}
        aria-controls="accordion-content-version"
        onClick={onToggle}
        style={styles.accordionHeaderBtn}
      >
        <div style={styles.accordionHeaderLeft}>
          <div style={styles.accordionIconBoxSlate || styles.accordionIconBox}>
            <Info size={17} />
          </div>
          <div style={styles.accordionTitleCol}>
            <span style={styles.accordionTitle}>Version &amp; Build Info</span>
            {!isExpanded && (
              <span style={styles.accordionSubtitle}>
                Web {webViewVersion} • Android {androidVersion}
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
        id="accordion-content-version"
        role="region"
        aria-labelledby="accordion-header-version"
        style={{
          display: 'grid',
          gridTemplateRows: isExpanded ? '1fr' : '0fr',
          transition: 'grid-template-rows 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      >
        <div style={styles.overflowHidden}>
          <div style={styles.accordionContentInner}>
            <div style={styles.infoRow}>
              <span style={styles.infoKey}>Web View Version</span>
              <span style={styles.versionPill}>{webViewVersion}</span>
            </div>

            <div
              onClick={onBuildTap}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onBuildTap();
                }
              }}
              style={{ ...styles.infoRow, cursor: 'pointer', userSelect: 'none' }}
              title="Tap 7 times for Developer Options"
              role="button"
              tabIndex={0}
            >
              <span style={styles.infoKey}>Android App Version</span>
              <span style={styles.androidVersionPill || styles.versionPill}>
                {androidVersion} (Build {androidVersionCode})
              </span>
            </div>

            <button
              type="button"
              onClick={onCheckForUpdates}
              disabled={isCheckingUpdate}
              style={{
                ...styles.updateButton,
                opacity: isCheckingUpdate ? 0.7 : 1,
                cursor: isCheckingUpdate ? 'not-allowed' : 'pointer',
              }}
            >
              <RefreshCw size={15} className={isCheckingUpdate ? 'animate-spin' : ''} />
              <span>{isCheckingUpdate ? 'Checking for updates...' : 'Check for Updates'}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
