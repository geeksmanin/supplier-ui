import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { MessagePhoneActionMenuProps } from './MessagePhoneActionMenu.types';
import { MessagePhoneActionMenuDesktop } from './MessagePhoneActionMenu.desktop';
import { MessagePhoneActionMenuMobile } from './MessagePhoneActionMenu.mobile';

export const MessagePhoneActionMenu: React.FC<MessagePhoneActionMenuProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  if (!props.activePhone) return null;
  if (isDesktop) {
    return <MessagePhoneActionMenuDesktop {...props} />;
  }
  return <MessagePhoneActionMenuMobile {...props} />;
};
