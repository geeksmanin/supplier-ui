import React from 'react';
import { useNavigate, useParams, Navigate } from 'react-router-dom';
import { useMediaQuery } from '@geeksman/core-ui';
import { useAgentRoom } from '../hooks/useAgentRoom';
import { AgentRoomMobile } from './AgentRoomPage.mobile';
import { AgentRoomDesktop } from './AgentRoomPage.desktop';

export const AgentRoomPage: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    agent,
    activeTabId,
    setActiveTabId,
    context,
    messages,
    handlePostMessage,
    isLoading,
    refetchMessages,
    members,
    staffList,
    isGroupInfoOpen,
    setIsGroupInfoOpen,
    handleAddParticipants,
    handleRemoveParticipant,
    showJoinModal,
    handleJoinAgentStock,
    handleDismissJoinModal,
    loadOlderMessages,
    hasOlderMessages,
    loadingOlderMessages,
    onRetryMessage,
    mobileDetailHeaderActive,
  } = useAgentRoom();

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  if (isDesktop) {
    const rawId = id || (agent?.id ? agent.id.replace('agent-', '') : 'purchase');
    const cleanId = rawId.startsWith('agent-') ? rawId : `agent-${rawId}`;
    return <Navigate to={`/?channel=${encodeURIComponent(cleanId)}`} replace />;
  }

  return (
    <AgentRoomMobile
      agent={agent}
      context={context}
      activeTabId={activeTabId}
      setActiveTabId={setActiveTabId}
      messages={messages}
      isLoading={isLoading}
      onBack={handleBack}
      onNavigate={navigate}
      onPostMessage={handlePostMessage}
      onRetryMessage={onRetryMessage}
      onRefreshMessages={refetchMessages}
      onLoadOlderMessages={loadOlderMessages}
      hasOlderMessages={hasOlderMessages}
      loadingOlderMessages={loadingOlderMessages}
      members={members}
      staffList={staffList}
      isGroupInfoOpen={isGroupInfoOpen}
      setIsGroupInfoOpen={setIsGroupInfoOpen}
      onAddParticipants={handleAddParticipants}
      onRemoveParticipant={handleRemoveParticipant}
      showJoinModal={showJoinModal}
      onJoinConversation={handleJoinAgentStock}
      onDismissJoinModal={handleDismissJoinModal}
      mobileDetailHeaderActive={mobileDetailHeaderActive}
    />
  );
};
