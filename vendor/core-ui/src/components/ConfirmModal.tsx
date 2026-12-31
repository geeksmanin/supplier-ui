import React from 'react';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { ConfirmModalDesktop } from './ConfirmModal.desktop';
import { ConfirmModalMobile } from './ConfirmModal.mobile';
import { ConfirmModalProps } from './ConfirmModal.types';

export type { ConfirmModalProps };

export const ConfirmModal: React.FC<ConfirmModalProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  return isDesktop ? <ConfirmModalDesktop {...props} /> : <ConfirmModalMobile {...props} />;
};
