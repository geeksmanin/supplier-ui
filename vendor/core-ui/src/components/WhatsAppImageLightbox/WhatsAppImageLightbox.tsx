import React from 'react';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { WhatsAppImageLightboxProps } from './WhatsAppImageLightbox.types';
import { WhatsAppImageLightboxDesktop } from './WhatsAppImageLightbox.desktop';
import { WhatsAppImageLightboxMobile } from './WhatsAppImageLightbox.mobile';

export * from './WhatsAppImageLightbox.types';
export { WhatsAppImageLightboxDesktop } from './WhatsAppImageLightbox.desktop';
export { WhatsAppImageLightboxMobile } from './WhatsAppImageLightbox.mobile';

export const WhatsAppImageLightbox: React.FC<WhatsAppImageLightboxProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');

  if (!props.isOpen) return null;

  return isDesktop ? (
    <WhatsAppImageLightboxDesktop {...props} />
  ) : (
    <WhatsAppImageLightboxMobile {...props} />
  );
};
