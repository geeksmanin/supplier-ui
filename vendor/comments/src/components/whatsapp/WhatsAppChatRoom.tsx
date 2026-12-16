import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { WhatsAppChatRoomProps } from './WhatsAppChatRoom.types';
import { WhatsAppChatRoomMobile } from './WhatsAppChatRoom.mobile';
import { WhatsAppChatRoomDesktop } from './WhatsAppChatRoom.desktop';

export const WhatsAppChatRoom: React.FC<WhatsAppChatRoomProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  return isDesktop ? (
    <WhatsAppChatRoomDesktop key={props.channelId} {...props} />
  ) : (
    <WhatsAppChatRoomMobile key={props.channelId} {...props} />
  );
};

export { WhatsAppChatRoomMobile } from './WhatsAppChatRoom.mobile';
export { WhatsAppChatRoomDesktop } from './WhatsAppChatRoom.desktop';
export type { WhatsAppChatRoomProps } from './WhatsAppChatRoom.types';
