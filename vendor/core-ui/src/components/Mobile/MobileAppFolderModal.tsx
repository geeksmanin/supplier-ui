import React from 'react';
import { useIsMobile } from '../../hooks/useMediaQuery';
import type { AppFolderGroup, AppFolderItem } from '../../types/MobileTabTypes';
import { MobileAppFolderModalDesktop } from './MobileAppFolderModal.desktop';
import { MobileAppFolderModalMobile } from './MobileAppFolderModal.mobile';

export interface MobileAppFolderModalProps {
  group: AppFolderGroup | null;
  isOpen: boolean;
  onClose: () => void;
  onSelectApp: (item: AppFolderItem) => void;
  currentPath?: string;
}

export const MobileAppFolderModal: React.FC<MobileAppFolderModalProps> = (props) => {
  const isMobile = useIsMobile();

  if (!props.isOpen || !props.group) return null;

  return isMobile ? (
    <MobileAppFolderModalMobile {...props} />
  ) : (
    <MobileAppFolderModalDesktop {...props} />
  );
};
