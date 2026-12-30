import React from 'react';
import { useAppUpdater, UseAppUpdaterOptions } from './useAppUpdater';
import { AppUpdateBanner } from './AppUpdateBanner';
import { useIsMobile } from '../hooks/useMediaQuery';
import { AppUpdateModalDesktop } from './AppUpdateModal.desktop';
import { AppUpdateModalMobile } from './AppUpdateModal.mobile';

export interface AppUpdateModalViewProps {
  appName: string;
  installedVersion: string;
  latestVersion: string;
  changelog: string;
  isDownloading: boolean;
  downloadProgress: number;
  error: string | null;
  downloadAndInstall: () => void;
}

export interface AppUpdateModalProps extends UseAppUpdaterOptions {
  appName?: string;
  updater?: ReturnType<typeof useAppUpdater>;
}

export const AppUpdateModal: React.FC<AppUpdateModalProps> = ({
  appName = 'App',
  updater: externalUpdater,
  ...options
}) => {
  const isMobile = useIsMobile();
  const internalUpdater = useAppUpdater(options);
  const updater = externalUpdater || internalUpdater;

  const {
    updateAvailable,
    isMandatory,
    installedVersion,
    latestVersion,
    changelog,
    isDownloading,
    downloadProgress,
    error,
    downloadAndInstall,
  } = updater;

  if (!updateAvailable) {
    return null;
  }

  if (isMandatory) {
    const viewProps = {
      appName,
      installedVersion: installedVersion || '',
      latestVersion: latestVersion || '',
      changelog: changelog || '',
      isDownloading,
      downloadProgress,
      error: error || null,
      downloadAndInstall,
    };
    return isMobile ? (
      <AppUpdateModalMobile {...viewProps} />
    ) : (
      <AppUpdateModalDesktop {...viewProps} />
    );
  }

  return <AppUpdateBanner appName={appName} updater={updater} />;
};
