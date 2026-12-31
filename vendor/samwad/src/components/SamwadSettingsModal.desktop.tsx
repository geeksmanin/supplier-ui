import React from 'react';
import { X, Type, RotateCcw, LogOut, RefreshCw, Database } from 'lucide-react';
import { clearCurrentUser, clearAuthToken } from '@geeksman/core-ui';
import { SamwadFontSize, SamwadFontFamily } from '../hooks/useSamwadSettings';
import { SamwadSettingsModalViewProps } from './SamwadSettingsModal.types';
import { DesktopProfileBioSection } from './settings/DesktopProfileBioSection';
import { DesktopBranchSection } from './settings/DesktopBranchSection';
import { DesktopAgentsSection } from './settings/DesktopAgentsSection';
import { SamvadLogo } from './SamvadLogo';

const overlayStyle: React.CSSProperties = {
  position: 'fixed',
  inset: 0,
  backgroundColor: 'rgba(15, 23, 42, 0.65)',
  backdropFilter: 'blur(6px)',
  WebkitBackdropFilter: 'blur(6px)',
  zIndex: 99999,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: 16,
  boxSizing: 'border-box',
  animation: 'fadeIn 0.2s cubic-bezier(0.25, 0.1, 0.25, 1)',
};

const cardStyle: React.CSSProperties = {
  width: '100%',
  maxWidth: 720,
  backgroundColor: 'white',
  borderRadius: 16,
  boxShadow: '0 25px 60px -15px rgba(15, 23, 42, 0.25), 0 0 0 1px rgba(15, 23, 42, 0.08)',
  overflow: 'hidden',
  display: 'flex',
  flexDirection: 'column',
  maxHeight: '90vh',
  boxSizing: 'border-box',
};

const sectionTitleStyle: React.CSSProperties = {
  fontSize: 13,
  fontWeight: 700,
  color: 'var(--text-primary, rgb(51, 65, 85))',
  display: 'flex',
  alignItems: 'center',
  gap: 7,
  marginBottom: 8,
  textTransform: 'uppercase',
  letterSpacing: '0.04em',
};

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

export const SamwadSettingsModalDesktop: React.FC<SamwadSettingsModalViewProps> = ({
  isOpen,
  onClose,
  userEmail,
  tenantCode,
  currentUserPhoto,
  onLogout,
  activeBranch,
  activeBranchDetails,
  availableBranches,
  isMultiBranch,
  setActiveBranch,
  settings,
  updateSettings,
  resetDefaults,
  agentsList,
  handleToggleAgent,
  outbox,
}) => {
  if (!isOpen) return null;

  const handleBranchSwitch = (code: string) => {
    if (code === activeBranch) return;
    setActiveBranch(code);
  };

  const handleLogoutAction = () => {
    onClose();
    if (onLogout) {
      onLogout();
    } else {
      clearCurrentUser();
      clearAuthToken();
      window.location.reload();
    }
  };

  return (
    <div style={overlayStyle} onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="samwad-settings-desktop-title">
      <div style={cardStyle} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 24px', borderBottom: '1px solid var(--border-subtle, rgb(241, 245, 249))', backgroundColor: 'var(--surface-subtle, rgb(250, 252, 253))' }}>
          <div>
            <h2 id="samwad-settings-desktop-title" style={{ margin: 0, fontSize: 17, fontWeight: 700, color: 'var(--text-heading, rgb(15, 23, 42))' }}>
              Samwad Settings &amp; Tenancy
            </h2>
            <p style={{ margin: '3px 0 0', fontSize: 12.5, color: 'var(--text-secondary, rgb(100, 116, 139))' }}>
              Manage your profile presence, operating branch, chat typography, and operational assistants
            </p>
          </div>
          <button type="button" onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 6, borderRadius: 8, color: 'rgb(148, 163, 184)', display: 'flex', alignItems: 'center', justifyContent: 'center' }} title="Close Settings">
            <X size={20} />
          </button>
        </div>

        {/* Scrollable Body */}
        <div style={{ padding: '20px 24px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 22 }}>
          {/* Section 1: User Profile & Status Bio */}
          <DesktopProfileBioSection
            userEmail={userEmail}
            tenantCode={tenantCode}
            currentUserPhoto={currentUserPhoto}
          />

          {/* Section 2: Operating Branch */}
          <DesktopBranchSection
            activeBranch={activeBranch}
            activeBranchDetails={activeBranchDetails}
            availableBranches={availableBranches}
            isMultiBranch={isMultiBranch}
            onBranchSwitch={handleBranchSwitch}
          />

          {/* Section 3: Font Size */}
          <div>
            <div style={sectionTitleStyle}>
              <Type size={16} color="#008069" />
              <span>Chat Font Size</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
              {fontSizes.map((f) => {
                const isSelected = settings.fontSize === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => updateSettings({ fontSize: f.id })}
                    style={{
                      padding: '12px 8px',
                      borderRadius: 10,
                      backgroundColor: isSelected ? '#008069' : '#FFFFFF',
                      color: isSelected ? '#FFFFFF' : '#334155',
                      border: isSelected ? '1.5px solid #008069' : '1px solid #E2E8F0',
                      cursor: 'pointer',
                      textAlign: 'center',
                      fontWeight: isSelected ? 700 : 500,
                      transition: 'all 0.15s ease',
                      boxShadow: isSelected ? '0 1px 3px rgba(0, 128, 105, 0.2)' : 'none',
                    }}
                  >
                    <div style={{ fontSize: 13.5 }}>{f.label}</div>
                    <div style={{ fontSize: 10.5, opacity: isSelected ? 0.9 : 0.7, marginTop: 3 }}>{f.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 4: Font Style / Family */}
          <div>
            <div style={sectionTitleStyle}>
              <Type size={16} color="#7C3AED" />
              <span>Typography Style</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
              {fontFamilies.map((f) => {
                const isSelected = settings.fontFamily === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => updateSettings({ fontFamily: f.id })}
                    style={{
                      padding: '12px 14px',
                      borderRadius: 12,
                      backgroundColor: isSelected ? '#F0FDF4' : '#FFFFFF',
                      color: isSelected ? '#008069' : '#334155',
                      border: isSelected ? '1.5px solid #008069' : '1px solid #E2E8F0',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'all 0.15s ease',
                      boxShadow: isSelected ? '0 1px 3px rgba(0, 128, 105, 0.1)' : 'none',
                    }}
                  >
                    <div style={{ fontSize: 13.5, fontWeight: isSelected ? 700 : 600 }}>{f.label}</div>
                    <div style={{ fontSize: 11.5, color: isSelected ? '#065F46' : '#64748B', marginTop: 2 }}>{f.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 5: Operational Agents Visibility (Platform) */}
          <DesktopAgentsSection
            tenantCode={tenantCode}
            agentsList={agentsList}
            handleToggleAgent={handleToggleAgent}
          />

          {/* Section 5b: Offline Outbox Queue */}
          <div style={{ padding: '12px 16px', backgroundColor: outbox.total > 0 ? 'var(--color-warning-surface, #FFFBEB)' : 'var(--color-surface-subtle, #F8FAFC)', borderRadius: 10, border: `1px solid ${outbox.total > 0 ? 'var(--color-warning-border, #FDE68A)' : 'var(--color-border-subtle, #E2E8F0)'}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Database size={18} color={outbox.total > 0 ? 'var(--color-warning-text, #D97706)' : 'var(--color-brand-primary, #008069)'} />
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--color-text-heading, #0F172A)' }}>Offline Outbox Queue</div>
                <div style={{ fontSize: 11.5, color: 'var(--color-text-secondary, #64748B)', marginTop: 1 }}>
                  {outbox.total > 0
                    ? `${outbox.pending} pending, ${outbox.failed} failed unsent message(s)`
                    : 'All messages synced with server'}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={outbox.retryWithFeedback}
              disabled={outbox.isFlushing}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '6px 12px',
                borderRadius: 8,
                border: '1px solid var(--color-border-default, #CBD5E1)',
                backgroundColor: 'var(--color-surface, #FFFFFF)',
                color: 'var(--color-text-heading, #0F172A)',
                fontSize: 12,
                fontWeight: 600,
                cursor: outbox.isFlushing ? 'default' : 'pointer',
              }}
            >
              <RefreshCw size={13} className={outbox.isFlushing ? 'animate-spin' : ''} />
              <span>{outbox.isFlushing ? 'Syncing...' : 'Sync Outbox Now'}</span>
            </button>
          </div>

          {/* Section 6: App Info & Version */}
          <div style={{ marginTop: 4, padding: '12px 16px', backgroundColor: '#F8FAFC', borderRadius: 10, border: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <SamvadLogo size={22} />
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A' }}>संवाद Samvad Web</div>
                <div style={{ fontSize: 11.5, color: '#64748B', marginTop: 1 }}>
                  Version: <strong style={{ color: '#008069' }}>{(typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : 'samvad-v1.0.0').replace('samvad-', '')}</strong>
                </div>
              </div>
            </div>
            <div style={{ fontSize: 11, color: '#94A3B8', textAlign: 'right' }}>
              Service Worker: {typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : 'samvad-v1.0.0'}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 24px', borderTop: '1px solid var(--border-subtle, rgb(241, 245, 249))', backgroundColor: 'white' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button type="button" onClick={resetDefaults} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', color: 'var(--text-secondary, rgb(100, 116, 139))', fontSize: 13, fontWeight: 600, cursor: 'pointer', padding: '6px 8px' }}>
              <RotateCcw size={14} />
              <span>Reset to Defaults</span>
            </button>
            <button
              type="button"
              onClick={handleLogoutAction}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                backgroundColor: 'var(--danger-surface-subtle, rgb(255, 245, 245))',
                border: '1px solid var(--danger-border, rgb(254, 215, 215))',
                color: 'var(--danger-text, rgb(234, 67, 53))',
                borderRadius: 8,
                padding: '6px 12px',
                fontSize: 12.5,
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
              title="Log Out of Samwad"
            >
              <LogOut size={13} color="rgb(234, 67, 53)" />
              <span>Log Out</span>
            </button>
          </div>
          <button type="button" onClick={onClose} style={{ backgroundColor: 'var(--brand-primary, rgb(0, 128, 105))', color: 'white', border: 'none', borderRadius: 10, padding: '9px 28px', fontSize: 13.5, fontWeight: 700, cursor: 'pointer', boxShadow: '0 2px 4px rgba(0, 128, 105, 0.2)' }}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
