import { resolveMediaUrl } from '@geeksman/core-ui';
import { writeCleanClipboardText } from './WhatsAppFormattingToolbar.utils';
import { normalizePhoneForWhatsApp } from '../../utils/phoneUtils';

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

export type WhatsAppTarget = 'desktop' | 'web' | 'auto';

export interface ShareToWhatsAppInput {
  text?: string;
  mediaItems?: ShareableMediaItem[];
  phone?: string;
  /** Pre-validated WhatsApp digits (from extractPhoneNumbers().normalized) to avoid re-applying local heuristics */
  normalizedPhone?: string;
  target?: WhatsAppTarget;
  maxEncodedTextLength?: number;
  imageFetchTimeoutMs?: number;
}

export interface ShareToWhatsAppResult {
  status: 'opened' | 'popup_blocked' | 'empty';
  waUrl: string;
  phone?: string;
  imageCopiedToClipboard: boolean;
  imageCopyFailed: boolean;
  textTrimmed: boolean;
  hasMultipleImages: boolean;
  popupBlocked: boolean;
}

const DEFAULT_MAX_WA_ENCODED_TEXT = 1800;
const DEFAULT_IMAGE_FETCH_TIMEOUT_MS = 1500;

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
 * Identifies image attachments suitable for single-image WhatsApp Desktop clipboard paste.
 */
export function isShareableImageItem(item: ShareableMediaItem): boolean {
  if (!item?.url) return false;
  if (item.mimeType?.startsWith('image/')) return true;
  if (item.url.startsWith('data:image/')) return true;
  if (/\.(webm|ogg|mp3|wav|m4a|aac|opus|pdf|docx?|xlsx?|csv|txt|zip|tar|gz)(\?.*)?$/i.test(item.url)) {
    return false;
  }
  return (
    /\.(jpg|jpeg|png|webp|gif|bmp)(\?.*)?$/i.test(item.url) ||
    item.url.includes('/media/file/') ||
    item.url.includes('/api/v1/media/') ||
    item.url.startsWith('blob:')
  );
}

/**
 * Trims plain text so its percent-encoded payload fits safely inside wa.me URL limits.
 */
export function buildUrlSafeWhatsAppText(
  rawText: string,
  maxEncodedLen = DEFAULT_MAX_WA_ENCODED_TEXT
): { text: string; trimmed: boolean } {
  const clean = normalizeShareText(rawText);
  if (!clean) return { text: '', trimmed: false };
  if (encodeURIComponent(clean).length <= maxEncodedLen) {
    return { text: clean, trimmed: false };
  }

  let lo = 0;
  let hi = clean.length;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    const candidate = `${clean.slice(0, mid).trimEnd()}…`;
    if (encodeURIComponent(candidate).length <= maxEncodedLen) {
      lo = mid;
    } else {
      hi = mid - 1;
    }
  }

  let slice = clean.slice(0, lo).trimEnd();
  const lastSpace = Math.max(slice.lastIndexOf(' '), slice.lastIndexOf('\n'));
  if (lastSpace > lo * 0.75) {
    slice = slice.slice(0, lastSpace).trimEnd();
  }
  const finalText = slice ? `${slice}…` : '…';
  return { text: finalText, trimmed: true };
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
 * Converts an image blob into PNG via offscreen canvas for cross-browser ClipboardItem support.
 */
async function convertBlobToPng(blob: Blob): Promise<Blob> {
  if (blob.type === 'image/png') {
    return blob;
  }
  if (typeof document === 'undefined' || typeof createImageBitmap !== 'function') {
    throw new Error('Canvas image conversion unavailable');
  }
  const bitmap = await createImageBitmap(blob);
  try {
    const canvas = document.createElement('canvas');
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('2D canvas context unavailable');
    }
    ctx.drawImage(bitmap, 0, 0);
    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((out) => {
        if (out) resolve(out);
        else reject(new Error('PNG export failed'));
      }, 'image/png');
    });
  } finally {
    bitmap.close?.();
  }
}

async function preparePrimaryImagePngBlob(item: ShareableMediaItem, timeoutMs = DEFAULT_IMAGE_FETCH_TIMEOUT_MS): Promise<Blob> {
  const resolved = resolveMediaUrl(item.url);
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    const response = await fetch(resolved, controller ? { signal: controller.signal } : undefined);
    if (!response.ok) {
      throw new Error(`Image fetch failed (${response.status})`);
    }
    const blob = await response.blob();
    return await convertBlobToPng(blob);
  } finally {
    if (timer) clearTimeout(timer);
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

/**
 * Shares a chat message directly to WhatsApp (`wa.me/<phone>` or contact picker).
 * Preserves synchronous user-gesture activation on ClipboardItem image writes,
 * never overwrites a copied image in clipboard with text, trims oversized URL payloads
 * cleanly, and still opens WhatsApp if image fetch/CORS fails.
 */
export async function shareToWhatsApp(input: ShareToWhatsAppInput): Promise<ShareToWhatsAppResult> {
  const imageItems = (input.mediaItems || []).filter(isShareableImageItem);
  const hasMultipleImages = imageItems.length > 1;
  const primaryImage = imageItems[0];

  const explicitNormalized =
    input.normalizedPhone && /^[1-9]\d{6,14}$/.test(input.normalizedPhone.trim())
      ? input.normalizedPhone.trim()
      : null;
  const normalizedPhone =
    explicitNormalized ||
    (input.phone
      ? normalizePhoneForWhatsApp(input.phone) ||
        (/^[1-9]\d{10,14}$/.test(input.phone.trim()) ? input.phone.trim() : null)
      : null);
  const rawCleanText = normalizeShareText(input.text);

  if (!rawCleanText && !primaryImage && !normalizedPhone) {
    return {
      status: 'empty',
      waUrl: '',
      imageCopiedToClipboard: false,
      imageCopyFailed: false,
      textTrimmed: false,
      hasMultipleImages: false,
      popupBlocked: false,
    };
  }

  const { text: urlSafeText, trimmed } = buildUrlSafeWhatsAppText(
    rawCleanText,
    input.maxEncodedTextLength ?? DEFAULT_MAX_WA_ENCODED_TEXT
  );
  const target = input.target ?? 'auto';
  const queryParts: string[] = [];
  if (target === 'desktop' || target === 'web') {
    if (normalizedPhone) queryParts.push(`phone=${encodeURIComponent(normalizedPhone)}`);
    if (urlSafeText) queryParts.push(`text=${encodeURIComponent(urlSafeText)}`);
  }
  const waUrl =
    target === 'desktop'
      ? `whatsapp://send${queryParts.length ? `?${queryParts.join('&')}` : ''}`
      : target === 'web'
        ? `https://web.whatsapp.com/send${queryParts.length ? `?${queryParts.join('&')}` : ''}`
        : urlSafeText
          ? `${normalizedPhone ? `https://wa.me/${normalizedPhone}` : 'https://wa.me/'}?text=${encodeURIComponent(urlSafeText)}`
          : normalizedPhone
            ? `https://wa.me/${normalizedPhone}`
            : 'https://wa.me/';

  let imageCopiedToClipboard = false;
  let imageCopyFailed = false;

  // Initiate ClipboardItem write synchronously inside user gesture for Safari & Chrome focus preservation
  if (
    primaryImage &&
    typeof navigator !== 'undefined' &&
    navigator.clipboard &&
    typeof navigator.clipboard.write === 'function' &&
    typeof ClipboardItem !== 'undefined'
  ) {
    let clipboardPromise: Promise<void>;
    const pngPromise = preparePrimaryImagePngBlob(
      primaryImage,
      input.imageFetchTimeoutMs ?? DEFAULT_IMAGE_FETCH_TIMEOUT_MS
    );
    try {
      const clipItem = new ClipboardItem({ 'image/png': pngPromise });
      clipboardPromise = navigator.clipboard.write([clipItem]);
    } catch (syncErr) {
      clipboardPromise = Promise.reject(syncErr);
    }

    const [clipResult, blobResult] = await Promise.allSettled([clipboardPromise, pngPromise]);
    if (clipResult.status === 'fulfilled' && blobResult.status === 'fulfilled') {
      imageCopiedToClipboard = true;
    } else {
      imageCopyFailed = true;
    }
  } else if (primaryImage) {
    imageCopyFailed = true;
  }

  // Note: NEVER call clipboard.writeText here when imageCopiedToClipboard === true;
  // send only URL-safe text to wa.me and let callers display a warning when trimmed.
  const openedWindow =
    typeof window !== 'undefined' && typeof window.open === 'function'
      ? target === 'desktop'
        ? window.open(waUrl, '_self')
        : window.open(waUrl, '_blank', 'noopener,noreferrer')
      : null;

  const popupBlocked = target !== 'desktop' && !openedWindow;

  return {
    status: popupBlocked ? 'popup_blocked' : 'opened',
    waUrl,
    phone: normalizedPhone || undefined,
    imageCopiedToClipboard,
    imageCopyFailed,
    textTrimmed: trimmed,
    hasMultipleImages,
    popupBlocked,
  };
}
