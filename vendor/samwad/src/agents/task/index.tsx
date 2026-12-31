import React, { useMemo } from 'react';
import { registerSamwadAgent } from '../registry';
import { SamwadAgent } from '../types';
import { StaffTaskAgentView } from '@geeksman/ticketing';
import type { TaskThreadClient } from '@geeksman/ticketing/agents/staff/StaffTaskAgentView.types';
import { tagsService } from '@geeksman/tags';
import { useSamwadApi } from '../../hooks/useSamwadApi';

const TaskAgentBridge: React.FC<any> = ({
  agentHeader,
  messages,
  isLoading,
  onPostMessage,
  onRefreshMessages,
  onBack,
}) => {
  const {
    fetchThreads,
    resolveThreadByEntity,
    fetchThreadMessages,
    sendThreadMessage,
    markThreadAsRead,
    deleteThreadMessage,
    toggleThreadMessageDiscard,
    addParticipant,
    removeParticipant,
    updateThread,
    updateThreadSettings,
    fetchUserDirectory,
  } = useSamwadApi();

  const threadClient = useMemo<TaskThreadClient>(
    () => ({
      fetchTaskThreads: (params) => fetchThreads({ ...(params || {}), entity_type: 'ticket' }),
      resolveThreadByEntity,
      fetchThreadMessages,
      sendThreadMessage,
      markThreadAsRead,
      deleteThreadMessage,
      toggleThreadMessageDiscard,
      addParticipant,
      removeParticipant,
      updateThread,
      updateThreadSettings,
      fetchUserDirectory,
    }),
    [
      fetchThreads,
      resolveThreadByEntity,
      fetchThreadMessages,
      sendThreadMessage,
      markThreadAsRead,
      deleteThreadMessage,
      toggleThreadMessageDiscard,
      addParticipant,
      removeParticipant,
      updateThread,
      updateThreadSettings,
      fetchUserDirectory,
    ]
  );

  return (
    <StaffTaskAgentView
      leftHeader={agentHeader}
      hideHeader={true}
      onBack={onBack}
      messages={messages || []}
      isLoading={isLoading}
      onPostMessage={onPostMessage}
      onRefreshMessages={onRefreshMessages}
      tagsClient={tagsService}
      threadClient={threadClient}
    />
  );
};

export const taskAgentConfig: SamwadAgent = {
  id: 'agent-task',
  slug: 'task',
  name: 'Tasks',
  type: 'workspace',
  description: 'WhatsApp-style group threads for free-form incoming stock updates, photos, and team collaboration.',
  subtitle: 'WhatsApp-style group threads for incoming stock & operations',
  isVerified: true,
  isPinned: true,
  hideHeader: true,
  showBottomNav: false,
  searchPlaceholder: 'Search tasks, brief, creator, or tag...',
  avatarBg: '#FFFFFF',
  avatarIcon: 'agent-task',
  applications: ['samwad', 'staff'],
  tags: ['samwad', 'staff', 'operations', 'tasks', 'ticketing'],
  tabs: [
    {
      id: 'task_workspace',
      label: 'GROUP TASKS',
      showBottomNav: false,
      component: (props: any) => <TaskAgentBridge {...props} />,
    },
  ],
  headerActions: [],
  quickPrompts: [],
};

registerSamwadAgent(taskAgentConfig);
