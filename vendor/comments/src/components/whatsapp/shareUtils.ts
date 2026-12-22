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

export type WhatsAppTarget = 'desktop' | 'web' | 'messenger' | 'business' | 'auto';
export type WhatsAppAppPreference = 'messenger' | 'business';

const WA_PREF_STORAGE_KEY = 'wa_preferred_app';

export function getPreferredWhatsAppApp(): WhatsAppAppPreference | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const val = localStorage.getItem(WA_PREF_STORAGE_KEY);
    return val === 'business' || val === 'messenger' ? val : null;
  } catch {
    return null;
  }
}

export function setPreferredWhatsAppApp(app: WhatsAppAppPreference): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(WA_PREF_STORAGE_KEY, app);
  } catch {
    // Ignore storage quota/privacy mode errors
  }
}

export function detectMobilePlatform(): 'android' | 'ios' | 'other' {
  if (typeof navigator === 'undefined' || !navigator.userAgent) return 'other';
  const ua = navigator.userAgent;
  if (/Android/i.test(ua)) return 'android';
  if (/iPhone|iPad|iPod/i.test(ua)) return 'ios';
  return 'other';
}

export function isNativeCapacitorApp(): boolean {
  if (typeof window === 'undefined') return false;
  const cap = (window as any).Capacitor;
  if (cap && typeof cap.isNativePlatform === 'function') {
    return Boolean(cap.isNativePlatform());
  }
  if (cap && typeof cap.getPlatform === 'function') {
    return cap.getPlatform() !== 'web';
  }
  return (
    window.location?.protocol === 'capacitor:' ||
    window.location?.protocol === 'ionic:'
  );
}

interface NativeShareFilePayload {
  url: string;
  base64?: string;
  fileName: string;
  mimeType: string;
}

interface SamvadSharePluginInterface {
  share(options: {
    text?: string;
    title?: string;
    targetPackage?: string;
    copyTextToClipboard?: boolean;
    files?: NativeShareFilePayload[];
  }): Promise<{
    shared?: boolean;
    fileCount?: number;
    targetPackage?: string;
    textCopiedToClipboard?: boolean;
  }>;
}

function getSamvadSharePlugin(): SamvadSharePluginInterface | null {
  if (typeof window === 'undefined') return null;
  const plugin = (window as any).Capacitor?.Plugins?.SamvadShare;
  return plugin && typeof plugin.share === 'function' ? plugin : null;
}

function getCapacitorAppPlugin(): { openUrl(options: { url: string }): Promise<void> } | null {
  if (typeof window === 'undefined') return null;
  const plugin = (window as any).Capacitor?.Plugins?.App;
  return plugin && typeof plugin.openUrl === 'function' ? plugin : null;
}

export function canShareFilesWithWebShare(): boolean {
  if (isNativeCapacitorApp() && getSamvadSharePlugin()) {
    return true;
  }
  return (
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function' &&
    typeof navigator.canShare === 'function'
  );
}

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
  fallbackUrl?: string;
  phone?: string;
  targetUsed?: WhatsAppTarget;
  imageCopiedToClipboard: boolean;
  imageCopyFailed: boolean;
  canNativeShareFiles: boolean;
  textTrimmed: boolean;
  hasMultipleImages: boolean;
  popupBlocked: boolean;
  nativeShared?: boolean;
  textCopiedToClipboard?: boolean;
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
async function fetchMediaAsFile(item: ShareableMediaItem, index: number, timeoutMs = 4000): Promise<File | null> {
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    const resolved = resolveMediaUrl(item.url);
    const response = await fetch(resolved, controller ? { signal: controller.signal } : undefined);
    if (!response.ok) return null;
    const blob = await response.blob();
    const fallbackExt = blob.type.split('/')[1]?.split(';')[0] || 'bin';
    const rawName = item.name || item.url.split('/').pop()?.split('?')[0] || `attachment-${index + 1}.${fallbackExt}`;
    const mimeType = blob.type || item.mimeType || 'application/octet-stream';
    return new File([blob], rawName, { type: mimeType });
  } catch {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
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

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

async function prepareNativeShareFiles(items: ShareableMediaItem[]): Promise<NativeShareFilePayload[]> {
  return Promise.all(
    items.map(async (item, idx): Promise<NativeShareFilePayload> => {
      const resolvedUrl = resolveMediaUrl(item.url);
      const fallbackName = item.name || item.url.split('/').pop()?.split('?')[0] || `attachment-${idx + 1}`;
      const fallbackMime = item.mimeType || 'application/octet-stream';
      const file = await fetchMediaAsFile(item, idx, 8000);
      if (file) {
        try {
          const buf = await file.arrayBuffer();
          return {
            url: resolvedUrl,
            base64: arrayBufferToBase64(buf),
            fileName: file.name || fallbackName,
            mimeType: file.type || fallbackMime,
          };
        } catch {
          // Fall back to native URL download
        }
      }
      return {
        url: resolvedUrl,
        fileName: fallbackName,
        mimeType: fallbackMime,
      };
    })
  );
}

/**
 * Generic share helper supporting text, multiple images, and arbitrary files (PDFs, docs, audio).
 * Uses native Capacitor SamvadShare on Android app, Web Share API (`navigator.share`) when available,
 * and gracefully falls back to copying text + attachment links to the clipboard on unsupported desktop browsers.
 */
export async function shareMessageContent(input: ShareContentInput): Promise<ShareContentResult> {
  const cleanText = normalizeShareText(input.text);
  const items = (input.mediaItems || []).filter((m) => Boolean(m.url));

  const mediaLinks = items.map((m) => resolveMediaUrl(m.url));
  const combinedFallbackText = [cleanText, ...mediaLinks].filter(Boolean).join('\n\n');

  if (!combinedFallbackText && items.length === 0) {
    return 'empty';
  }

  const samvadShare = isNativeCapacitorApp() ? getSamvadSharePlugin() : null;
  if (samvadShare) {
    try {
      const files = items.length > 0 ? await prepareNativeShareFiles(items) : [];
      await samvadShare.share({
        text: cleanText,
        title: 'Share',
        files,
      });
      return 'shared';
    } catch {
      // Fall through to Web Share API / clipboard fallback if native bridge rejects
    }
  }

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      if (items.length > 0) {
        const fetchedFiles = (await Promise.all(items.map((item, idx) => fetchMediaAsFile(item, idx)))).filter(
          (f): f is File => f !== null
        );

        if (fetchedFiles.length > 0 && typeof navigator.canShare === 'function') {
          const sharePayloadWithText: ShareData = {
            text: cleanText || undefined,
            files: fetchedFiles,
          };
          if (navigator.canShare(sharePayloadWithText)) {
            await navigator.share(sharePayloadWithText);
            return 'shared';
          }
          if (navigator.canShare({ files: fetchedFiles })) {
            await navigator.share({ files: fetchedFiles });
            return 'shared';
          }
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

export function buildWhatsAppUrl(params: {
  target: WhatsAppTarget;
  normalizedPhone: string | null;
  urlSafeText: string;
  platform?: 'android' | 'ios' | 'other';
}): { waUrl: string; fallbackUrl: string; resolvedTarget: WhatsAppTarget; isAppScheme: boolean } {
  const { target, normalizedPhone, urlSafeText } = params;
  const platform = params.platform ?? detectMobilePlatform();

  const waFallbackUrl = urlSafeText
    ? `${normalizedPhone ? `https://wa.me/${normalizedPhone}` : 'https://wa.me/'}?text=${encodeURIComponent(urlSafeText)}`
    : normalizedPhone
      ? `https://wa.me/${normalizedPhone}`
      : 'https://wa.me/';

  const queryParts: string[] = [];
  if (normalizedPhone) queryParts.push(`phone=${encodeURIComponent(normalizedPhone)}`);
  if (urlSafeText) queryParts.push(`text=${encodeURIComponent(urlSafeText)}`);
  const queryString = queryParts.length ? `?${queryParts.join('&')}` : '';

  const effectiveTarget: WhatsAppTarget = target;

  if (effectiveTarget === 'desktop') {
    return { waUrl: `whatsapp://send${queryString}`, fallbackUrl: waFallbackUrl, resolvedTarget: effectiveTarget, isAppScheme: true };
  }
  if (effectiveTarget === 'web') {
    return { waUrl: `https://web.whatsapp.com/send${queryString}`, fallbackUrl: waFallbackUrl, resolvedTarget: effectiveTarget, isAppScheme: false };
  }
  if (effectiveTarget === 'business') {
    if (platform === 'android') {
      const intentUrl = `intent://send${queryString}#Intent;scheme=whatsapp;package=com.whatsapp.w4b;S.browser_fallback_url=${encodeURIComponent(waFallbackUrl)};end`;
      return { waUrl: intentUrl, fallbackUrl: waFallbackUrl, resolvedTarget: effectiveTarget, isAppScheme: true };
    }
    if (platform === 'ios') {
      return { waUrl: `whatsapp-smb://send${queryString}`, fallbackUrl: waFallbackUrl, resolvedTarget: effectiveTarget, isAppScheme: true };
    }
    return { waUrl: waFallbackUrl, fallbackUrl: waFallbackUrl, resolvedTarget: effectiveTarget, isAppScheme: false };
  }
  if (effectiveTarget === 'messenger') {
    if (platform === 'android') {
      const intentUrl = `intent://send${queryString}#Intent;scheme=whatsapp;package=com.whatsapp;S.browser_fallback_url=${encodeURIComponent(waFallbackUrl)};end`;
      return { waUrl: intentUrl, fallbackUrl: waFallbackUrl, resolvedTarget: effectiveTarget, isAppScheme: true };
    }
    if (platform === 'ios' || platform === 'other') {
      return { waUrl: `whatsapp://send${queryString}`, fallbackUrl: waFallbackUrl, resolvedTarget: effectiveTarget, isAppScheme: true };
    }
  }

  return { waUrl: waFallbackUrl, fallbackUrl: waFallbackUrl, resolvedTarget: effectiveTarget, isAppScheme: false };
}

/**
 * Shares a chat message directly to WhatsApp (`wa.me/<phone>`, WhatsApp Business, Messenger, or Desktop/Web).
 * Preserves synchronous user-gesture activation on mobile so popup blockers are not triggered,
 * and on desktop initiates ClipboardItem image writes synchronously inside user gesture.
 */
export async function shareToWhatsApp(input: ShareToWhatsAppInput): Promise<ShareToWhatsAppResult> {
  const allMediaItems = (input.mediaItems || []).filter((m) => Boolean(m.url));
  const imageItems = allMediaItems.filter(isShareableImageItem);
  const hasMultipleImages = imageItems.length > 1;
  const primaryImage = imageItems[0];
  const canNativeShareFiles = canShareFilesWithWebShare();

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

  if (!rawCleanText && allMediaItems.length === 0 && !normalizedPhone) {
    return {
      status: 'empty',
      waUrl: '',
      imageCopiedToClipboard: false,
      imageCopyFailed: false,
      canNativeShareFiles,
      textTrimmed: false,
      hasMultipleImages: false,
      popupBlocked: false,
    };
  }

  const target = input.target ?? 'auto';
  if (target === 'business' || target === 'messenger') {
    setPreferredWhatsAppApp(target);
  }

  const { text: urlSafeText, trimmed } = buildUrlSafeWhatsAppText(
    rawCleanText,
    input.maxEncodedTextLength ?? DEFAULT_MAX_WA_ENCODED_TEXT
  );
  const platform = detectMobilePlatform();
  const { waUrl, fallbackUrl, resolvedTarget, isAppScheme } = buildWhatsAppUrl({
    target,
    normalizedPhone,
    urlSafeText,
    platform,
  });

  const samvadShare = isNativeCapacitorApp() ? getSamvadSharePlugin() : null;
  if (samvadShare && allMediaItems.length > 0) {
    try {
      const targetPackage =
        resolvedTarget === 'business'
          ? 'com.whatsapp.w4b'
          : resolvedTarget === 'messenger'
            ? 'com.whatsapp'
            : '';
      const files = await prepareNativeShareFiles(allMediaItems);
      const shouldCopyCaption =
        Boolean(rawCleanText) && (resolvedTarget === 'business' || allMediaItems.length > 1);
      const nativeRes = await samvadShare.share({
        text: rawCleanText,
        title: 'Share to WhatsApp',
        targetPackage,
        copyTextToClipboard: shouldCopyCaption,
        files,
      });
      return {
        status: 'opened',
        waUrl,
        fallbackUrl,
        phone: normalizedPhone || undefined,
        targetUsed: resolvedTarget,
        imageCopiedToClipboard: false,
        imageCopyFailed: false,
        canNativeShareFiles: true,
        textTrimmed: false,
        hasMultipleImages,
        popupBlocked: false,
        nativeShared: true,
        textCopiedToClipboard: Boolean(nativeRes?.textCopiedToClipboard) || shouldCopyCaption,
      };
    } catch {
      // Fall through to URL sharing if native share intent fails
    }
  }

  let imageCopiedToClipboard = false;
  let imageCopyFailed = false;

  const isMobileTarget = platform !== 'other' || target === 'business' || target === 'messenger';

  // On desktop targets (desktop/web/auto), preserve ClipboardItem PNG auto-copy synchronously.
  // On mobile browsers, skip blocking async clipboard PNG conversion before navigation so the
  // user gesture does not expire and trigger popup-blocked errors; callers offer Web Share Sheet instead.
  if (!isMobileTarget) {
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
  } else if (primaryImage) {
    imageCopyFailed = true;
  }

  // Note: NEVER call clipboard.writeText here when imageCopiedToClipboard === true;
  // send only URL-safe text to WhatsApp and let callers display a friendly fallback when needed.
  let openedWindow: Window | null = null;
  const capApp = isNativeCapacitorApp() ? getCapacitorAppPlugin() : null;
  if (capApp) {
    try {
      await capApp.openUrl({ url: isAppScheme ? waUrl : fallbackUrl });
      openedWindow = typeof window !== 'undefined' ? window : ({} as Window);
    } catch {
      // Fall through to browser navigation fallback
    }
  }
  if (!openedWindow && typeof window !== 'undefined') {
    if (isAppScheme) {
      if (typeof document !== 'undefined' && typeof document.createElement === 'function' && document.body) {
        const anchor = document.createElement('a');
        anchor.href = waUrl;
        anchor.rel = 'noopener noreferrer';
        anchor.style.display = 'none';
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
        openedWindow = window;
      } else if (typeof window.location?.assign === 'function') {
        window.location.assign(waUrl);
        openedWindow = window;
      } else if (typeof window.open === 'function') {
        openedWindow = window.open(waUrl, '_self');
      }
    } else if (typeof window.open === 'function') {
      openedWindow = window.open(waUrl, '_blank', 'noopener,noreferrer');
      if (!openedWindow && platform !== 'other' && typeof window.location?.assign === 'function') {
        window.location.assign(waUrl);
        openedWindow = window;
      }
    }
  }

  const popupBlocked = !isAppScheme && !openedWindow;

  return {
    status: popupBlocked ? 'popup_blocked' : 'opened',
    waUrl,
    fallbackUrl,
    phone: normalizedPhone || undefined,
    targetUsed: resolvedTarget,
    imageCopiedToClipboard,
    imageCopyFailed,
    canNativeShareFiles,
    textTrimmed: trimmed,
    hasMultipleImages,
    popupBlocked,
  };
}
