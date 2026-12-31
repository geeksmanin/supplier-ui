import React, { useEffect } from 'react';
import { getAppConfig } from '../config';
import { initializeLocalDatabases } from '../local-db/boot';
import { AppErrorBoundary } from './AppErrorBoundary';
import { GlobalDevModeGesture } from './GlobalDevModeGesture';
import { WebBundleUpdateBanner } from '../native/WebBundleUpdateBanner';

export interface GeeksmanAppShellProps {
  children: React.ReactNode;
  appName?: string;
  appIconUrl?: string;
  appPrefix: string;
  otaBaseUrl?: string;
  defaultProductionUrl?: string;
  defaultStagingUrl?: string;
  suppressAutoOtaOnNative?: boolean;
  onErrorReset?: () => void;
}

/**
 * Shared root wrapper for all Geeksman apps providing:
 * 1. AppErrorBoundary with OTA self-healing recovery
 * 2. WebBundleUpdateBanner for native/web OTA updates
 * 3. GlobalDevModeGesture (3-finger tap / Ctrl+Shift+D) always accessible
 * Reads appName, otaBaseUrl, and stagingOtaBaseUrl from AppConfig when omitted.
 */
export const GeeksmanAppShell: React.FC<GeeksmanAppShellProps> = ({
  children,
  appName,
  appIconUrl,
  appPrefix,
  otaBaseUrl,
  defaultProductionUrl,
  defaultStagingUrl,
  suppressAutoOtaOnNative = false,
  onErrorReset,
}) => {
  const cfg = getAppConfig();
  const resolvedAppName = appName || cfg?.appName || 'App';
  const resolvedOtaBaseUrl = otaBaseUrl ?? cfg?.otaBaseUrl ?? '';
  const resolvedStagingUrl = defaultStagingUrl ?? cfg?.stagingOtaBaseUrl ?? '';

  useEffect(() => {
    void initializeLocalDatabases().catch((err) => {
      console.warn('[GeeksmanAppShell] LocalDB boot warning:', err);
    });
    const onLogin = () => {
      void initializeLocalDatabases().catch((err) => {
        console.warn('[GeeksmanAppShell] Post-login LocalDB boot warning:', err);
      });
    };
    window.addEventListener('app_login_event', onLogin);
    return () => window.removeEventListener('app_login_event', onLogin);
  }, []);

  return (
    <>
      <AppErrorBoundary appName={resolvedAppName} otaBaseUrl={resolvedOtaBaseUrl} onReset={onErrorReset}>
        {children}
      </AppErrorBoundary>
      <WebBundleUpdateBanner
        appName={resolvedAppName}
        appIconUrl={appIconUrl}
        appPrefix={appPrefix}
        otaBaseUrl={resolvedOtaBaseUrl}
        suppressAutoOnNative={suppressAutoOtaOnNative}
      />
      <GlobalDevModeGesture
        appName={resolvedAppName}
        defaultProductionUrl={defaultProductionUrl || resolvedOtaBaseUrl}
        defaultStagingUrl={resolvedStagingUrl}
      />
    </>
  );
};
