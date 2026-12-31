import React from 'react';
import { useCreateLeadModal } from '../hooks/useCreateLeadModal';
import { CreateLeadModalDesktop } from './CreateLeadModal.desktop';
import { CreateLeadModalMobile } from './CreateLeadModal.mobile';

interface CreateLeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const CreateLeadModal: React.FC<CreateLeadModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const { isDesktop, subProps } = useCreateLeadModal({ isOpen, onClose, onSuccess });

  return isDesktop ? (
    <CreateLeadModalDesktop {...subProps} />
  ) : (
    <CreateLeadModalMobile {...subProps} />
  );
};
