import React from 'react';

export interface GroupMemberItem {
  id: string;
  name: string;
  role?: string;
  branch?: string;
  phone?: string;
  email?: string;
  avatarText?: string;
  avatarBg?: string;
  isAdmin?: boolean;
  isSelf?: boolean;
  statusText?: string;
  principalType?: 'user' | 'team';
  memberNames?: string[];
}

export interface ThreadSettings {
  allow_member_message_delete?: boolean;
  allow_member_clear_chat?: boolean;
  allow_member_info_edit?: boolean;
  track_reply_status?: boolean;
}

export const GROUP_PERMISSION_TOGGLES: Array<{
  key: keyof ThreadSettings;
  label: string;
  sublabel: string;
}> = [
  {
    key: 'allow_member_message_delete',
    label: 'Delete Messages',
    sublabel: 'Allow members to delete their own messages',
  },
  {
    key: 'allow_member_clear_chat',
    label: 'Clear Chat',
    sublabel: 'Allow members to clear group conversation messages',
  },
  {
    key: 'allow_member_info_edit',
    label: 'Edit Group Info',
    sublabel: 'Allow members to edit group icon, title, and description',
  },
  {
    key: 'track_reply_status',
    label: 'Track Message Replies',
    sublabel: 'Highlight unreplied messages in red and replied messages in green',
  },
];

export interface WhatsAppGroupInfoProps {
  isOpen: boolean;
  onClose: () => void;
  groupId: string;
  groupTitle: string;
  groupDescription?: string;
  groupAvatarText?: string;
  groupAvatarBg?: string;
  groupAvatarIcon?: React.ReactNode;
  createdAt?: string;
  members: GroupMemberItem[];
  currentUserId?: string;
  staffList?: Array<{ id: string; name: string; role?: string; branch?: string; branchCode?: string; avatarText?: string; avatarBg?: string; principalType?: 'user' | 'team'; memberNames?: string[] }>;
  isAdmin?: boolean;
  canDeleteGroup?: boolean;
  onUpdateGroupInfo?: (title: string, description?: string, icon?: string, color?: string) => Promise<void> | void;
  onUploadGroupIcon?: (file: File) => Promise<string>;
  groupSettings?: ThreadSettings;
  onUpdateGroupSettings?: (settings: ThreadSettings) => Promise<void> | void;
  onAddMember?: () => void;
  onAddParticipants?: (staffIds: string[]) => Promise<void> | void;
  onRemoveMember?: (member: GroupMemberItem) => Promise<void> | void;
  onSelectMember?: (member: GroupMemberItem) => void;
  onExitGroup?: () => void;
  onDeleteGroup?: () => Promise<void> | void;
  onDeleteChatForMe?: () => Promise<void> | void;
  onClearChat?: () => Promise<void> | void;
  mediaCount?: number;
  onViewMedia?: () => void;
  onRefreshStaff?: () => Promise<void> | void;
  isRefreshingStaff?: boolean;
  onSearchStaff?: (query: string) => Promise<void> | void;
}
