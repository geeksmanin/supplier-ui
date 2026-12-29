import React from 'react';
import { useIsMobile } from '@geeksman/core-ui';
import { useMetaWhatsAppMobile } from '../../hooks/useMetaWhatsAppMobile';
import { MetaWhatsAppDesktop } from './MetaWhatsAppPage.desktop';
import { MetaWhatsAppMobile } from './MetaWhatsAppPage.mobile';

export const MetaWhatsAppPage: React.FC = () => {
  const isMobile = useIsMobile();
  const mobileState = useMetaWhatsAppMobile();

  return isMobile ? <MetaWhatsAppMobile {...mobileState} /> : <MetaWhatsAppDesktop />;
};

export default MetaWhatsAppPage;
