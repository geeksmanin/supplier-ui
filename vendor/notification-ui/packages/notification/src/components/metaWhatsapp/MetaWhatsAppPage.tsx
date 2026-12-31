import React from 'react';
import { useIsMobile } from '@geeksman/core-ui';
import { useMetaWhatsAppMobile } from '../../hooks/useMetaWhatsAppMobile';
import { useMetaWhatsAppDesktop } from '../../hooks/useMetaWhatsAppDesktop';
import { MetaWhatsAppDesktop } from './MetaWhatsAppPage.desktop';
import { MetaWhatsAppMobile } from './MetaWhatsAppPage.mobile';

export const MetaWhatsAppPage: React.FC = () => {
  const isMobile = useIsMobile();
  const mobileState = useMetaWhatsAppMobile();
  const desktopState = useMetaWhatsAppDesktop({ enabled: !isMobile });

  return isMobile ? (
    <MetaWhatsAppMobile {...mobileState} />
  ) : (
    <MetaWhatsAppDesktop {...desktopState} />
  );
};

export default MetaWhatsAppPage;
