import { parseDate, isSameDay, formatDateDivider } from '@geeksman/core-ui';
import { WhatsAppMessageProps } from '../components/whatsapp/WhatsAppMessageBubble.types';

export { parseDate, isSameDay, formatDateDivider };

/**
 * Extracts a valid Date from a WhatsAppMessageProps object by inspecting:
 * 1. _createdAt (epoch ms)
 * 2. createdAt / created_at / CreatedAt
 * 3. timestamp (ISO or full date string)
 */
export function getMessageDate(msg: WhatsAppMessageProps): Date | null {
  if (!msg) return null;
  if (msg._createdAt && typeof msg._createdAt === 'number' && msg._createdAt > 0) {
    const d = new Date(msg._createdAt);
    if (!isNaN(d.getTime())) return d;
  }
  const anyMsg = msg as any;
  const rawCandidate = anyMsg.createdAt || anyMsg.created_at || anyMsg.CreatedAt;
  if (rawCandidate) {
    const d = parseDate(rawCandidate);
    if (d) return d;
  }
  if (msg.timestamp) {
    const d = parseDate(msg.timestamp);
    if (d) return d;
  }
  return null;
}
