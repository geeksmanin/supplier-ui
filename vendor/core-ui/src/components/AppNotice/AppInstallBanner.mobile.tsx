import React, { useState } from 'react';
import { AppInstallBannerProps } from './types';
import { useAppInstallPrompt } from './useAppInstallPrompt';
import { AndroidIcon, DownloadIcon, PlusIcon, SmartphoneIcon } from '../../icons';

export const AppInstallBannerMobile: React.FC<AppInstallBannerProps> = ({
  appName = 'App',
  appSubtitle,
  appIcon,
  hasNativeApk = false,
  apkDownloadUrl = '/downloads/app.apk',
  nativeDownloadUrls,
  dismissStorageKey,
  snoozeHours = 24,
  onInstallPwa,
  onDownloadApk,
  forceShowInstall = false,
  isOpen: controlledIsOpen,
  onClose,
}) => {
  const [downloadingApk, setDownloadingApk] = useState(false);

  const {
    isStandalone,
    isDismissed,
    platform,
    installPwa,
    downloadApk,
    dismiss,
    instructionText,
    clearInstructions,
  } = useAppInstallPrompt({
    dismissStorageKey,
    snoozeHours,
    hasNativeApk,
    apkDownloadUrl,
    onInstallPwa,
    onDownloadApk,
  });

  const resolvedMobileStoreUrl =
    (platform === 'ios' ? nativeDownloadUrls?.ios : undefined) ||
    (platform === 'android' ? nativeDownloadUrls?.android || (hasNativeApk ? apkDownloadUrl : '') : '') ||
    (hasNativeApk ? apkDownloadUrl : '');
  const showStoreButton = Boolean(resolvedMobileStoreUrl);

  const isVisible =
    forceShowInstall ||
    (controlledIsOpen !== undefined ? controlledIsOpen : !isStandalone && !isDismissed);

  if (!isVisible) return null;

  const handleClose = () => {
    if (onClose) onClose();
    dismiss();
  };

  const handleDownloadApkClick = () => {
    setDownloadingApk(true);
    if (
      resolvedMobileStoreUrl &&
      (resolvedMobileStoreUrl.includes('play.google.com') ||
        resolvedMobileStoreUrl.includes('apps.apple.com') ||
        !resolvedMobileStoreUrl.toLowerCase().endsWith('.apk'))
    ) {
      window.open(resolvedMobileStoreUrl, '_blank', 'noopener,noreferrer');
    } else {
      downloadApk();
    }
    setTimeout(() => {
      setDownloadingApk(false);
      handleClose();
    }, 1200);
  };

  const handleInstallPwaClick = async () => {
    const installed = await installPwa();
    if (installed) {
      handleClose();
    }
  };

  const renderAppIcon = (size: number = 42) => {
    if (typeof appIcon === 'string') {
      return (
        <img
          src={appIcon}
          alt={appName}
          style={{
            width: `${size}px`,
            height: `${size}px`,
            borderRadius: `${Math.round(size * 0.28)}px`,
            objectFit: 'contain',
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            border: '1px solid rgba(0,0,0,0.06)',
            flexShrink: 0,
          }}
        />
      );
    }
    if (React.isValidElement(appIcon)) {
      return appIcon;
    }
    return (
      <div
        style={{
          width: `${size}px`,
          height: `${size}px`,
          borderRadius: `${Math.round(size * 0.28)}px`,
          background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#ffffff',
          boxShadow: '0 6px 16px rgba(37, 99, 235, 0.3)',
          flexShrink: 0,
        }}
      >
        <SmartphoneIcon width={size * 0.52} height={size * 0.52} strokeWidth="2.2" />
      </div>
    );
  };

  return (
    <div
      role="dialog"
      aria-label={`Install ${appName}`}
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 99998,
        backgroundColor: '#ffffff',
        borderTopLeftRadius: '22px',
        borderTopRightRadius: '22px',
        borderTop: '1px solid #e2e8f0',
        boxShadow: '0 -10px 40px rgba(0, 0, 0, 0.16)',
        padding: '0.85rem 1.15rem max(1rem, env(safe-area-inset-bottom))',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.75rem',
        fontFamily: '"Outfit", "Inter", system-ui, -apple-system, sans-serif',
        animation: 'slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      {/* Top Handlebar */}
      <div
        style={{
          width: '36px',
          height: '4px',
          backgroundColor: '#cbd5e1',
          borderRadius: '999px',
          margin: '0 auto -0.1rem',
        }}
      />

      {/* Header Row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        {renderAppIcon(42)}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <h4 style={{ margin: 0, fontSize: '0.96rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.01em', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              Install {appName}
            </h4>
            <span style={{ fontSize: '0.65rem', fontWeight: 700, backgroundColor: '#eff6ff', color: '#2563eb', padding: '1px 6px', borderRadius: '6px' }}>
              Mobile
            </span>
          </div>
          <p style={{ margin: '2px 0 0', fontSize: '0.74rem', color: '#64748b', lineHeight: 1.3 }}>
            {appSubtitle || (hasNativeApk ? 'Download official Android app or add to Home Screen' : 'Install as Web App for faster access and push alerts')}
          </p>
        </div>

        <button
          onClick={handleClose}
          aria-label="Dismiss banner"
          style={{
            background: '#f1f5f9',
            border: 'none',
            borderRadius: '999px',
            width: '28px',
            height: '28px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            color: '#64748b',
            flexShrink: 0,
          }}
        >
          ✕
        </button>
      </div>

      {/* Instructional Tip (e.g. for iOS Safari) */}
      {instructionText && (
        <div
          style={{
            backgroundColor: '#eff6ff',
            border: '1px solid #bfdbfe',
            borderRadius: '10px',
            padding: '0.55rem 0.75rem',
            fontSize: '0.76rem',
            color: '#1e40af',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.5rem',
          }}
        >
          <span>💡 {instructionText}</span>
          <button
            onClick={clearInstructions}
            style={{ background: 'none', border: 'none', color: '#1e40af', fontWeight: 700, cursor: 'pointer', fontSize: '0.75rem' }}
          >
            OK
          </button>
        </div>
      )}

      {/* Action Buttons Row */}
      <div style={{ display: 'flex', gap: '0.55rem', marginTop: '0.1rem' }}>
        {showStoreButton ? (
          <>
            {/* Option 1: Native Store / APK */}
            <button
              type="button"
              onClick={handleDownloadApkClick}
              style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.45rem',
                padding: '0.65rem 0.85rem',
                borderRadius: '12px',
                backgroundColor: '#2563eb',
                color: '#ffffff',
                border: 'none',
                fontWeight: 700,
                fontSize: '0.82rem',
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(37, 99, 235, 0.25)',
                transition: 'transform 0.1s ease',
              }}
            >
              {platform === 'ios' ? <SmartphoneIcon width="16" height="16" /> : <AndroidIcon width="16" height="16" fill="currentColor" />}
              <span>
                {downloadingApk
                  ? 'Opening...'
                  : platform === 'ios' || resolvedMobileStoreUrl.includes('apps.apple.com')
                    ? 'App Store'
                    : resolvedMobileStoreUrl.includes('play.google.com')
                      ? 'Play Store'
                      : 'Android APK'}
              </span>
            </button>

            {/* Option 2: Lite Web App (PWA) */}
            <button
              type="button"
              onClick={handleInstallPwaClick}
              style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.45rem',
                padding: '0.65rem 0.85rem',
                borderRadius: '12px',
                backgroundColor: '#f8fafc',
                color: '#0f172a',
                border: '1.5px solid #cbd5e1',
                fontWeight: 700,
                fontSize: '0.82rem',
                cursor: 'pointer',
                transition: 'background 0.1s ease',
              }}
            >
              <PlusIcon width="15" height="15" strokeWidth="2.2" />
              <span>Web App (PWA)</span>
            </button>
          </>
        ) : (
          /* Single Web App Install Button */
          <button
            type="button"
            onClick={handleInstallPwaClick}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              padding: '0.75rem 1rem',
              borderRadius: '12px',
              backgroundColor: '#2563eb',
              color: '#ffffff',
              border: 'none',
              fontWeight: 700,
              fontSize: '0.88rem',
              cursor: 'pointer',
              boxShadow: '0 4px 14px rgba(37, 99, 235, 0.28)',
            }}
          >
            <DownloadIcon width="17" height="17" strokeWidth="2.4" />
            <span>Add to Home Screen / Install</span>
          </button>
        )}
      </div>
    </div>
  );
};
