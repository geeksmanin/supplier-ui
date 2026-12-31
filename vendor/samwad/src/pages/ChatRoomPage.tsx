import React from 'react';
import { useParams, Navigate, useNavigate } from 'react-router-dom';
import { useMediaQuery } from '@geeksman/core-ui';
import { useChatController } from '../hooks/useChatController';
import { ChatRoomPageDesktop } from './ChatRoomPage.desktop';
import { ChatRoomPageMobile } from './ChatRoomPage.mobile';

export const ChatRoomPage: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const shouldRenderMobileRoom =
    !isDesktop && Boolean(id) && id !== 'default' && !id!.startsWith('dm-') && !id!.startsWith('agent-') && id !== 'stock';

  const chat = useChatController({
    channelId: shouldRenderMobileRoom ? (id || null) : null,
    onBack: () => navigate('/'),
    onExit: () => navigate('/'),
    onSelectMember: (memberId) => navigate(`/threads/${memberId}`),
  });

  if (isDesktop) {
    return <ChatRoomPageDesktop />;
  }

  if (!id || id === 'default' || id.startsWith('dm-')) {
    return <Navigate to="/" replace />;
  }

  if (id.startsWith('agent-') || id === 'stock') {
    return <Navigate to={`/samwad/agent/${id.replace('agent-', '')}`} replace />;
  }

  return <ChatRoomPageMobile chat={chat} />;
};

export { ChatRoomPageDesktop } from './ChatRoomPage.desktop';
export { ChatRoomPageMobile } from './ChatRoomPage.mobile';
