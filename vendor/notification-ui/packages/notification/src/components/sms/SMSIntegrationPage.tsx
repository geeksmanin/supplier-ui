import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { useSMSGateway } from '../../hooks/useSMSGateway';
import { SMSIntegrationPageDesktop } from './SMSIntegrationPage.desktop';
import { SMSIntegrationPageMobile } from './SMSIntegrationPage.mobile';

export const SMSIntegrationPage: React.FC = () => {
  const isMobile = useMediaQuery('(max-width: 768px)');
  const viewProps = useSMSGateway();
  return isMobile ? <SMSIntegrationPageMobile {...viewProps} /> : <SMSIntegrationPageDesktop {...viewProps} />;
};
