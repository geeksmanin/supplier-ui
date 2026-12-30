import React from 'react';
import { AppInstallBanner, useAppConfig } from '@geeksman/core-ui';
import { usePortalSettings } from '../hooks/usePortalSettings';
import type { PortalCode } from '../types/portal';

export interface PortalAppInstallBannerProps {
  portalCode: PortalCode;
  defaultAppName?: string;
  dismissStorageKey?: string;
  desktopInstallVariant?: 'floating-top-right' | 'top-banner' | 'floating-bottom-right';
  fallbackAndroidUrl?: string;
}

export const PortalAppInstallBanner: React.FC<PortalAppInstallBannerProps> = ({
  portalCode,
  defaultAppName = 'App',
  dismissStorageKey,
  desktopInstallVariant = 'floating-bottom-right',
  fallbackAndroidUrl = '',
}) => {
  const { portal, distribution } = usePortalSettings(portalCode);
  const { tenantCode } = useAppConfig();
  const appName = portal?.app_name || portal?.display_name || defaultAppName;
  const logoUrl = portal?.logo_url || '/favicon.png';

  const androidUrl = distribution.androidStoreUrl || fallbackAndroidUrl;
  const nativeDownloadUrls = {
    ...distribution.nativeDownloadUrls,
    ...(androidUrl ? { android: androidUrl } : {}),
  };
  const hasNativeAndroid = Boolean(androidUrl);
  const hasAnyStore = Object.keys(nativeDownloadUrls).length > 0;

  return (
    <AppInstallBanner
      appName={appName}
      appSubtitle={
        hasAnyStore
          ? 'Get the native app from the store or install the Web App'
          : 'Install for quick, reliable access from your home screen or desktop'
      }
      appIcon={logoUrl}
      hasNativeApk={hasNativeAndroid}
      apkDownloadUrl={androidUrl}
      nativeDownloadUrls={nativeDownloadUrls}
      dismissStorageKey={
        dismissStorageKey || `${String(portalCode).toLowerCase()}_${tenantCode || 'default'}_install_dismissed_until`
      }
      desktopInstallVariant={desktopInstallVariant}
    />
  );
};
