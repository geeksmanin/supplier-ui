import React from 'react';
import {
  WhatsAppGroupInfoDesktop,
  WhatsAppGroupInfoMobile,
  GroupMemberItem,
} from '@geeksman/comments';
import { ConfirmModal } from '@geeksman/core-ui';
import { SamwadAgent, SamwadAgentContext } from '../agents/types';
import { AgentAvatar } from './AgentAvatar';
import { SamvadAssistantAvatar } from './SamvadAssistantAvatar';
import { AgentStockAvatar } from './AgentStockAvatar';

interface AgentRoomModalsProps {
  variant: 'desktop' | 'mobile';
  agent: SamwadAgent;
  context: SamwadAgentContext;
  settingsOpen: boolean;
  onCloseSettings: () => void;
  isGroupInfoOpen: boolean;
  onCloseGroupInfo: () => void;
  members: GroupMemberItem[];
  staffList: Array<{
    id: string;
    name: string;
    role?: string;
    branch?: string;
    branchCode?: string;
    avatarText?: string;
    avatarBg?: string;
  }>;
  onAddParticipants?: (staffIds: string[]) => Promise<void>;
  onRemoveParticipant?: (member: GroupMemberItem) => Promise<void>;
  showJoinModal?: boolean;
  onJoinConversation?: () => Promise<void> | void;
  onDismissJoinModal?: () => void;
}

export const AgentRoomModals: React.FC<AgentRoomModalsProps> = ({
  variant,
  agent,
  context,
  settingsOpen,
  onCloseSettings,
  isGroupInfoOpen,
  onCloseGroupInfo,
  members,
  staffList,
  onAddParticipants,
  onRemoveParticipant,
  showJoinModal = false,
  onJoinConversation,
  onDismissJoinModal,
}) => {
  const GroupInfoDrawer =
    variant === 'desktop' ? WhatsAppGroupInfoDesktop : WhatsAppGroupInfoMobile;

  return (
    <>
      {agent.settingsComponent && settingsOpen &&
        React.createElement(agent.settingsComponent, {
          context,
          onClose: onCloseSettings,
        })}
      <GroupInfoDrawer
        isOpen={isGroupInfoOpen}
        onClose={onCloseGroupInfo}
        groupId={agent.id}
        groupTitle={agent.name}
        groupDescription={agent.description}
        groupAvatarText={agent.slug.toUpperCase()}
        groupAvatarIcon={
          agent.id === 'agent-system' ? (
            <SamvadAssistantAvatar size={76} />
          ) : agent.id === 'agent-stock' ? (
            <AgentStockAvatar size={76} />
          ) : (
            <AgentAvatar size={76} icon={agent.avatarIcon} bg={agent.avatarBg} isVerified={false} />
          )
        }
        groupAvatarBg={agent.avatarBg || '#FFFFFF'}
        members={members}
        staffList={staffList}
        onAddParticipants={onAddParticipants}
        onRemoveMember={onRemoveParticipant}
        createdAt={undefined}
        currentUserId={context.currentUserId}
      />
      <ConfirmModal
        isOpen={Boolean(showJoinModal)}
        title="Join Agent Stock"
        message="You are not currently a participant of Agent Stock. Would you like to join this conversation to receive real-time updates and push notifications for stock movements?"
        confirmText="Join Conversation"
        cancelText="Maybe Later"
        variant="primary"
        onConfirm={() => {
          if (onJoinConversation) void onJoinConversation();
        }}
        onCancel={() => {
          if (onDismissJoinModal) onDismissJoinModal();
        }}
      />
    </>
  );
};
