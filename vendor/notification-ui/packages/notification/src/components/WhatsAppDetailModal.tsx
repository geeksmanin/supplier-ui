import React from 'react';
import { useIsMobile } from '@geeksman/core-ui';
import { WhatsAppConnectionInfo } from './WhatsAppIntegrationPage.desktop';
import { useWhatsAppDetailModal } from '../hooks/useWhatsAppDetailModal';
import { WhatsAppDetailModalDesktop } from './WhatsAppDetailModal.desktop';
import { WhatsAppDetailModalMobile } from './WhatsAppDetailModal.mobile';

interface WhatsAppDetailModalProps {
  connection: WhatsAppConnectionInfo | null;
  isOpen: boolean;
  onClose: () => void;
  onRefresh: () => void;
  onDisconnect: (id: string) => Promise<void>;
  onReconnect: (id: string) => Promise<void>;
  onDelete: (id: string) => void;
}

export const WhatsAppDetailModal: React.FC<WhatsAppDetailModalProps> = ({
  connection,
  isOpen,
  onClose,
  onRefresh,
  onDisconnect,
  onReconnect,
  onDelete,
}) => {
  const isMobile = useIsMobile();
  const state = useWhatsAppDetailModal({ connection });

  if (!isOpen || !connection) return null;

  const isConnected = connection.status === 'CONNECTED';
  const viewProps = {
    connection,
    isConnected,
    fromPhone: state.fromPhone,
    toPhone: state.toPhone,
    setToPhone: state.setToPhone,
    text: state.text,
    setText: state.setText,
    mediaType: state.mediaType,
    setMediaType: state.setMediaType,
    mediaName: state.mediaName,
    caption: state.caption,
    setCaption: state.setCaption,
    sending: state.sending,
    checking: state.checking,
    checkResult: state.checkResult,
    lastResult: state.lastResult,
    onFileChange: state.handleFileChange,
    onCheckNumber: state.handleCheckNumber,
    onSend: state.handleSend,
    onClose,
    onRefresh,
    onDisconnect,
    onReconnect,
    onDelete,
  };

  return isMobile ? (
    <WhatsAppDetailModalMobile {...viewProps} />
  ) : (
    <WhatsAppDetailModalDesktop {...viewProps} />
  );
};
