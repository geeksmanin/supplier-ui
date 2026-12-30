import React from 'react';
import { getAppConfig } from '../config';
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
