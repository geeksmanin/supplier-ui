import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { InitialSyncModalDesktop } from './InitialSyncModal.desktop';
import { InitialSyncModalMobile } from './InitialSyncModal.mobile';

export interface InitialSyncModalProps {
  isOpen: boolean;
  title?: string;
  subtitle?: string;
}

export const InitialSyncModal: React.FC<InitialSyncModalProps> = ({
  isOpen,
  title = 'Setting up your conversations...',
  subtitle = 'Optimizing offline database for instant 0ms access.',
}) => {
  const isMobile = useMediaQuery('(max-width: 767px)');

  if (!isOpen) return null;

  return isMobile ? (
    <InitialSyncModalMobile title={title} subtitle={subtitle} />
  ) : (
    <InitialSyncModalDesktop title={title} subtitle={subtitle} />
  );
};
