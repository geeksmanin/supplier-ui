import React from 'react';
import { Z_INDEX } from '@geeksman/core-ui';
import { NetworkStatusBanner } from '../components/NetworkStatusBanner';
import { SamwadChatRoomView } from '../components/SamwadChatRoomView';
import { ChatControllerState } from '../hooks/useChatController';

export interface ChatRoomPageMobileProps {
  chat: ChatControllerState;
}

export const ChatRoomPageMobile: React.FC<ChatRoomPageMobileProps> = ({ chat }) => {
  return (
    <div
      style={{
        width: '100vw',
        height: '100dvh',
        overflow: 'hidden',
        position: 'fixed',
        inset: 0,
        zIndex: Z_INDEX.FULLSCREEN_PAGE,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <NetworkStatusBanner />
      <SamwadChatRoomView chat={chat} isMobile={true} />
    </div>
  );
};
