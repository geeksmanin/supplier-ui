export interface ParsedPhoneNumber {
  /** Original substring matched in message text */
  display: string;
  /** Digits-only normalized phone for https://wa.me/<normalized> */
  normalized: string;
}

const DATE_OR_ENTITY_SKIP_RE =
  /&(?:#\d+|#x[0-9a-fA-F]+|[a-zA-Z]+);|\b\d{1,4}[-/]\d{1,2}[-/]\d{2,4}\b/;

// Reject slash, underscore, alphanumeric, or alphanumeric-dash prefixes (e.g. App/2251, LOT-9876543210, ID9876543210)
// Reject trailing slash, alphanumeric/underscore suffixes (e.g. 500ml), and decimal suffixes (9876543210.50).
const COMBINED_TOKEN_RE =
  /(&(?:#\d+|#x[0-9a-fA-F]+|[a-zA-Z]+);|\b\d{1,4}[-/]\d{1,2}[-/]\d{2,4}\b)|(?<![A-Za-z0-9_/]|(?<=[A-Za-z0-9_])-)(\+?\d(?:[ \t-]?\d){6,14})(?![A-Za-z0-9_/]|\.\d)/g;

/**
 * Validates a raw candidate string and normalizes it to WhatsApp (`wa.me`) digits format.
 * Allowed patterns ONLY:
 * 1. Standalone 10-digit Indian mobile: [6-9]\d{9} -> 91[6-9]\d{9}
 * 2. Leading 0 Indian mobile: 0[6-9]\d{9} -> 91[6-9]\d{9}
 * 3. +91 / 91 prefixed Indian mobile: (+91|91)[6-9]\d{9} -> 91[6-9]\d{9}
 * 4. Explicit international number with '+': +[1-9]\d{6,14} (non-91) -> <digits>
 */
export function normalizePhoneForWhatsApp(raw: string): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/[A-Za-z_/]/.test(trimmed)) return null;
  if (DATE_OR_ENTITY_SKIP_RE.test(trimmed)) return null;

  const compact = trimmed.replace(/[\s-]+/g, '');
  if (!compact) return null;

  // 1. Standalone 10-digit Indian mobile
  if (/^[6-9]\d{9}$/.test(compact)) {
    return `91${compact}`;
  }

  // 2. Leading 0 Indian mobile
  if (/^0[6-9]\d{9}$/.test(compact)) {
    return `91${compact.slice(1)}`;
  }

  // 3. Prefixed +91 or 91 Indian mobile (including optional redundant leading 0, e.g. +91 09876543210)
  if (/^\+?910?[6-9]\d{9}$/.test(compact)) {
    return `91${compact.replace(/^\+?910?/, '')}`;
  }

  // 4. Explicit international number prefixed with '+' (excluding malformed +91)
  if (/^\+(?!91)[1-9]\d{6,14}$/.test(compact)) {
    return compact.slice(1);
  }

  return null;
}

/**
 * Strips HTML tags into plain text before scanning so attributes/URLs never leak false positives.
 */
function stripHtmlTagsForPhoneScan(raw: string): string {
  return raw
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<a\b[^>]*>[\s\S]*?<\/a>/gi, ' ')
    .replace(/<pre\b[^>]*>[\s\S]*?<\/pre>/gi, ' ')
    .replace(/<code\b[^>]*>[\s\S]*?<\/code>/gi, ' ')
    .replace(/<[^>]*>/g, ' ');
}

/**
 * Extracts deduplicated valid mobile numbers from raw message text or HTML content.
 */
export function extractPhoneNumbers(rawText: string | null | undefined): ParsedPhoneNumber[] {
  if (!rawText || typeof rawText !== 'string') return [];

  const plain = stripHtmlTagsForPhoneScan(rawText);
  const results: ParsedPhoneNumber[] = [];
  const seenNormalized = new Set<string>();

  COMBINED_TOKEN_RE.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = COMBINED_TOKEN_RE.exec(plain)) !== null) {
    if (match[1]) continue; // Date or HTML entity token skipped cleanly
    const rawCandidate = match[2];
    if (!rawCandidate) continue;
    const normalized = normalizePhoneForWhatsApp(rawCandidate);
    if (!normalized || seenNormalized.has(normalized)) continue;
    seenNormalized.add(normalized);
    results.push({
      display: rawCandidate.trim(),
      normalized,
    });
  }

  return results;
}

/**
 * Replaces valid phone tokens inside already HTML-escaped plain-text segments
 * with clickable WhatsApp highlight spans using design tokens.
 */
export function highlightPhoneNumbersInEscapedText(escapedPlainSegment: string): string {
  if (!escapedPlainSegment) return '';
  COMBINED_TOKEN_RE.lastIndex = 0;
  return escapedPlainSegment.replace(COMBINED_TOKEN_RE, (full, skippedToken, candidate) => {
    if (skippedToken || !candidate) return full;
    const normalized = normalizePhoneForWhatsApp(candidate);
    if (!normalized) return full;
    const safeDisplay = candidate.trim();
    return `<span role="button" tabindex="0" data-wa-phone="${normalized}" data-wa-phone-display="${safeDisplay}" title="Share on WhatsApp or Copy ${safeDisplay}" style="color: var(--color-primary-dark, #008069); font-weight: 600; text-decoration: underline; cursor: pointer;">${candidate}</span>`;
  });
}
