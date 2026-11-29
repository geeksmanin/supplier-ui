import React from 'react';
import type { StaffMember } from './whatsapp/WhatsAppDirectory.types';

export interface ChatChannel {
  id: string;
  name: string;
  description?: string;
  isGroup: boolean;
  membersCount: number;
  unreadCount?: number;
  lastMessage?: string;
  lastMessageTime?: string;
  avatarColor?: string;
}

export interface ChatMessageItem {
  id: string;
  channelId: string;
  senderId: string;
  senderName: string;
  senderRole?: string;
  content: string;
  attachments?: string[];
  timestamp: string;
  isSelf: boolean;
  receipts?: any[];
}

export type { StaffMember };

export interface ChatHubProps {
  dbName?: string;
  enableParticipantSearch?: boolean;
  enableGroupCreation?: boolean;
  pinLatestNotification?: boolean;
  allowedTabs?: ('direct' | 'groups' | 'directory' | 'notifications')[];
  onSearchParticipants?: (query: string) => Promise<StaffMember[]>;
  onCreateGroup?: (name: string, description: string, memberIds: string[]) => Promise<ChatChannel>;
  onResolveParticipants?: (ids: string[]) => Promise<Record<string, StaffMember>>;
  notificationFilter?: (n: any) => boolean;
}

