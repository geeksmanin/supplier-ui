import { formatTime, parseDate } from '@geeksman/core-ui';
import { getMessageDate } from '../../utils/dateUtils';
import { WhatsAppMessageProps } from './WhatsAppMessageBubble.types';

export interface BubbleVisualTheme {
  backgroundColor: string;
  border: string | undefined;
  tailFill: string;
  replyState: 'replied' | 'pending' | 'neutral';
}

export interface ReplyStatsResult {
  replyIdsByParent: Map<string, string[]>;
  getEffectiveReplyCount: (msg: WhatsAppMessageProps) => number;
}

/**
 * Resolves a message timestamp into canonical 12-hour AM/PM clock time (e.g. "2:05 PM"),
 * falling back to raw createdAt/created_at/_createdAt fields when timestamp is missing or unformatted.
 */
export function resolveMessageTimeLabel(msg: WhatsAppMessageProps): string {
  const parsedDate = getMessageDate(msg);
  if (parsedDate) {
    const formatted = formatTime(parsedDate);
    if (formatted) return formatted;
  }
  if (msg.timestamp) {
    const parsedTs = parseDate(msg.timestamp);
    if (parsedTs) {
      const formatted = formatTime(parsedTs);
      if (formatted) return formatted;
    }
    return msg.timestamp;
  }
  return '';
}

/**
 * Computes bubble background, border, and corner tail color with precedence:
 * Discarded -> Internal Note -> Reply Tracking (Replied=Green / Pending=Red) -> Standard Self/Incoming.
 */
export function getBubbleVisualTheme(params: {
  isDiscarded: boolean;
  isInternal: boolean;
  isSelf: boolean;
  trackReplyStatus: boolean;
  replyCount: number;
  hasReplyTo: boolean;
}): BubbleVisualTheme {
  const { isDiscarded, isInternal, isSelf, trackReplyStatus, replyCount, hasReplyTo } = params;

  if (isDiscarded) {
    return {
      backgroundColor: '#F1F5F9',
      border: '1px dashed #CBD5E1',
      tailFill: '#F1F5F9',
      replyState: 'neutral',
    };
  }
  if (isInternal) {
    return {
      backgroundColor: '#FEF3C7',
      border: '1px solid var(--color-warning-subtle, #FDE68A)',
      tailFill: '#FEF3C7',
      replyState: 'neutral',
    };
  }
  if (trackReplyStatus) {
    if (replyCount > 0) {
      return {
        backgroundColor: '#DCFCE7',
        border: '1px solid #86EFAC',
        tailFill: '#DCFCE7',
        replyState: 'replied',
      };
    }
    if (!hasReplyTo) {
      return {
        backgroundColor: '#FEF2F2',
        border: '1px solid #FCA5A5',
        tailFill: '#FEF2F2',
        replyState: 'pending',
      };
    }
  }
  return {
    backgroundColor: isSelf ? '#D9FDD3' : '#FFFFFF',
    border: undefined,
    tailFill: isSelf ? '#D9FDD3' : '#FFFFFF',
    replyState: 'neutral',
  };
}

/**
 * Aggregates live reply IDs per parent message from the visible chat stream,
 * ignoring discarded replies and combining with backend-provided replyCount.
 */
export function buildReplyStats(messages: WhatsAppMessageProps[]): ReplyStatsResult {
  const replyIdsByParent = new Map<string, string[]>();

  for (const m of messages) {
    const anyMsg = m as any;
    const isMsgDiscarded = Boolean(m.isDiscarded || anyMsg.is_discarded || anyMsg.metadata?.is_discarded);
    if (isMsgDiscarded) continue;

    const parentId = m.replyTo?.messageId || m.replyToId || anyMsg.reply_to_id || anyMsg.replyToId;
    if (!parentId || !m.id) continue;

    const key = String(parentId);
    const list = replyIdsByParent.get(key);
    if (list) {
      list.push(String(m.id));
    } else {
      replyIdsByParent.set(key, [String(m.id)]);
    }
  }

  const getEffectiveReplyCount = (msg: WhatsAppMessageProps): number => {
    const localCount = msg.id ? (replyIdsByParent.get(String(msg.id))?.length ?? 0) : 0;
    const backendCount = Number(msg.replyCount ?? (msg as any).reply_count ?? 0);
    return Math.max(localCount, isNaN(backendCount) ? 0 : backendCount);
  };

  return { replyIdsByParent, getEffectiveReplyCount };
}

/**
 * Scrolls a target message into view and triggers the WhatsApp green flash highlight animation.
 */
export function scrollToAndFlashMessage(targetMsgId: string): boolean {
  if (!targetMsgId || typeof document === 'undefined') return false;
  const el =
    document.getElementById(`wa-msg-${targetMsgId}`) ||
    document.querySelector(`[data-msg-id="${targetMsgId}"]`) ||
    document.getElementById(`msg-${targetMsgId}`);
  if (!el) return false;

  el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  const bubble = el.classList.contains('wa-message-bubble')
    ? el
    : el.querySelector('.wa-message-bubble');
  if (bubble) {
    bubble.classList.remove('wa-flash-highlight');
    void (bubble as HTMLElement).offsetWidth;
    bubble.classList.add('wa-flash-highlight');
  }
  return true;
}
