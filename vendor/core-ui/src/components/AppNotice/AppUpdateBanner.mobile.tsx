import React, { useState } from 'react';
import { AppUpdateBannerProps } from './types';
import { GooglePlayStyleUpdateSheet } from '../../native/GooglePlayStyleUpdateSheet';

export const AppUpdateBannerMobile: React.FC<AppUpdateBannerProps> = ({
  appName = 'App',
  version,
  isOpen = true,
  onClose,
  onUpdateNow,
  changelog,
  isDownloading = false,
  updateType = 'auto',
  apkDownloadUrl = '/downloads/samvad.apk',
  onDownloadApk,
}) => {
  const [isUpdating, setIsUpdating] = useState(false);
  const [sessionDismissed, setSessionDismissed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return sessionStorage.getItem('dismissed_sw_update') === (version || 'dismissed');
    } catch {
      return false;
    }
  });

  if (!isOpen || sessionDismissed) return null;

  const isApkMode = updateType === 'apk';

  const handleDismiss = () => {
    try {
      sessionStorage.setItem('dismissed_sw_update', version || 'dismissed');
    } catch {}
    setSessionDismissed(true);
    if (onClose) onClose();
  };

  const handleUpdate = () => {
    setIsUpdating(true);

    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker
        .getRegistration()
        .then((reg) => {
          if (reg?.waiting) {
            reg.waiting.postMessage({ type: 'SKIP_WAITING' });
          }
        })
        .catch(() => {});
    }

    if (onUpdateNow) {
      onUpdateNow();
      return;
    }

    if (isApkMode) {
      if (onDownloadApk) onDownloadApk();
      if (typeof window !== 'undefined') {
        const link = document.createElement('a');
        link.href = apkDownloadUrl;
        link.setAttribute('download', apkDownloadUrl.split('/').pop() || 'samvad.apk');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
      return;
    }

    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker
        .getRegistration()
        .then((reg) => {
          if (reg?.waiting) {
            reg.waiting.postMessage({ type: 'SKIP_WAITING' });
          }
          setTimeout(() => {
            window.location.reload();
          }, 500);
        })
        .catch(() => {
          window.location.reload();
        });
    } else if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  const notes = changelog
    ? changelog
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
    : undefined;

  return (
    <GooglePlayStyleUpdateSheet
      isOpen={true}
      source={isApkMode ? 'playstore' : 'ota'}
      appName={appName}
      version={version}
      releaseNotes={notes}
      updating={isUpdating || isDownloading}
      primaryLabel={isUpdating || isDownloading ? 'Updating…' : 'Update'}
      secondaryLabel="Later"
      onPrimaryAction={handleUpdate}
      onDismiss={handleDismiss}
      testId="app-update-banner-mobile"
    />
  );
};
