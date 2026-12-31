import React from 'react';
import { ForwardMessageModalProps } from './ForwardMessageModal.types';
import { ForwardMessageModalDesktop } from './ForwardMessageModal.desktop';
import { ForwardMessageModalMobile } from './ForwardMessageModal.mobile';

export const ForwardMessageModal: React.FC<ForwardMessageModalProps> = (props) => {
  if (!props.isOpen || !props.message) return null;
  return props.isMobile ? (
    <ForwardMessageModalMobile {...props} />
  ) : (
    <ForwardMessageModalDesktop {...props} />
  );
};
