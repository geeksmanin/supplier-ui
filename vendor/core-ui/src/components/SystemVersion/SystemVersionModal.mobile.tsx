import React from 'react';
import { getWorkspaceFromUrl } from '../../api/client';
import { SystemVersionModalProps } from './SystemVersionModal.types';
import { systemVersionModalStyles as styles } from './SystemVersionModal.styles';

export const SystemVersionModalMobile: React.FC<SystemVersionModalProps> = ({
  isOpen,
  onClose,
  versionInfo,
  appName = 'Geeksman OS',
}) => {
  if (!isOpen) return null;

  const tenant = getWorkspaceFromUrl() || 'default';
  const {
    webAppVersion,
    swCacheId,
    androidAppVersion,
    androidBuild,
    backendVersion,
    desktopAppVersion,
    activePlatform,
    updateReady,
    checkForUpdates,
    copyDiagnostics,
  } = versionInfo;

  return (
    <div onClick={onClose} style={styles.mobileBackdrop}>
      <div onClick={(e) => e.stopPropagation()} style={styles.mobileSheet}>
        <div style={{ display: 'flex', justifyContent: 'center', paddingTop: '0.6rem', backgroundColor: '#fafafa' }}>
          <div style={{ width: '36px', height: '4px', borderRadius: '999px', backgroundColor: '#cbd5e1' }} />
        </div>
        <div style={styles.header}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={styles.appIconWrapper}>{(appName || 'G')[0].toUpperCase()}</div>
            <div>
              <h3 style={styles.title}>{appName}</h3>
              <p style={styles.subtitle}>Workspace: {tenant.toUpperCase()}</p>
            </div>
          </div>
          <button type="button" onClick={onClose} style={styles.closeBtn} title="Close">
            ✕
          </button>
        </div>

        <div style={styles.content}>
          <div style={{ ...styles.platformCard, ...(activePlatform === 'web' ? styles.activeCard : {}) }}>
            <div style={styles.cardHeader}>
              <div style={styles.cardTitleGroup}>
                <span style={{ fontSize: '1.25rem' }}>🌐</span>
                <div>
                  <div style={styles.platformName}>Web Client</div>
                  <div style={styles.platformDetail}>Service Worker: {swCacheId}</div>
                </div>
              </div>
              <span style={styles.versionPill}>{webAppVersion}</span>
            </div>
          </div>

          <div style={{ ...styles.platformCard, ...(activePlatform === 'android' ? styles.activeCard : {}) }}>
            <div style={styles.cardHeader}>
              <div style={styles.cardTitleGroup}>
                <span style={{ fontSize: '1.25rem' }}>📱</span>
                <div>
                  <div style={styles.platformName}>Android App</div>
                  <div style={styles.platformDetail}>
                    {activePlatform === 'android' ? 'Native Shell Package' : 'APK Release'}
                  </div>
                </div>
              </div>
              <span style={styles.versionPill}>
                {androidAppVersion ? `${androidAppVersion}${androidBuild ? ` (${androidBuild})` : ''}` : 'Pending'}
              </span>
            </div>
          </div>

          <div style={{ ...styles.platformCard, ...(activePlatform === 'desktop' ? styles.activeCard : {}) }}>
            <div style={styles.cardHeader}>
              <div style={styles.cardTitleGroup}>
                <span style={{ fontSize: '1.25rem' }}>🖥️</span>
                <div>
                  <div style={styles.platformName}>Desktop App</div>
                  <div style={styles.platformDetail}>Cross-Platform Package</div>
                </div>
              </div>
              <span style={styles.versionPill}>{desktopAppVersion || 'Desktop Ready'}</span>
            </div>
          </div>

          <div style={styles.platformCard}>
            <div style={styles.cardHeader}>
              <div style={styles.cardTitleGroup}>
                <span style={{ fontSize: '1.25rem' }}>⚡</span>
                <div>
                  <div style={styles.platformName}>Backend API</div>
                  <div style={styles.platformDetail}>
                    Deployed: {backendVersion?.deployed_at ? new Date(backendVersion.deployed_at).toLocaleDateString() : 'Active'}
                  </div>
                </div>
              </div>
              <span style={{ ...styles.versionPill, fontFamily: 'monospace' }}>
                {backendVersion?.commit_hash ? backendVersion.commit_hash.slice(0, 7) : 'Live'}
              </span>
            </div>
          </div>
        </div>

        <div style={{ ...styles.footer, flexDirection: 'column' }}>
          <button type="button" onClick={checkForUpdates} style={{ ...styles.primaryBtn, width: '100%' }}>
            {updateReady ? '⚡ Update & Reload' : '🔄 Check for Updates'}
          </button>
          <button type="button" onClick={copyDiagnostics} style={{ ...styles.secondaryBtn, width: '100%' }}>
            📋 Copy Diagnostics
          </button>
        </div>
      </div>
    </div>
  );
};
