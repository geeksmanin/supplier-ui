import { resolveMediaUrl } from '@geeksman/core-ui';
import { writeCleanClipboardText } from './WhatsAppFormattingToolbar.utils';

export interface ShareableMediaItem {
  url: string;
  name?: string;
  mimeType?: string;
}

export interface ShareContentInput {
  text?: string;
  mediaItems?: ShareableMediaItem[];
}

export type ShareContentResult = 'shared' | 'copied_fallback' | 'cancelled' | 'empty';

/**
 * Strips HTML tags and normalizes line breaks for plain-text sharing/copying.
 */
export function normalizeShareText(raw?: string): string {
  if (!raw) return '';
  return raw
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/\r\n?/g, '\n')
    .replace(/<[^>]*>/g, '')
    .trim();
}

/**
 * Fetches a media URL into a browser File object for Web Share API.
 * Returns null if fetching fails (e.g. CORS or network error).
 */
async function fetchMediaAsFile(item: ShareableMediaItem, index: number): Promise<File | null> {
  try {
    const resolved = resolveMediaUrl(item.url);
    const response = await fetch(resolved);
    if (!response.ok) return null;
    const blob = await response.blob();
    const fallbackExt = blob.type.split('/')[1]?.split(';')[0] || 'bin';
    const rawName = item.name || item.url.split('/').pop()?.split('?')[0] || `attachment-${index + 1}.${fallbackExt}`;
    const mimeType = blob.type || item.mimeType || 'application/octet-stream';
    return new File([blob], rawName, { type: mimeType });
  } catch {
    return null;
  }
}

/**
 * Generic share helper supporting text, multiple images, and arbitrary files (PDFs, docs, audio).
 * Uses Web Share API (`navigator.share`) when available, and gracefully falls back to copying
 * text + attachment links to the clipboard on unsupported desktop browsers.
 */
export async function shareMessageContent(input: ShareContentInput): Promise<ShareContentResult> {
  const cleanText = normalizeShareText(input.text);
  const items = (input.mediaItems || []).filter((m) => Boolean(m.url));

  const mediaLinks = items.map((m) => resolveMediaUrl(m.url));
  const combinedFallbackText = [cleanText, ...mediaLinks].filter(Boolean).join('\n\n');

  if (!combinedFallbackText && items.length === 0) {
    return 'empty';
  }

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      if (items.length > 0) {
        const fetchedFiles = (await Promise.all(items.map(fetchMediaAsFile))).filter(
          (f): f is File => f !== null
        );

        if (
          fetchedFiles.length > 0 &&
          typeof navigator.canShare === 'function' &&
          navigator.canShare({ files: fetchedFiles })
        ) {
          await navigator.share({
            text: cleanText || undefined,
            files: fetchedFiles,
          });
          return 'shared';
        }
      }

      await navigator.share({
        text: combinedFallbackText,
      });
      return 'shared';
    } catch (err: any) {
      if (err?.name === 'AbortError') {
        return 'cancelled';
      }
      // Fall through to clipboard fallback if Web Share fails (e.g. desktop NotAllowedError)
    }
  }

  await writeCleanClipboardText(combinedFallbackText);
  return 'copied_fallback';
}
