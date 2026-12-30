import React from 'react';
import { useIsMobile } from '@geeksman/core-ui';
import { useWhatsAppIntegration } from '../hooks/useWhatsAppIntegration';
import { WhatsAppIntegrationPageDesktop } from './WhatsAppIntegrationPage.desktop';
import { WhatsAppIntegrationPageMobile } from './WhatsAppIntegrationPage.mobile';

export const WhatsAppIntegrationPage: React.FC = () => {
  const isMobile = useIsMobile();
  const state = useWhatsAppIntegration();

  return isMobile ? (
    <WhatsAppIntegrationPageMobile {...state} />
  ) : (
    <WhatsAppIntegrationPageDesktop {...state} />
  );
};
