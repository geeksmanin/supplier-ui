import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { AgentChatStreamProps } from './AgentChatStream.types';
import { useAgentChatStream } from './useAgentChatStream';
import { AgentChatStreamDesktop } from './AgentChatStream.desktop';
import { AgentChatStreamMobile } from './AgentChatStream.mobile';

export const AgentChatStream: React.FC<AgentChatStreamProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const viewProps = useAgentChatStream(props);
  return isDesktop ? <AgentChatStreamDesktop {...viewProps} /> : <AgentChatStreamMobile {...viewProps} />;
};

export * from './AgentChatStream.types';
