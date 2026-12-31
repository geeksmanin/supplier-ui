import React, { useState } from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { LogoutConfirmModalDesktop } from './LogoutConfirmModal.desktop';
import { LogoutConfirmModalMobile } from './LogoutConfirmModal.mobile';

interface LogoutConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (clearWorkspaceData: boolean) => void;
}

export const LogoutConfirmModal: React.FC<LogoutConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
}) => {
  const isMobile = useMediaQuery('(max-width: 767px)');
  const [clearWorkspaceData, setClearWorkspaceData] = useState(false);

  if (!isOpen) return null;

  const handleConfirm = () => {
    onClose();
    onConfirm(clearWorkspaceData);
  };

  return isMobile ? (
    <LogoutConfirmModalMobile
      onClose={onClose}
      onConfirm={handleConfirm}
      clearWorkspaceData={clearWorkspaceData}
      onToggleClearWorkspaceData={setClearWorkspaceData}
    />
  ) : (
    <LogoutConfirmModalDesktop
      onClose={onClose}
      onConfirm={handleConfirm}
      clearWorkspaceData={clearWorkspaceData}
      onToggleClearWorkspaceData={setClearWorkspaceData}
    />
  );
};
