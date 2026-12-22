import type { Dispatch, KeyboardEvent, MouseEvent, MutableRefObject, SetStateAction } from 'react';
import { TableData } from '../../types/table';
import { ParsedPhoneNumber } from '../../utils/phoneUtils';
import { ActivePhoneAction } from './MessagePhoneActionMenu.types';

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
  onForward?: (msg: WhatsAppMessageProps) => void;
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

export interface WhatsAppMessageBubbleMediaState {
  showMenu: boolean;
  setShowMenu: Dispatch<SetStateAction<boolean>>;
  showReactions: boolean;
  setShowReactions: Dispatch<SetStateAction<boolean>>;
  longPressTimerRef: MutableRefObject<ReturnType<typeof setTimeout> | null>;
  detectedImageUrl: string | null;
  detectedPhotos: string[];
  imageSrc: string;
  replyImageSrc: string;
  displayContent: string;
  docAttachment: { url?: string; name?: string; size?: string | number } | null;
  voiceAttachment: { url?: string; name?: string; duration?: number } | null;
  hasMedia: boolean;
  hasImage: boolean;
  hasMultipleImages: boolean;
  shareableMediaItems: import('./shareUtils').ShareableMediaItem[];
  detectedPhoneNumbers: ParsedPhoneNumber[];
  activePhoneAction: ActivePhoneAction | null;
  setActivePhoneAction: Dispatch<SetStateAction<ActivePhoneAction | null>>;
  phoneCopied: boolean;
  waShareFeedback: { kind: 'success' | 'warning'; message: string; popupUrl?: string; showShareImages?: boolean } | null;
  dismissWaShareFeedback: () => void;
  copied: boolean;
  sharedStatus: 'idle' | 'shared' | 'copied_fallback';
  handleCopy: (e?: MouseEvent, overrideText?: string) => Promise<void>;
  handleShare: (e?: MouseEvent, overrides?: { text?: string; mediaItems?: import('./shareUtils').ShareableMediaItem[] }) => Promise<void>;
  handleCopyPhone: (displayPhone: string) => Promise<void>;
  handleShareOnWhatsApp: (phone?: string, target?: import('./shareUtils').WhatsAppTarget, overrides?: { text?: string; mediaItems?: import('./shareUtils').ShareableMediaItem[] }) => Promise<void>;
  handlePhoneElementClick: (e: MouseEvent | KeyboardEvent) => void;
  handleDownload: (e?: MouseEvent) => Promise<void>;
}

export interface WhatsAppMessageBubbleViewProps extends WhatsAppMessageProps {
  mediaState: WhatsAppMessageBubbleMediaState;
}
