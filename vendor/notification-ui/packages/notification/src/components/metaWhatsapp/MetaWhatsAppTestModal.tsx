import React from 'react';
import { useIsMobile } from '@geeksman/core-ui';
import { MetaWhatsAppTestModalProps } from './MetaWhatsAppTestFormBody';
import { MetaWhatsAppTestModalDesktop } from './MetaWhatsAppTestModal.desktop';
import { MetaWhatsAppTestModalMobile } from './MetaWhatsAppTestModal.mobile';

export const MetaWhatsAppTestModal: React.FC<MetaWhatsAppTestModalProps> = ({
  isOpen,
  ...rest
}) => {
  const isMobile = useIsMobile();

  if (!isOpen) return null;

  return isMobile ? (
    <MetaWhatsAppTestModalMobile {...rest} />
  ) : (
    <MetaWhatsAppTestModalDesktop {...rest} />
  );
};
