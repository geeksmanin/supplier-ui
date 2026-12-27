import React from 'react';
import type { WhatsAppMessageProps, GroupMemberItem } from '@geeksman/comments';
import type { TaskTicket, TaskFilterKey, TaskSaveStatus } from '../hooks/useStaffTaskAgent';
import type { TaskTag } from '../../utils/taskTagsStore';

export interface TaskTagsApiClient {
  list: (ownerEntity: string, limit?: number) => Promise<any[]>;
  create: (payload: {
    name: string;
    owner_entity: string;
    owner_id: string;
    color?: string;
    is_active?: boolean;
  }) => Promise<any>;
  updateColor: (id: string | number, color: string) => Promise<any>;
  remove: (id: string | number) => Promise<void>;
}

export interface TaskThreadSummary {
  id: string;
  entity_id?: string;
  title?: string;
  description?: string;
  unread_count?: number;
  last_message_snippet?: string;
  last_message_text?: string;
  last_message_at?: string;
  participants?: any[];
  settings?: Record<string, any>;
}

export interface TaskThreadClient {
  fetchTaskThreads?: (params?: Record<string, any>) => Promise<TaskThreadSummary[]>;
  resolveThreadByEntity: (entityType: string, entityKey: string) => Promise<TaskThreadSummary | null>;
  fetchThreadMessages: (threadId: string, params?: Record<string, any>) => Promise<any[]>;
  sendThreadMessage: (threadId: string, payload: Record<string, any>) => Promise<any>;
  markThreadAsRead: (threadId: string) => Promise<void>;
  deleteThreadMessage?: (threadId: string, messageId: string) => Promise<any>;
  toggleThreadMessageDiscard?: (threadId: string, messageId: string, isDiscarded: boolean) => Promise<any>;
  addParticipant?: (threadId: string, payload: Record<string, any>) => Promise<any>;
  removeParticipant?: (threadId: string, memberId: string) => Promise<any>;
  updateThread?: (threadId: string, payload: Record<string, any>) => Promise<any>;
  updateThreadSettings?: (threadId: string, settings: Record<string, any>) => Promise<any>;
  fetchUserDirectory?: (params?: Record<string, any>) => Promise<any[]>;
}

export interface TaskThreadChatControllerState {
  threadId: string;
  thread: TaskThreadSummary | null;
  threadLoading: boolean;
  sending: boolean;
  currentUserId: string;
  messages: WhatsAppMessageProps[];
  members: GroupMemberItem[];
  staffList: Array<{ id: string; name: string; role?: string; branch?: string; branchCode?: string; avatarText?: string; avatarBg?: string }>;
  onSendMessage: (text: string, replyToMsgId?: string) => void;
  onSendImage: (url: string, caption: string, replyToMsgId?: string, file?: File, photos?: string[]) => void;
  onSendImages: (images: Array<{ url: string; caption?: string; file?: File }>, replyToMsgId?: string) => void;
  onSendDocument: (url: string, fileName: string, replyToMsgId?: string, file?: File) => void;
  onSendVoiceNote: (fileOrDuration: File | number, durationSeconds?: number) => void;
  onDeleteMessage: (messageId: string) => Promise<void>;
  onToggleDiscardMessage: (messageId: string, isDiscarded: boolean) => Promise<void>;
  onAddParticipants: (staffIds: string[]) => Promise<void>;
  onRemoveMember: (member: GroupMemberItem) => Promise<void>;
  onUpdateGroupInfo: (title: string, description?: string, icon?: string, color?: string) => Promise<void>;
  onUpdateGroupSettings: (settings: Record<string, any>) => Promise<void>;
}

export interface StaffTaskAgentViewProps {
  leftHeader?: React.ReactNode;
  hideHeader?: boolean;
  onBack?: () => void;
  messages?: any[];
  isLoading?: boolean;
  onPostMessage?: (text: string, files?: File[]) => Promise<void> | void;
  onRefreshMessages?: () => void;
  tagsClient?: TaskTagsApiClient;
  threadClient?: TaskThreadClient;
}

export interface StaffTaskAgentLayoutProps {
  leftHeader?: React.ReactNode;
  hideHeader?: boolean;
  onBack?: () => void;
  search: string;
  onSearchChange: (v: string) => void;
  statusFilter: TaskFilterKey;
  onStatusFilterChange: (k: TaskFilterKey) => void;
  loading: boolean;
  loadingMore: boolean;
  hasMore: boolean;
  onLoadMore: () => void;
  saving: boolean;
  saveStatus: TaskSaveStatus;
  allTasks: TaskTicket[];
  filteredTasks: TaskTicket[];
  selectedTask: TaskTicket | null;
  selectedTaskId: string | null;
  onSelectTask: (id: string | null) => void;
  threadSummariesByTaskId: Record<string, TaskThreadSummary>;
  threadChat: TaskThreadChatControllerState;
  messages: any[];
  chatInput: string;
  onChatInputChange: (v: string) => void;
  onSendCommonChat: (e: React.FormEvent) => void;
  onRefresh: () => void;
  onOpenNewModal: () => void;
  onOpenEditModal: (task: TaskTicket) => void;
  onOpenVerifyConfirm: () => void;
  onOpenDeleteConfirm: () => void;
  onMarkWorking: (task: TaskTicket) => Promise<void>;
  onCreateQuickTask: (input: {
    title?: string;
    description?: string;
    recAt?: string;
    rawText?: string;
    files?: File[];
    tags?: TaskTag[];
  }) => Promise<TaskTicket | null>;
  inlineCreateOpen: boolean;
  onSetInlineCreateOpen: (open: boolean) => void;
  mobileShowDetail: boolean;
  onBackToList: () => void;
  availableTags: TaskTag[];
  selectedTagFilter: string | null;
  onSelectTagFilter: (tagId: string | null) => void;
  onCreateTag: (name: string, color: string) => void;
  onUpdateTagColor: (id: string, color: string) => void;
  onDeleteTag: (id: string) => void;
  onToggleTaskTag: (task: TaskTicket, tag: TaskTag) => void;
}
