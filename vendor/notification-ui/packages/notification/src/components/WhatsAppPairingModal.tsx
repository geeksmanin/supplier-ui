import React from 'react';
import { useIsMobile } from '@geeksman/core-ui';
import { useWhatsAppPairing, UseWhatsAppPairingParams } from '../hooks/useWhatsAppPairing';
import { WhatsAppPairingModalDesktop } from './WhatsAppPairingModal.desktop';
import { WhatsAppPairingModalMobile } from './WhatsAppPairingModal.mobile';

export const WhatsAppPairingModal: React.FC<UseWhatsAppPairingParams> = (props) => {
  const isMobile = useIsMobile();
  const state = useWhatsAppPairing(props);

  return isMobile ? (
    <WhatsAppPairingModalMobile {...state} />
  ) : (
    <WhatsAppPairingModalDesktop {...state} />
  );
};
