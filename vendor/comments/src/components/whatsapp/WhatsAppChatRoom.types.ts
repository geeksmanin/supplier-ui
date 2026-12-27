import React from 'react';
import { WhatsAppMessageProps } from './WhatsAppMessageBubble';
import { GroupMemberItem } from './WhatsAppGroupInfo.types';
import { OrderLineItem } from './WhatsAppOrderCard.types';

export interface WhatsAppChatRoomProps {
  channelId: string;
  title: string;
  subtitle?: string;
  avatarText?: string;
  avatarIcon?: React.ReactNode;
  avatarBg?: string;
  isGroup?: boolean;
  isOrder?: boolean;
  messages: WhatsAppMessageProps[];
  currentUserId: string;
  onBack: () => void;
  onSendMessage: (text: string, replyToMsgId?: string) => void;
  onSendVoiceNote?: (audioFileOrDuration: File | number, durationSeconds?: number) => void;
  onSendImage?: (url: string, caption: string, replyToMsgId?: string, file?: File, photos?: string[]) => void;
  onSendImages?: (images: Array<{ url: string; caption?: string; file?: File }>, replyToMsgId?: string) => void;
  onSendDocument?: (url: string, fileName: string, replyToMsgId?: string, file?: File) => void;
  onAttachOptionClick?: (optionId: string) => void;
  onCallClick?: (type: 'audio' | 'video') => void;
  customCardComponent?: React.ReactNode;
  groupDescription?: string;
  members?: GroupMemberItem[];
  createdAt?: string;
  onAddMember?: () => void;
  onAddParticipants?: (staffIds: string[]) => Promise<void> | void;
  onRemoveMember?: (member: GroupMemberItem) => Promise<void> | void;
  onSelectMember?: (member: GroupMemberItem) => void;
  onExitGroup?: () => void;
  isAdmin?: boolean;
  canDeleteGroup?: boolean;
  onUpdateGroupInfo?: (title: string, description?: string, icon?: string, color?: string) => Promise<void> | void;
  onUploadGroupIcon?: (file: File) => Promise<string>;
  groupSettings?: import('./WhatsAppGroupInfo.types').ThreadSettings;
  onUpdateGroupSettings?: (settings: import('./WhatsAppGroupInfo.types').ThreadSettings) => Promise<void> | void;
  onDeleteGroup?: () => Promise<void> | void;
  onDeleteChat?: () => Promise<void> | void;
  onDeleteChatForMe?: () => Promise<void> | void;
  onClearChat?: () => Promise<void> | void;
  onDeleteMessage?: (messageId: string) => Promise<void> | void;
  onForwardMessage?: (msg: WhatsAppMessageProps) => void;
  onToggleDiscardMessage?: (messageId: string, isDiscarded: boolean) => Promise<void> | void;
  onRetryMessage?: (messageId: string) => Promise<void> | void;
  // Order & Ticket Specific Props
  orderCode?: string;
  customerName?: string;
  orderStatus?: string;
  totalAmount?: number | string;
  shippingAddress?: string;
  orderDate?: string;
  orderItems?: OrderLineItem[];
  onUpdatePackedQty?: (itemId: string, newQty: number) => void;
  onMarkPacked?: () => void;
  onAttachPhoto?: () => void;
  // Ticket Transfer Props
  ticketId?: string;
  ticketTitle?: string;
  currentAssigneeName?: string;
  currentBranchCode?: string;
  currentBranchName?: string;
  branches?: Array<{ id?: string; code: string; name: string }>;
  staffList?: Array<{ id: string; name: string; role?: string; branch?: string; branchCode?: string; avatarText?: string; avatarBg?: string }>;
  onTransferTicket?: (newStaffId: string, reason: string, branchCode?: string) => Promise<void> | void;
  onRefreshStaff?: () => Promise<void> | void;
  isRefreshingStaff?: boolean;
  onSearchStaff?: (query: string) => Promise<void> | void;
  // Dynamic Agent Menu Actions for 3-dots
  menuActions?: WhatsAppChatMenuAction[];
  // Header click handler for drawers / details
  onHeaderClick?: () => void;
  // Media & Attachment Capabilities
  enableImageEditor?: boolean;
  enableDocumentViewer?: boolean;
  // Focus Management
  autoFocus?: boolean;
  // In-Chat Search (optional external SQLite/backend FTS + visibility loader)
  onSearchMessages?: (query: string) => Promise<WhatsAppMessageProps[]>;
  onEnsureMessageVisible?: (message: WhatsAppMessageProps) => Promise<boolean> | boolean;
  // External reply trigger (e.g. from pinned customCardComponent) & quote jump fallback
  replyRequest?: { seq: number; message: WhatsAppMessageProps } | null;
  onReplyQuoteFallback?: (targetMsgId: string) => boolean | void;
}

export interface WhatsAppChatMenuAction {
  id: string;
  label: string;
  icon?: React.ReactNode;
  variant?: 'normal' | 'danger';
  onClick: () => void;
}

