import React from 'react';
import { BackendVersionData, AppVersionState } from '../hooks/useAppVersion';
import { useIsMobile } from '../hooks/useMediaQuery';
import { VersionModalDesktop } from './VersionModal.desktop';
import { VersionModalMobile } from './VersionModal.mobile';

export interface VersionModalProps {
  isOpen: boolean;
  onClose: () => void;
  uiVersion?: string;
  cacheId?: string;
  backendVersion?: BackendVersionData | null;
  onCheckUpdates?: () => void;
  onCopyInfo?: () => void;
  updateReady?: boolean;
  versionInfo?: AppVersionState;
}

export const VersionModal: React.FC<VersionModalProps> = (props) => {
  const isMobile = useIsMobile();

  if (!props.isOpen) return null;

  return isMobile ? (
    <VersionModalMobile {...props} />
  ) : (
    <VersionModalDesktop {...props} />
  );
};
