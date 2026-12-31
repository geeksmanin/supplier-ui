import React, { useState, useEffect, useMemo } from 'react';
import { LogOut, ShieldCheck } from 'lucide-react';
import { useToast, getCurrentUser, CachedImage, resolveMediaUrl, useBranch } from '@geeksman/core-ui';
import { useSamwadSettings } from '../hooks/useSamwadSettings';
import { useOutboxSummary } from '../hooks/useOutboxSync';
import { getCachedThreads } from '../store/samwadStore';
import { styles } from './SettingsMobile.styles';
import { MobileBranchModal } from './settings/MobileBranchModal';
import { MobileTypographyModal } from './settings/MobileTypographyModal';
import { MobileAgentsModal } from './settings/MobileAgentsModal';
import { getAvailableAgentsMeta } from '../agents/registry';
import {
  MobileBioModal,
  MobileToneModal,
  MobileLanguageModal,
  MobileSyncModal,
  MobileLogoutModal,
} from './settings/MobileModals';
import {
  StatusAccordion,
  PreferencesAccordion,
  AppsAccordion,
  VersionAccordion,
  AccordionSection,
} from './settings/SettingsAccordions';

export interface SettingsMobileProps {
  userEmail: string;
  tenantCode: string;
  currentUserPhoto?: string;
  handleLogout: (clearWorkspaceData?: boolean) => void;
  refreshData?: () => void;
  downloadApk: () => void;
  installPwa: () => void;
  isStandalone: boolean;
  instructionText: string | null;
  clearInstructions: () => void;
  handleBuildTap: () => void;
  isCheckingUpdate: boolean;
  handleCheckForUpdates: () => Promise<void>;
  androidVersion: string;
  androidVersionCode: number | string;
  webViewVersion: string;
}

export const SettingsMobile: React.FC<SettingsMobileProps> = ({
  userEmail,
  tenantCode,
  currentUserPhoto,
  handleLogout,
  refreshData,
  downloadApk,
  installPwa,
  isStandalone,
  instructionText,
  clearInstructions,
  handleBuildTap,
  isCheckingUpdate,
  handleCheckForUpdates,
  androidVersion,
  androidVersionCode,
  webViewVersion
}) => {
  const { showToast } = useToast();

  // Accordion State: Only one section open at a time; Preferences expanded by default
  const [activeSection, setActiveSection] = useState<AccordionSection>('preferences');

  const toggleSection = (section: AccordionSection) => {
    setActiveSection((prev) => (prev === section ? null : section));
  };

  // Current user resolution
  const currentUser = getCurrentUser();
  const displayName = currentUser?.userName || userEmail.split('@')[0] || 'User';
  const userInitials = (displayName.slice(0, 2) || userEmail.slice(0, 2) || 'SA').toUpperCase();
  const resolvedPhoto = currentUserPhoto ? resolveMediaUrl(currentUserPhoto) : '';

  // Status Bio State
  const [bio, setBio] = useState<string>(() => {
    return localStorage.getItem('samwad_user_bio') || 'Available at Dispatch Bay 3';
  });
  const [isBioModalOpen, setIsBioModalOpen] = useState(false);
  const [tempBio, setTempBio] = useState(bio);

  // Operating Branch Tenancy State
  const { activeBranch, activeBranchDetails, availableBranches, isMultiBranch, setActiveBranch } = useBranch();
  const [isBranchModalOpen, setIsBranchModalOpen] = useState(false);

  // Operational Agents Visibility Modal State (Issue #297)
  const [isAgentsModalOpen, setIsAgentsModalOpen] = useState(false);
  const [agentsVersion, setAgentsVersion] = useState(0);

  useEffect(() => {
    const handleAgentsChange = () => setAgentsVersion((v) => v + 1);
    window.addEventListener('samwad_agent_visibility_changed', handleAgentsChange);
    return () => window.removeEventListener('samwad_agent_visibility_changed', handleAgentsChange);
  }, []);

  const activeAgentsCount = useMemo(() => {
    return getAvailableAgentsMeta(tenantCode).filter((a) => a.isEnabled).length;
  }, [tenantCode, agentsVersion]);

  const handleBranchSwitch = (code: string) => {
    setIsBranchModalOpen(false);
    if (code === activeBranch) return;
    setActiveBranch(code);
  };

  // Typography Settings
  const { settings: displaySettings, updateSettings: updateDisplaySettings } = useSamwadSettings();
  const [isTypographyModalOpen, setIsTypographyModalOpen] = useState(false);

  // Notification Tone State
  const [tone, setTone] = useState<string>(() => {
    return localStorage.getItem('samwad_notification_tone') || 'WhatsApp Classic';
  });
  const [isToneModalOpen, setIsToneModalOpen] = useState(false);

  // App Language State
  const [language, setLanguage] = useState<string>(() => {
    return localStorage.getItem('samwad_app_language') || 'English / हिन्दी';
  });
  const [isLanguageModalOpen, setIsLanguageModalOpen] = useState(false);

  // Offline Sync Queue State
  const [cachedCount, setCachedCount] = useState<number | null>(null);
  const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);
  const outbox = useOutboxSummary();

  // Logout confirmation modal
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);

  useEffect(() => {
    getCachedThreads()
      .then((threads) => setCachedCount(threads.length))
      .catch(() => setCachedCount(null));
  }, []);

  // Web Audio tone preview synthesizer
  const playTonePreview = (selectedTone: string) => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      if (selectedTone === 'Subtle Chime') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1174.66, ctx.currentTime + 0.12);
      } else if (selectedTone === 'Breeze') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(659.25, ctx.currentTime + 0.16);
      } else if (selectedTone === 'Mute / Silent') {
        return;
      } else {
        // WhatsApp Classic
        osc.type = 'sine';
        osc.frequency.setValueAtTime(587.33, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.14);
      }

      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.16);
    } catch {
      // AudioContext unavailable
    }
  };

  const handleSaveBio = () => {
    const trimmed = tempBio.trim();
    if (!trimmed) {
      showToast('Bio cannot be empty', 'error');
      return;
    }
    setBio(trimmed);
    localStorage.setItem('samwad_user_bio', trimmed);
    setIsBioModalOpen(false);
    showToast('Status bio updated', 'success');
  };

  const handleSelectTone = (selectedTone: string) => {
    setTone(selectedTone);
    localStorage.setItem('samwad_notification_tone', selectedTone);
    playTonePreview(selectedTone);
    setIsToneModalOpen(false);
    showToast(`Notification tone: ${selectedTone}`, 'success');
  };

  const handleSelectLanguage = (selectedLang: string) => {
    setLanguage(selectedLang);
    localStorage.setItem('samwad_app_language', selectedLang);
    setIsLanguageModalOpen(false);
    showToast(`Language set to ${selectedLang}`, 'success');
  };

  const handleTriggerSync = async () => {
    showToast('Synchronizing offline queue and cache with server...', 'info');
    try {
      const result = await outbox.flushNow(true);
      if (result.sent > 0) {
        showToast(
          result.sent === 1 ? '1 queued message sent' : `${result.sent} queued messages sent`,
          'success'
        );
      } else if (result.failed > 0) {
        showToast(`${result.failed} queued message(s) still failed to send`, 'warning');
      }
    } catch {
      // Non-blocking flush fallback
    }
    if (refreshData) {
      refreshData();
    }
    getCachedThreads()
      .then((threads) => setCachedCount(threads.length))
      .catch(() => {});
    setIsSyncModalOpen(false);
  };

  const handleResetLocalCache = async () => {
    try {
      showToast('Clearing local cache and resetting...', 'info');
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      if (user?.tenant_code && user?.id) {
        const { LocalDBFactory } = await import('@geeksman/core-ui');
        await LocalDBFactory.closeUserDB(user.tenant_code, String(user.id), true);
      }
      setCachedCount(0);
      setIsSyncModalOpen(false);
      setTimeout(() => {
        window.location.reload();
      }, 300);
    } catch {
      showToast('Failed to clear local cache', 'error');
    }
  };

  return (
    <div style={styles.container}>
      {/* 1. Permanent Top Profile Card */}
      <section style={styles.profileCard}>
        <div style={styles.avatarWrapper}>
          <div style={{ ...styles.avatarCircle, overflow: 'hidden' }}>
            {resolvedPhoto ? (
              <CachedImage
                src={resolvedPhoto}
                alt={displayName}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                fallback={<>{userInitials}</>}
              />
            ) : (
              userInitials
            )}
          </div>
          <span style={styles.onlineStatusBadge} title="Online" />
        </div>

        <div style={styles.profileDetails}>
          <div style={styles.displayNameRow}>
            <h2 style={styles.displayName}>{displayName}</h2>
            <span style={styles.verifiedPill}>
              <ShieldCheck size={12} color="#008069" />
              <span>Verified</span>
            </span>
          </div>
          <div style={styles.emailText}>{userEmail}</div>
          <div style={styles.metaRow}>
            <span style={styles.tenantTag}>
              Tenant: {tenantCode || 'default'}
            </span>
            <span style={styles.liveIndicator}>
              <span style={styles.greenPulseDot} />
              <span>Online</span>
            </span>
          </div>
        </div>
      </section>

      {/* Accordion Group */}
      <div style={styles.accordionGroup}>
        <StatusAccordion
          isExpanded={activeSection === 'status'}
          onToggle={() => toggleSection('status')}
          bio={bio}
          onEditBio={() => {
            setTempBio(bio);
            setIsBioModalOpen(true);
          }}
        />

        <PreferencesAccordion
          isExpanded={activeSection === 'preferences'}
          onToggle={() => toggleSection('preferences')}
          activeBranch={activeBranch}
          tone={tone}
          language={language}
          fontSize={displaySettings.fontSize}
          cachedCount={cachedCount}
          pendingOutboxCount={outbox.total}
          activeAgentsCount={activeAgentsCount}
          onOpenBranch={() => setIsBranchModalOpen(true)}
          onOpenTypography={() => setIsTypographyModalOpen(true)}
          onOpenTone={() => setIsToneModalOpen(true)}
          onOpenLanguage={() => setIsLanguageModalOpen(true)}
          onOpenSync={() => setIsSyncModalOpen(true)}
          onOpenAgents={() => setIsAgentsModalOpen(true)}
        />

        <AppsAccordion
          isExpanded={activeSection === 'apps'}
          onToggle={() => toggleSection('apps')}
          downloadApk={downloadApk}
          installPwa={installPwa}
          isStandalone={isStandalone}
          instructionText={instructionText}
          clearInstructions={clearInstructions}
        />

        <VersionAccordion
          isExpanded={activeSection === 'version'}
          onToggle={() => toggleSection('version')}
          webViewVersion={webViewVersion}
          androidVersion={androidVersion}
          androidVersionCode={androidVersionCode}
          isCheckingUpdate={isCheckingUpdate}
          onBuildTap={handleBuildTap}
          onCheckForUpdates={handleCheckForUpdates}
        />
      </div>

      {/* Permanent Account Destructive Action (Logout) */}
      <section style={{ marginTop: '4px' }}>
        <button
          type="button"
          onClick={() => setIsLogoutConfirmOpen(true)}
          style={styles.logoutButton}
        >
          <LogOut size={18} color="#DC2626" />
          <span>Log Out of संवाद (Samwad)</span>
        </button>
      </section>

      {/* Subtle App Footer */}
      <footer style={styles.appFooter}>
        <div>संवाद (Samvad) • Enterprise Messaging</div>
        <div style={{ marginTop: '2px', opacity: 0.8 }}>
          Web: {webViewVersion} • Android: {androidVersion}
        </div>
      </footer>

      {/* ===================== MODALS ===================== */}
      <MobileBioModal
        isOpen={isBioModalOpen}
        onClose={() => setIsBioModalOpen(false)}
        tempBio={tempBio}
        onChangeBio={(val) => setTempBio(val)}
        onSaveBio={handleSaveBio}
      />

      <MobileToneModal
        isOpen={isToneModalOpen}
        onClose={() => setIsToneModalOpen(false)}
        tone={tone}
        onSelectTone={handleSelectTone}
      />

      <MobileLanguageModal
        isOpen={isLanguageModalOpen}
        onClose={() => setIsLanguageModalOpen(false)}
        language={language}
        onSelectLanguage={handleSelectLanguage}
      />

      <MobileSyncModal
        isOpen={isSyncModalOpen}
        onClose={() => setIsSyncModalOpen(false)}
        cachedCount={cachedCount}
        pendingOutboxCount={outbox.total}
        onManualRefresh={handleTriggerSync}
        onResetCache={handleResetLocalCache}
      />

      <MobileLogoutModal
        isOpen={isLogoutConfirmOpen}
        onClose={() => setIsLogoutConfirmOpen(false)}
        onConfirm={(clearWorkspaceData) => {
          setIsLogoutConfirmOpen(false);
          handleLogout(clearWorkspaceData);
        }}
      />

      <MobileBranchModal
        isOpen={isBranchModalOpen}
        onClose={() => setIsBranchModalOpen(false)}
        activeBranch={activeBranch}
        activeBranchDetails={activeBranchDetails}
        availableBranches={availableBranches}
        isMultiBranch={isMultiBranch}
        onSelectBranch={handleBranchSwitch}
      />

      <MobileTypographyModal
        isOpen={isTypographyModalOpen}
        onClose={() => setIsTypographyModalOpen(false)}
        displaySettings={displaySettings}
        onUpdateSettings={updateDisplaySettings}
      />

      <MobileAgentsModal
        isOpen={isAgentsModalOpen}
        onClose={() => setIsAgentsModalOpen(false)}
        tenantCode={tenantCode}
      />
    </div>
  );
};

