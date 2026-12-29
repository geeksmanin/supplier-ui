import React, { useState } from 'react';
import { useIsMobile } from '../hooks/useMediaQuery';
import { useToast } from '../components/Toast/Toast';
import { InstallChoiceModalDesktop } from './InstallChoiceModal.desktop';
import { InstallChoiceModalMobile } from './InstallChoiceModal.mobile';

export interface InstallChoiceModalViewProps {
  onClose: () => void;
  appName: string;
  appSubtitle: string;
  appIcon?: string;
  downloadStarted: boolean;
  pwaInstalled: boolean;
  handleDownloadApk: () => void;
  handleInstallPwa: () => void;
}

export interface InstallChoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  appName?: string;
  appSubtitle?: string;
  appIcon?: string;
  apkDownloadUrl?: string;
  deferredPrompt?: any;
  onInstallStarted?: () => void;
}

export const InstallChoiceModal: React.FC<InstallChoiceModalProps> = ({
  isOpen,
  onClose,
  appName = 'Ajit Pharma',
  appSubtitle = 'Install the official application on your Android device',
  appIcon,
  apkDownloadUrl = '/downloads/app.apk',
  deferredPrompt,
  onInstallStarted,
}) => {
  const isMobile = useIsMobile();
  const { showToast } = useToast();
  const [downloadStarted, setDownloadStarted] = useState<boolean>(false);
  const [pwaInstalled, setPwaInstalled] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleDownloadApk = () => {
    setDownloadStarted(true);
    if (onInstallStarted) onInstallStarted();
    const link = document.createElement('a');
    link.href = apkDownloadUrl;
    link.setAttribute('download', apkDownloadUrl.split('/').pop() || 'app.apk');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => {
      onClose();
      setDownloadStarted(false);
    }, 1500);
  };

  const handleInstallPwa = async () => {
    if (onInstallStarted) onInstallStarted();
    if (deferredPrompt && typeof deferredPrompt.prompt === 'function') {
      try {
        await deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice?.outcome === 'accepted') {
          setPwaInstalled(true);
          setTimeout(() => {
            onClose();
            setPwaInstalled(false);
          }, 1200);
          return;
        }
      } catch (err) {
        console.warn('PWA prompt failed:', err);
      }
    } else {
      showToast('Tap the 3 dots (⋮) in Chrome and select "Install app" or "Add to Home screen".', 'info');
      onClose();
    }
  };

  const viewProps = { onClose, appName, appSubtitle, appIcon, downloadStarted, pwaInstalled, handleDownloadApk, handleInstallPwa };
  return isMobile ? <InstallChoiceModalMobile {...viewProps} /> : <InstallChoiceModalDesktop {...viewProps} />;
};
