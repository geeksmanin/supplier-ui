import React from 'react';
import { TableData } from '../types/table';
import { OrderItemLine } from '../utils/orderTableUtils';

export interface ChatTheme {
  primaryColor: string;
  bubbleSelfBg: string;
  bubbleSelfText: string;
  bubbleOtherBg: string;
  bubbleOtherText: string;
  bubbleSelfBorder?: string;
  bubbleOtherBorder?: string;
  fontFamily?: string;
}

export interface ChatMessageImage {
  url: string;
  name?: string;
  size?: number;
  type?: string;
}

export type ChatMediaType = 'image' | 'video' | 'audio' | 'pdf' | 'document';

export const getMediaType = (img?: ChatMessageImage | { url: string; name?: string; type?: string }): ChatMediaType => {
  if (!img) return 'document';
  const url = (img.url || '').toLowerCase();
  const name = (img.name || '').toLowerCase();
  const type = (img.type || '').toLowerCase();

  if (type.startsWith('video/') || url.endsWith('.mp4') || url.endsWith('.webm') || name.endsWith('.mp4') || name.endsWith('.webm')) {
    return 'video';
  }
  if (type.startsWith('audio/') || url.endsWith('.wav') || url.endsWith('.mp3') || (url.endsWith('.webm') && name.includes('voice')) || name.endsWith('.wav') || name.endsWith('.mp3')) {
    return 'audio';
  }
  if (
    type === 'application/pdf' ||
    url.endsWith('.pdf') || url.includes('.pdf?') ||
    name.endsWith('.pdf')
  ) {
    return 'pdf';
  }
  if (
    type.startsWith('image/') ||
    url.endsWith('.png') || url.endsWith('.jpg') || url.endsWith('.jpeg') || url.endsWith('.gif') || url.endsWith('.webp') || url.endsWith('.svg') ||
    name.endsWith('.png') || name.endsWith('.jpg') || name.endsWith('.jpeg') || name.endsWith('.gif') || name.endsWith('.webp') || name.endsWith('.svg') ||
    url.startsWith('data:image/')
  ) {
    return 'image';
  }
  return 'document';
};

export interface ChatMessage {
  id: string;
  content: string;
  created_at: string;
  status?: 'sending' | 'sent' | 'error';
  conversation_id?: string;
  parent_comment_id?: string | null;
  parent_comment?: {
    id: string;
    content: string;
    created_by?: {
      name: string;
      display_name?: string;
    };
    images?: ChatMessageImage[];
  } | null;
  created_by_id?: string;
  created_by?: {
    id: string;
    name: string;
    display_name?: string;
    username?: string;
    email?: string;
  };
  images?: ChatMessageImage[];
  metadata?: {
    is_discarded?: boolean;
    discarded_at?: string;
    discarded_by?: string;
    discarded_by_id?: string;
    [key: string]: any;
  };
}

export interface ChatChannel {
  id: string;
  owner_name?: string;
  created_by?: {
    name: string;
    email?: string;
  };
}

export interface ChatPanelProps {
  selectedChannel: ChatChannel;
  currentUserId: string;
  fetchComments?: (since?: string) => Promise<ChatMessage[]>;
  onSendMessage?: (content: string, parentId?: string | null, images?: ChatMessageImage[]) => Promise<ChatMessage>;
  onFilesUpload?: (files: File[]) => Promise<ChatMessageImage[]>;
  onToggleDiscardMessage?: (messageId: string, isDiscarded: boolean) => Promise<void>;
  isAdmin?: boolean;
  showHeader?: boolean;
  theme?: ChatTheme;
  mediaBaseUrl?: string;
  apiBaseUrl?: string;
  tenantCode?: string;
  userToken?: string;
  organisationId?: string;
  entityName?: string;
  maxVideoDurationSeconds?: number;
  resolveUrl?: (path: string) => string;
  resolveConfig?: () => {
    apiBaseUrl?: string;
    tenantCode?: string;
    userToken?: string;
    organisationId?: string;
  };
  topSlot?: React.ReactNode;
  initialScrollPosition?: 'top' | 'bottom';
  hideDiscarded?: boolean;
  orderItems?: OrderItemLine[];
  orderCaption?: string;
  autoSeedOrderTable?: boolean;
}

export type ChatPanelDesktopProps = ChatPanelProps;
export type ChatPanelMobileProps = ChatPanelProps;

export const LANGUAGES = [
  { code: 'auto', name: 'Auto' },
  { code: 'en-US', name: 'EN (US)' },
  { code: 'en-IN', name: 'EN (IN)' },
  { code: 'hi-IN', name: 'Hindi' },
  { code: 'mr-IN', name: 'Marathi' },
  { code: 'gu-IN', name: 'Gujarati' },
  { code: 'ta-IN', name: 'Tamil' },
  { code: 'te-IN', name: 'Telugu' },
  { code: 'es-ES', name: 'Spanish' }
];

export const formatFileName = (name: string, maxLen = 14): string => {
  if (!name || name.length <= maxLen) return name;
  const idx = name.lastIndexOf('.');
  if (idx === -1) return name.slice(0, maxLen) + '...';
  const ext = name.slice(idx);
  const base = name.slice(0, idx);
  const leftLen = maxLen - ext.length;
  if (leftLen <= 3) return base.slice(0, 5) + '...' + ext;
  return base.slice(0, leftLen) + '...' + ext;
};

export const defaultTheme: ChatTheme = {
  primaryColor: 'var(--primary, #10B981)',
  bubbleSelfBg: 'rgba(16, 185, 129, 0.1)',
  bubbleSelfText: '#047857',
  bubbleOtherBg: 'rgba(241, 245, 249, 0.65)',
  bubbleOtherText: '#1e293b',
  bubbleSelfBorder: '1px solid rgba(16, 185, 129, 0.2)',
  bubbleOtherBorder: '1px solid rgba(226, 232, 240, 0.8)',
  fontFamily: '"Outfit", "Inter", sans-serif'
};

