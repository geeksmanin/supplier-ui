import React from 'react';
import { TaskTicket, TaskTicketItem, TaskFilterKey } from '../hooks/useStaffTaskAgent';
import { ParsedIncomingStockTask } from '../../utils/incomingStockParser';
import { TaskMessageParserPlugin } from '../../utils/taskMessageParserRegistry';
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

export interface StaffTaskAgentViewProps {
  leftHeader?: React.ReactNode;
  messages?: any[];
  isLoading?: boolean;
  onPostMessage?: (text: string, files?: File[]) => Promise<void> | void;
  onRefreshMessages?: () => void;
  tagsClient?: TaskTagsApiClient;
}

export interface StaffTaskAgentLayoutProps {
  leftHeader?: React.ReactNode;
  search: string;
  onSearchChange: (v: string) => void;
  statusFilter: TaskFilterKey;
  onStatusFilterChange: (k: TaskFilterKey) => void;
  loading: boolean;
  saving: boolean;
  allTasks?: TaskTicket[];
  filteredTasks: TaskTicket[];
  selectedTask: TaskTicket | null;
  selectedTaskId: string | null;
  onSelectTask: (id: string | null) => void;
  selectedLocation: string;
  onSelectLocation: (loc: string) => void;
  locationCounts: [string, number][];
  visibleItems: TaskTicketItem[];
  totalItemsCount: number;
  messages: any[];
  chatInput: string;
  onChatInputChange: (v: string) => void;
  onSendCommonChat: (e: React.FormEvent) => void;
  onRefresh: () => void;
  onOpenNewModal: () => void;
  onOpenEditModal: (task: TaskTicket) => void;
  onOpenVerifyConfirm: () => void;
  onConvertToTask: (parsed: ParsedIncomingStockTask, files?: File[], tags?: TaskTag[]) => void;
  onCreateQuickTask?: (input: { title: string; description?: string; rawText?: string; files?: File[]; tags?: TaskTag[] }) => Promise<any>;
  inlineCreateOpen?: boolean;
  onSetInlineCreateOpen?: (open: boolean) => void;
  onAttachTaskPhotos?: (task: TaskTicket, files: File[]) => Promise<void>;
  onPostTaskChatUpdate?: (task: TaskTicket, text: string, files?: File[]) => Promise<void>;
  onCommitOperationalUpdate?: (task: TaskTicket, nextItems: TaskTicketItem[], checkedBy: string, startedTime: string) => Promise<void>;
  onToggleItemDone: (task: TaskTicket, itemId: string) => void;
  onSetItemQty: (task: TaskTicket, itemId: string, qty: number) => void;
  onAttachItemPhoto: (task: TaskTicket, itemId: string, file: File) => void;
  mobileShowDetail: boolean;
  onBackToList: () => void;
  registeredParsers: TaskMessageParserPlugin[];
  enabledParserIds: string[];
  onToggleParser: (id: string) => void;
  availableTags?: TaskTag[];
  selectedTagFilter?: string | null;
  onSelectTagFilter?: (tagId: string | null) => void;
  onCreateTag?: (name: string, color: string) => void;
  onUpdateTagColor?: (id: string, color: string) => void;
  onDeleteTag?: (id: string) => void;
  onToggleTaskTag?: (task: TaskTicket, tag: TaskTag) => void;
}

