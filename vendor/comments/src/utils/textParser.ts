
import { highlightPhoneNumbersInEscapedText } from './phoneUtils';

/**
 * Standard deterministic palette matching WhatsApp's group participant color scheme.
 * WhatsApp assigns each participant a distinctive color in group chats to easily distinguish senders.
 */
export const WHATSAPP_PARTICIPANT_COLORS = [
  '#008069', // WhatsApp Teal
  '#E542A3', // Vibrant Magenta / Rose
  '#1F7AEC', // Royal Blue
  '#D75620', // Warm Orange
  '#805AD5', // Deep Purple
  '#0284C7', // Sky Blue
  '#059669', // Emerald
  '#D97706', // Amber / Gold
  '#DC2626', // Crimson Red
  '#4F46E5', // Indigo
  '#0D9488', // Deep Teal
  '#C026D3', // Fuchsia
];

/**
 * Returns a stable, deterministic color for a participant based on their ID or name.
 */
export function getParticipantColor(senderId?: string, senderName?: string): string {
  const seed = (senderId && senderId.trim()) || (senderName && senderName.trim()) || '';
  if (!seed) return WHATSAPP_PARTICIPANT_COLORS[0];

  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash << 5) - hash + seed.charCodeAt(i);
    hash |= 0; // Convert to 32bit integer
  }
  const index = Math.abs(hash) % WHATSAPP_PARTICIPANT_COLORS.length;
  return WHATSAPP_PARTICIPANT_COLORS[index];
}

// Emoji mapping dictionary
export const EMOJI_MAP: Record<string, string> = {
  ':smile:': '😊',
  ':heart:': '❤️',
  ':thumbsup:': '👍',
  ':fire:': '🔥',
  ':party:': '🎉',
  ':warning:': '⚠️',
  ':check:': '✅',
  ':laughing:': '😆',
  ':wink:': '😉',
  ':cry:': '😢',
  ':rocket:': '🚀',
  ':star:': '⭐',
  ':yes:': '✅',
  ':no:': '❌'
};

/**
 * Escapes unsafe HTML characters to prevent XSS.
 */
function escapeHTML(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Highlights partial or standalone numeric tokens (4+ digits, e.g. partial phone numbers,
 * order IDs, invoice refs) in already-escaped plain-text segments so users can copy them
 * with a single tap/click without affecting URLs, hex colors, or full [data-wa-phone] links.
 */
export function highlightCopyableNumbers(html: string): string {
  if (!html || typeof html !== 'string') return html;

  const protectedRe =
    /(<a\b[^>]*>[\s\S]*?<\/a>|<span\b[^>]*data-wa-phone[^>]*>[\s\S]*?<\/span>|<pre\b[^>]*>[\s\S]*?<\/pre>|<code\b[^>]*>[\s\S]*?<\/code>|<[^>]+>|&(?:#\d+|#x[0-9a-fA-F]+|[a-zA-Z]+);|___TABLE_BLOCK_\d+___)/gi;
  const numberTokenRe = /(?<![A-Za-z0-9_])(\+?\d(?:[\d -]*\d)?)(?![A-Za-z0-9_])/g;

  return html
    .split(protectedRe)
    .map((segment, index) => {
      if (index % 2 === 1 || !segment) return segment;
      return segment.replace(numberTokenRe, (match) => {
        const digitsOnly = match.replace(/\D/g, '');
        if (digitsOnly.length < 4) return match;
        const safeValue = escapeHTML(match.trim());
        return `<span class="wa-copyable-number" data-copy-value="${safeValue}" role="button" tabindex="0" title="Tap to copy ${safeValue}" style="background-color: rgba(0, 168, 132, 0.12); color: #006b54; border-bottom: 1px dashed rgba(0, 168, 132, 0.55); border-radius: 3px; padding: 0 2px; cursor: pointer; user-select: text; -webkit-user-select: text;">${match}</span>`;
      });
    })
    .join('');
}

/**
 * Parses raw text content and returns formatted HTML.
 */
export function parseFormattedText(text: string | null | undefined): string {
  if (!text || typeof text !== 'string') return '';

  // Normalize CRLF/CR line endings so \r never stays behind <br/> inside white-space: pre-wrap
  const normalized = text.replace(/\r\n?/g, '\n');

  // Extract HTML table blocks to prevent them from being mangled by escapeHTML
  const tableBlocks: string[] = [];
  let sanitized = normalized.replace(/<table[\s\S]*?<\/table>/gi, (match) => {
    tableBlocks.push(match);
    return `___TABLE_BLOCK_${tableBlocks.length - 1}___`;
  });

  // 1. Escape original text to prevent XSS injection
  let parsed = escapeHTML(sanitized);

  // 2. Replace emoji shortcodes
  Object.entries(EMOJI_MAP).forEach(([shortcode, unicode]) => {
    // Escape regex characters of shortcode (especially colons)
    const escapedShortcode = shortcode.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    const regex = new RegExp(escapedShortcode, 'gi');
    parsed = parsed.replace(regex, unicode);
  });

  // 3. Parse Markdown Multi-line Code blocks: ```[lang] ... ```
  parsed = parsed.replace(/```(?:[a-zA-Z0-9_\-+]+)?\n([\s\S]*?)\n?```/g, '<pre style="background: #f1f5f9; padding: 0.5rem; borderRadius: 6px; border: 1px solid #e2e8f0; font-family: monospace; overflow-x: auto; margin: 0.5rem 0; font-size: 0.8rem; color: #0f172a;"><code>$1</code></pre>');

  // 4. Parse inline Code blocks: `code`
  parsed = parsed.replace(/`([^`\n]+?)`/g, '<code style="background: rgba(148, 163, 184, 0.2); padding: 2px 5px; borderRadius: 4px; font-family: monospace; font-size: 0.8rem; color: #0f172a;">$1</code>');

  // 5. Parse custom colors tags: {color:name/hex}text{color} or [color=name/hex]text[/color]
  parsed = parsed.replace(/\{color:([a-zA-Z]+|#[0-9a-fA-F]{3,6})\}(.*?)\{color\}/g, '<span style="color: $1;">$2</span>');
  parsed = parsed.replace(/\[color=([a-zA-Z]+|#[0-9a-fA-F]{3,6})\](.*?)\[\/color\]/g, '<span style="color: $1;">$2</span>');

  // 6. Parse Bold: **text** or *text*
  parsed = parsed.replace(/\*\*([^*]+?)\*\*/g, '<strong>$1</strong>');
  parsed = parsed.replace(/\*([^*]+?)\*/g, '<strong>$1</strong>');

  // 7. Parse Italic: _text_
  parsed = parsed.replace(/_([^_]+?)_/g, '<em>$1</em>');

  // 8. Parse Strikethrough: ~text~
  parsed = parsed.replace(/~([^~]+?)~/g, '<del>$1</del>');

  // 8b. Parse Underline: <u>text</u> or <ins>text</ins>
  parsed = parsed.replace(/(?:&lt;u&gt;|<ins>)([\s\S]*?)(?:&lt;\/u&gt;|<\/ins>)/gi, '<u style="text-decoration: underline;">$1</u>');

  // 9. Parse Blockquotes: > quote
  parsed = parsed.replace(/(?:^|\n)&gt;\s?(.*?)(?=\n|$)/g, '<blockquote style="border-left: 3px solid #00a884; padding-left: 8px; margin: 4px 0; color: inherit; opacity: 0.9; font-style: italic;">$1</blockquote>');

  // 10. Parse Numbered Lists: 1. text
  parsed = parsed.replace(/(?:^|\n)(\d+)\.\s+(.*?)(?=\n|$)/g, '<div style="display: flex; gap: 6px; margin: 2px 0;"><span style="color: inherit; opacity: 0.75; font-weight: 600;">$1.</span><span>$2</span></div>');

  // 11. Parse Bullet Lists: - text or • text
  parsed = parsed.replace(/(?:^|\n)[-•*]\s+(.*?)(?=\n|$)/g, '<div style="display: flex; gap: 6px; margin: 2px 0;"><span style="color: inherit; opacity: 0.75; font-weight: bold;">•</span><span>$1</span></div>');

  // 12. Auto-link URLs
  const urlRegex = /(\b(https?|ftp|file):\/\/[-A-Z0-9+&@#\/%?=~_|!:,.;]*[-A-Z0-9+&@#\/%=~_|])/ig;
  parsed = parsed.replace(urlRegex, '<a href="$1" target="_blank" rel="noopener noreferrer" style="color: inherit; text-decoration: underline;">$1</a>');

  // 12b. Highlight valid mobile/phone numbers outside links, code blocks, and HTML tags
  const protectedTagSplitRe = /(<a\b[^>]*>[\s\S]*?<\/a>|<pre\b[^>]*>[\s\S]*?<\/pre>|<code\b[^>]*>[\s\S]*?<\/code>|<[^>]+>)/gi;
  parsed = parsed
    .split(protectedTagSplitRe)
    .map((segment, index) => (index % 2 === 1 ? segment : highlightPhoneNumbersInEscapedText(segment)))
    .join('');

  // 12c. Highlight partial/standalone numbers (4+ digits) outside tags, links, code, and [data-wa-phone]
  parsed = highlightCopyableNumbers(parsed);

  // Block elements (blockquote / list rows) already break lines; strip trailing \n before converting to <br/>
  parsed = parsed.replace(/(<\/blockquote>|<\/div>)\n/g, '$1');

  // 13. Convert remaining newlines to <br/>
  parsed = parsed.replace(/\n/g, '<br/>');

  // 14. Restore preserved HTML table blocks
  tableBlocks.forEach((tbl, idx) => {
    parsed = parsed.replace(`___TABLE_BLOCK_${idx}___`, tbl);
  });

  return parsed;
}

/**
 * Safely parses Date strings (supporting nanosecond precision, which fails in Safari/some browsers).
 */
export function parseMessageDate(dateStr: string | null | undefined): Date {
  if (!dateStr) return new Date();
  
  // Truncate nanosecond precision (e.g. .989506565Z) to millisecond precision (.989Z) for cross-browser parsing compatibility.
  const match = String(dateStr).match(/^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2})\.(\d+)(Z|[+-]\d{2}:?\d{2})?$/);
  if (match) {
    const mainPart = match[1];
    const msPart = match[2].substring(0, 3);
    const tzPart = match[3] || '';
    return new Date(`${mainPart}.${msPart}${tzPart}`);
  }
  
  const parsed = new Date(dateStr);
  return isNaN(parsed.getTime()) ? new Date() : parsed;
}

/**
 * Strips markdown symbols, blockquotes, and list markers to render clean plain-text previews
 * for sidebar snippets, notifications, and compact card headers.
 */
export function cleanSnippetText(text: string | null | undefined): string {
  if (!text || typeof text !== 'string') return '';
  return text
    .replace(/\*\*([^*\n]+?)\*\*/g, '$1')
    .replace(/\*([^*\n]+?)\*/g, '$1')
    .replace(/_([^_\n]+?)_/g, '$1')
    .replace(/~([^~\n]+?)~/g, '$1')
    .replace(/(?:<u>|<ins>)([\s\S]*?)(?:<\/u>|<\/ins>)/gi, '$1')
    .replace(/`([^`\n]+?)`/g, '$1')
    .replace(/(?:^|\n)&gt;\s?/g, '')
    .replace(/(?:^|\n)[-•*]\s+/g, '')
    .replace(/(?:^|\n)\d+\.\s+/g, '')
    .trim();
}
