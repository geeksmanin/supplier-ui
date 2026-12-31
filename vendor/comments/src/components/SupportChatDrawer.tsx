import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { SupportChatDrawerDesktop } from './SupportChatDrawer.desktop';
import { SupportChatDrawerMobile } from './SupportChatDrawer.mobile';

export interface SupportChatDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  headerIcon?: React.ReactNode;
  headerExtra?: React.ReactNode;
  children: React.ReactNode;
}

export const SupportChatDrawer: React.FC<SupportChatDrawerProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  if (isDesktop) {
    return <SupportChatDrawerDesktop {...props} />;
  }
  return <SupportChatDrawerMobile {...props} />;
};
