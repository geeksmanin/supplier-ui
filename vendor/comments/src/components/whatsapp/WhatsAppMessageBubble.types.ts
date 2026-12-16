import { TableData } from '../../types/table';

export interface WhatsAppMessageProps {
  id: string;
  senderId: string;
  senderName: string;
  content: string;
  timestamp: string;
  isSelf: boolean;
  status?: 'pending' | 'sent' | 'delivered' | 'read' | 'failed' | 'error';
  canRetry?: boolean;
  onRetry?: (msgId: string) => void;
  _createdAt?: number;
  createdAt?: string | number | Date;
  created_at?: string | number | Date;
  reactions?: string[];
  replyTo?: {
    senderName: string;
    snippet: string;
    mediaUrl?: string;
    mediaType?: string;
    messageId?: string;
  };
  replyToId?: string;
  replyCount?: number;
  trackReplyStatus?: boolean;
  onReplyCountClick?: (msgId: string) => void;
  mediaUrl?: string;
  mediaType?: string;
  mediaName?: string;
  mediaSize?: number;
  photos?: string[];
  metadata?: any;
  attachments?: {
    type: 'image' | 'video' | 'audio' | 'file';
    url: string;
    name?: string;
    size?: number;
    duration?: number;
  }[];
  onReply?: (msg: WhatsAppMessageProps) => void;
  onReact?: (msgId: string, emoji: string) => void;
  onImageClick?: (url: string, caption?: string, images?: Array<{ url: string; caption?: string }>) => void;
  isGroup?: boolean;
  isRecomposing?: boolean;
  isInternal?: boolean;
  onRecompose?: (msg: WhatsAppMessageProps) => void;
  onRecomposeSend?: (msg: WhatsAppMessageProps, updatedContent: string | TableData, photos?: string[]) => void;
  onRecomposeCancel?: () => void;
  canDelete?: boolean;
  onDelete?: (msgId: string) => void;
  isDiscarded?: boolean;
  discardedBy?: string;
  discardedAt?: string;
  canDiscard?: boolean;
  onToggleDiscard?: (msgId: string, isDiscarded: boolean) => void;
  onReplyQuoteClick?: (targetMsgId: string) => void;
}

