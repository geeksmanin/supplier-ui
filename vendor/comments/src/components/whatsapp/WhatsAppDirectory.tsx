import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { WhatsAppDirectoryProps } from './WhatsAppDirectory.types';
import { WhatsAppDirectoryMobile } from './WhatsAppDirectory.mobile';
import { WhatsAppDirectoryDesktop } from './WhatsAppDirectory.desktop';

export const WhatsAppDirectory: React.FC<WhatsAppDirectoryProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  if (isDesktop) {
    return <WhatsAppDirectoryDesktop {...props} />;
  }
  return <WhatsAppDirectoryMobile {...props} />;
};

export * from './WhatsAppDirectory.types';
export { WhatsAppDirectoryMobile } from './WhatsAppDirectory.mobile';
export { WhatsAppDirectoryDesktop } from './WhatsAppDirectory.desktop';
