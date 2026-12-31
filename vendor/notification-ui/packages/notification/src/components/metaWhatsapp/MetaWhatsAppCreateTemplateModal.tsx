import React from 'react';
import { useIsMobile } from '@geeksman/core-ui';
import { MetaWhatsAppCreateTemplateModalProps } from './MetaWhatsAppCreateTemplateFormBody';
import { MetaWhatsAppCreateTemplateModalDesktop } from './MetaWhatsAppCreateTemplateModal.desktop';
import { MetaWhatsAppCreateTemplateModalMobile } from './MetaWhatsAppCreateTemplateModal.mobile';

export const MetaWhatsAppCreateTemplateModal: React.FC<MetaWhatsAppCreateTemplateModalProps> = ({
  isOpen,
  ...rest
}) => {
  const isMobile = useIsMobile();

  if (!isOpen) return null;

  return isMobile ? (
    <MetaWhatsAppCreateTemplateModalMobile {...rest} />
  ) : (
    <MetaWhatsAppCreateTemplateModalDesktop {...rest} />
  );
};
