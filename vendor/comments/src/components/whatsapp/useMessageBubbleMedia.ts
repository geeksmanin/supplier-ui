import React, { useEffect, useMemo, useRef, useState } from 'react';
import { resolveMediaUrl, useCachedMediaUrl, isDocumentFile, isUrlString, extractMediaUrl, downloadFile, useToast, useShortcutAction, useShortcutScope } from '@geeksman/core-ui';
import { WhatsAppMessageProps } from './WhatsAppMessageBubble.types';
import { writeCleanClipboardText } from './WhatsAppFormattingToolbar.utils';
import {
  isShareableImageItem,
  normalizeShareText,
  shareMessageContent,
  shareToWhatsApp,
  ShareableMediaItem,
  WhatsAppTarget,
} from './shareUtils';
import { extractPhoneNumbers } from '../../utils/phoneUtils';
import { ActivePhoneAction } from './MessagePhoneActionMenu.types';

export interface WaShareFeedback {
  kind: 'success' | 'warning';
  message: string;
  popupUrl?: string;
  showShareImages?: boolean;
}

export function useMessageBubbleMedia(props: WhatsAppMessageProps) {
  const {
    content,
    mediaUrl,
    mediaType,
    attachments = [],
    replyTo,
    photos,
    metadata,
    isRecomposing = false,
  } = props;

  const { showToast } = useToast();
  const [showMenu, setShowMenu] = useState(false);
  const [showReactions, setShowReactions] = useState(false);
  const [copied, setCopied] = useState(false);
  const [sharedStatus, setSharedStatus] = useState<'idle' | 'shared' | 'copied_fallback'>('idle');
  const [activePhoneAction, setActivePhoneAction] = useState<ActivePhoneAction | null>(null);
  const [phoneCopied, setPhoneCopied] = useState(false);
  const [waShareFeedback, setWaShareFeedback] = useState<WaShareFeedback | null>(null);
  const longPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (isRecomposing) {
      setShowMenu(false);
      setShowReactions(false);
      setActivePhoneAction(null);
    }
  }, [isRecomposing]);

  useEffect(() => {
    return () => {
      if (longPressTimerRef.current) {
        clearTimeout(longPressTimerRef.current);
        longPressTimerRef.current = null;
      }
    };
  }, []);

  const menuOrPhoneActive = Boolean(activePhoneAction || showMenu);
  useShortcutScope('dropdown:wa-message-menu', menuOrPhoneActive);
  useShortcutAction(
    'dropdown.wa_message_menu.close',
    () => {
      setActivePhoneAction(null);
      setShowMenu(false);
    },
    {
      scope: 'dropdown:wa-message-menu',
      defaultShortcut: 'escape',
      label: 'Close Message Menu',
      allowInInput: true,
      enabled: menuOrPhoneActive,
    }
  );

  const detectedPhotos = useMemo(() => {
    const rawList = photos || metadata?.photos || metadata?.metadata?.photos;
    if (Array.isArray(rawList)) {
      return rawList.filter(Boolean).map(String);
    }
    if (typeof rawList === 'string' && rawList.trim()) {
      try {
        const parsed = JSON.parse(rawList);
        if (Array.isArray(parsed)) return parsed.filter(Boolean).map(String);
      } catch (_) {}
      return [rawList.trim()];
    }
    return [];
  }, [photos, metadata]);

  const detectedImageUrl = useMemo(() => {
    const rawUrl = typeof mediaUrl === 'object' ? (mediaUrl as any)?.String : mediaUrl;
    const rawType = typeof mediaType === 'object' ? (mediaType as any)?.String : mediaType;

    if (rawType && (rawType.startsWith('audio') || rawType.startsWith('video') || rawType.includes('pdf') || rawType.includes('document') || rawType.includes('sheet'))) {
      return null;
    }
    if (rawUrl && /\.(webm|ogg|mp3|wav|m4a|aac|opus|pdf|docx?|xlsx?|csv|txt|zip|tar|gz)(\?.*)?$/i.test(rawUrl)) {
      return null;
    }

    if (
      rawUrl &&
      (rawType?.startsWith('image') ||
        (!rawType &&
          (rawUrl.match(/\.(jpg|jpeg|png|webp|gif|svg|bmp|ico)/i) ||
            rawUrl.includes('/media/file/') ||
            rawUrl.includes('/api/v1/media/') ||
            rawUrl.startsWith('blob:'))) ||
        rawUrl.startsWith('data:image/') ||
        (rawUrl.startsWith('blob:') && rawType?.startsWith('image')))
    ) {
      return rawUrl;
    }
    const imgAtt = attachments.find(a => a.type === 'image');
    if (imgAtt) return imgAtt.url;
    if (typeof content === 'string') {
      if (content.startsWith('data:image/')) return content;
      if (content.startsWith('📷 ')) {
        const afterEmoji = content.replace(/^📷\s*/, '').trim();
        if (
          afterEmoji.startsWith('data:image/') ||
          /^(https?:\/\/|\/|api\/|media\/)[^\s]+\.(jpg|jpeg|png|webp|gif|svg)/i.test(afterEmoji) ||
          afterEmoji.includes('/media/file/') ||
          afterEmoji.includes('/api/v1/media/')
        ) {
          const urlMatch = afterEmoji.match(/(https?:\/\/[^\s]+|\/(?:api\/v1\/)?media\/[^\s]+|[a-zA-Z0-9_-]+\/[^\s]+\.(?:png|jpg|jpeg|gif|webp|svg))/i);
          if (urlMatch) return urlMatch[0];
          return afterEmoji;
        }
      }
      const match = content.match(/((?:https?:\/\/[^\s]+|\/(?:api\/v1\/)?media\/[^\s]+)\.(?:png|jpg|jpeg|gif|webp|svg)|data:image\/[a-zA-Z0-9+/=;,-]+|\/(?:api\/v1\/)?media\/file\/[^\s]+|[a-zA-Z0-9_-]+\/[^\s]+\.(?:png|jpg|jpeg|gif|webp|svg))/i);
      if (match) return match[0];
    }
    return null;
  }, [mediaUrl, mediaType, attachments, content]);

  const cachedImageUrl = useCachedMediaUrl(detectedImageUrl || undefined);
  const cachedReplyMediaUrl = useCachedMediaUrl(replyTo?.mediaUrl || undefined);

  const imageSrc = cachedImageUrl || (detectedImageUrl ? resolveMediaUrl(detectedImageUrl) : '');
  const replyImageSrc = cachedReplyMediaUrl || (replyTo?.mediaUrl ? resolveMediaUrl(replyTo.mediaUrl) : '');

  const displayContent = useMemo(() => {
    if (!content) return '';
    const rawStr = typeof content === 'string'
      ? content
      : (typeof content === 'object' && (content as any)?.content ? String((content as any).content) : '');
    if (!rawStr) return '';

    if (detectedImageUrl && (rawStr === detectedImageUrl || rawStr.trim() === '📷 Photo' || rawStr.trim() === '📷')) return '';
    if (detectedImageUrl && rawStr.startsWith('📷 ') && rawStr.includes(detectedImageUrl)) {
      return rawStr.replace('📷 ', '').replace(detectedImageUrl, '').trim();
    }
    if (detectedImageUrl && rawStr.includes(detectedImageUrl)) {
      return rawStr.replace(detectedImageUrl, '').replace(/^📷\s*/, '').trim();
    }
    if (detectedImageUrl) {
      const cleanImg = detectedImageUrl.split('?')[0].split('#')[0];
      const filename = cleanImg.split('/').pop();
      if (filename && filename.length > 5 && rawStr.includes(filename)) {
        return rawStr
          .replace(new RegExp(`https?://[^\\s]*${filename}`, 'g'), '')
          .replace(new RegExp(`/[^\\s]*${filename}`, 'g'), '')
          .replace(filename, '')
          .replace(/^📷\s*/, '')
          .trim();
      }
    }
    if (detectedImageUrl && rawStr.startsWith('data:image/')) {
      return '';
    }
    if (rawStr.startsWith('🎤 Voice note') || rawStr.startsWith('🎤 ')) {
      return '';
    }
    if (rawStr.startsWith('📎 Document:') || rawStr.startsWith('📎 ')) {
      const lines = rawStr.split('\n').map((l) => l.trim()).filter(Boolean);
      return lines.slice(1).filter((line) => !isUrlString(line)).join('\n').trim();
    }
    return rawStr;
  }, [content, detectedImageUrl]);

  const docAttachment = useMemo(() => {
    const fileAtt = attachments.find((a) => a.type === 'file');
    if (fileAtt && fileAtt.url) return fileAtt;

    const isDoc =
      (typeof content === 'string' && (content.startsWith('📎 Document:') || content.startsWith('📎 '))) ||
      isDocumentFile(mediaUrl, mediaType);

    if (!isDoc && !fileAtt) return null;

    const extractedUrl = extractMediaUrl(mediaUrl || fileAtt?.url, typeof content === 'string' ? content : undefined);
    let fileName = 'Document';
    let fileSize = '';

    if (typeof content === 'string') {
      const match = content.split('\n')[0].match(/📎\s*(?:Document:)?\s*([^(]+)(?:\(([^)]+)\))?/i);
      if (match) {
        fileName = match[1].trim();
        fileSize = match[2] ? match[2].trim() : '';
      } else if (!content.startsWith('http') && !content.startsWith('/')) {
        fileName = content;
      }
    }

    if (fileName === 'Document' && extractedUrl) {
      fileName = extractedUrl.split('/').pop()?.split('?')[0] || 'Document';
    }

    return { url: extractedUrl, name: fileName, size: fileSize };
  }, [attachments, content, mediaType, mediaUrl]);

  const voiceAttachment = useMemo(() => {
    const secMatch = typeof content === 'string' ? content.match(/\(?(\d+)\s*s\)?/i) : null;
    const durationSec = secMatch ? parseInt(secMatch[1], 10) : undefined;

    const audioAtt = attachments.find(a => a.type === 'audio');
    if (audioAtt && audioAtt.url) {
      return { ...audioAtt, duration: audioAtt.duration || durationSec };
    }

    const isAudioMedia = (mediaType && mediaType.startsWith('audio')) ||
      (mediaUrl && /\.(webm|ogg|mp3|wav|m4a|aac|opus)(\?.*)?$/i.test(mediaUrl)) ||
      (typeof content === 'string' && (content.startsWith('🎤 Voice note') || content.startsWith('🎤 ')));

    if (!isAudioMedia) return null;

    const extractedUrl = extractMediaUrl(mediaUrl, typeof content === 'string' ? content : undefined);
    return {
      url: extractedUrl,
      name: typeof content === 'string' && content ? content.split('\n')[0] : 'Voice note',
      duration: durationSec,
    };
  }, [attachments, content, mediaType, mediaUrl]);

  const hasMedia = Boolean(
    detectedImageUrl ||
    detectedPhotos.length > 0 ||
    docAttachment?.url ||
    voiceAttachment?.url ||
    (typeof mediaUrl === 'string' && mediaUrl) ||
    attachments.length > 0
  );

  const shareableMediaItems = useMemo((): ShareableMediaItem[] => {
    const seen = new Set<string>();
    const items: ShareableMediaItem[] = [];
    const pushUnique = (url?: string | null, name?: string, mimeType?: string) => {
      if (!url) return;
      const resolved = resolveMediaUrl(url);
      if (seen.has(resolved)) return;
      seen.add(resolved);
      items.push({ url, name, mimeType });
    };

    if (detectedPhotos.length > 1) {
      detectedPhotos.forEach((p, idx) => pushUnique(p, `image-${idx + 1}.jpg`));
    } else {
      pushUnique(detectedImageUrl || detectedPhotos[0], props.mediaName || 'image.jpg');
    }
    pushUnique(docAttachment?.url, docAttachment?.name);
    pushUnique(voiceAttachment?.url, voiceAttachment?.name);
    const hasPrimaryRenderedImage = Boolean(detectedImageUrl || detectedPhotos.length > 0);
    const imageAttCount = attachments.filter((att) => att.type === 'image').length;
    attachments.forEach((att) => {
      if (att.type === 'image' && hasPrimaryRenderedImage && detectedPhotos.length <= 1 && imageAttCount <= 1) {
        return;
      }
      pushUnique(att.url, att.name);
    });
    if (
      typeof mediaUrl === 'string' &&
      mediaUrl &&
      !detectedImageUrl &&
      detectedPhotos.length === 0 &&
      !docAttachment?.url &&
      !voiceAttachment?.url
    ) {
      pushUnique(mediaUrl, props.mediaName);
    }
    return items;
  }, [detectedPhotos, detectedImageUrl, docAttachment, voiceAttachment, attachments, mediaUrl, props.mediaName]);

  const shareableImageItems = useMemo(
    () => shareableMediaItems.filter(isShareableImageItem),
    [shareableMediaItems]
  );

  const detectedPhoneNumbers = useMemo(
    () => extractPhoneNumbers(displayContent || (typeof content === 'string' ? content : '')),
    [displayContent, content]
  );

  const handleCopy = async (e?: React.MouseEvent, overrideText?: string) => {
    e?.stopPropagation();
    const textToCopy = overrideText !== undefined ? overrideText : (displayContent || (typeof content === 'string' ? content : ''));
    const cleanText = normalizeShareText(textToCopy);
    if (!cleanText) {
      setShowMenu(false);
      return;
    }
    try {
      await writeCleanClipboardText(cleanText);
      setCopied(true);
      setTimeout(() => {
        setCopied(false);
        setShowMenu(false);
      }, 900);
    } catch (err) {
      console.warn('[WhatsAppMessageBubble] Copy failed:', err);
      setShowMenu(false);
    }
  };

  const handleShare = async (
    e?: React.MouseEvent,
    overrides?: { text?: string; mediaItems?: ShareableMediaItem[] }
  ) => {
    e?.stopPropagation();
    const textToShare =
      overrides?.text !== undefined
        ? overrides.text
        : displayContent || (typeof content === 'string' ? content : '');
    const itemsToShare =
      overrides?.mediaItems !== undefined ? overrides.mediaItems : shareableMediaItems;
    try {
      const result = await shareMessageContent({
        text: textToShare,
        mediaItems: itemsToShare,
      });
      if (result === 'shared' || result === 'copied_fallback') {
        setSharedStatus(result);
        setWaShareFeedback(null);
        setTimeout(() => {
          setSharedStatus('idle');
          setShowMenu(false);
        }, 900);
      } else {
        setShowMenu(false);
      }
    } catch (err) {
      console.warn('[WhatsAppMessageBubble] Share failed:', err);
      showToast('Unable to share images. Please try again.', 'warning');
      setShowMenu(false);
    }
  };

  const handleCopyPhone = async (displayPhone: string) => {
    try {
      await writeCleanClipboardText(displayPhone);
      setPhoneCopied(true);
      showToast(`Copied ${displayPhone}`, 'success');
      setTimeout(() => {
        setPhoneCopied(false);
        setActivePhoneAction(null);
      }, 800);
    } catch {
      setActivePhoneAction(null);
    }
  };

  const handleShareOnWhatsApp = async (
    phone?: string,
    target?: WhatsAppTarget,
    overrides?: { text?: string; mediaItems?: ShareableMediaItem[] }
  ) => {
    const textToShare =
      overrides?.text !== undefined
        ? overrides.text
        : displayContent || (typeof content === 'string' ? content : '');
    const itemsToShare =
      overrides?.mediaItems !== undefined ? overrides.mediaItems : shareableMediaItems;
    setShowMenu(false);
    setActivePhoneAction(null);

    const isPreNormalized = Boolean(
      phone && detectedPhoneNumbers.some((p) => p.normalized === phone)
    );
    try {
      const res = await shareToWhatsApp({
        text: textToShare,
        mediaItems: itemsToShare,
        phone,
        normalizedPhone: isPreNormalized ? phone : undefined,
        target,
      });
      if (res.status === 'empty') return;

      if (res.nativeShared) {
        const baseMsg =
          res.targetUsed === 'business'
            ? 'Shared to WhatsApp Business.'
            : res.targetUsed === 'messenger'
              ? 'Shared to WhatsApp Messenger.'
              : 'Shared to WhatsApp.';
        const nativeMsg = res.textCopiedToClipboard
          ? `${baseMsg} Caption copied to clipboard — paste if not pre-filled.`
          : baseMsg;
        setWaShareFeedback({
          kind: 'success',
          message: nativeMsg,
          showShareImages: false,
        });
        showToast(nativeMsg, 'success');
        setTimeout(() => {
          setWaShareFeedback((prev) => (prev?.message === nativeMsg ? null : prev));
        }, 4500);
        return;
      }

      const notes: string[] = [];
      if (res.imageCopiedToClipboard) {
        notes.push(
          res.hasMultipleImages
            ? '1st image copied to clipboard (Paste Cmd/Ctrl+V; browser allows 1 auto-image)'
            : 'Image copied to clipboard (Paste Cmd/Ctrl+V)'
        );
      } else if (res.imageCopyFailed) {
        notes.push(
          res.canNativeShareFiles
            ? 'Use Share via WhatsApp / Share Images below to send photos together'
            : 'Automatic image sharing is not supported by this browser. Please use the Share option or attach manually'
        );
      }
      if (res.textTrimmed) {
        notes.push('Long message trimmed to fit WhatsApp URL limits');
      }

      const kind: 'success' | 'warning' =
        res.popupBlocked || res.textTrimmed || res.imageCopyFailed ? 'warning' : 'success';
      const lead = res.popupBlocked
        ? res.targetUsed === 'business'
          ? 'WhatsApp Business could not be opened automatically. Tap Open WhatsApp Chat or select another sharing option.'
          : 'Unable to open WhatsApp automatically. Tap Open WhatsApp Chat below to continue.'
        : res.targetUsed === 'business'
          ? 'Opening WhatsApp Business.'
          : res.targetUsed === 'messenger'
            ? 'Opening WhatsApp Messenger.'
            : 'WhatsApp opened.';
      const summary = `${lead}${notes.length ? ` ${notes.join('. ')}.` : ''}`;
      const showShareImages = Boolean(
        shareableMediaItems.length > 0 &&
          (res.imageCopyFailed || res.hasMultipleImages || res.popupBlocked)
      );

      setWaShareFeedback({
        kind,
        message: summary,
        popupUrl: res.popupBlocked ? res.waUrl : res.fallbackUrl,
        showShareImages,
      });
      showToast(summary, kind === 'warning' ? 'warning' : 'success');
      setTimeout(() => {
        setWaShareFeedback((prev) => (prev?.message === summary ? null : prev));
      }, res.popupBlocked || showShareImages ? 8000 : 4500);
    } catch (err) {
      console.warn('[WhatsAppMessageBubble] WhatsApp share failed:', err);
      showToast('Unable to open WhatsApp. Please try the Share option.', 'warning');
    }
  };

  const handlePhoneElementClick = (e: React.MouseEvent | React.KeyboardEvent) => {
    const target = (e.target as HTMLElement | null)?.closest?.('[data-wa-phone]') as HTMLElement | null;
    if (!target) return;
    e.stopPropagation();
    const normalized = target.getAttribute('data-wa-phone') || '';
    const display = target.getAttribute('data-wa-phone-display') || target.textContent || normalized;
    if (!normalized) return;
    const rect = target.getBoundingClientRect();
    setShowMenu(false);
    setShowReactions(false);
    setPhoneCopied(false);
    setActivePhoneAction({
      normalized,
      display,
      anchorX: rect.left,
      anchorY: rect.bottom,
    });
  };

  const handleDownload = async (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setShowMenu(false);
    const targetUrl =
      detectedImageUrl ||
      docAttachment?.url ||
      voiceAttachment?.url ||
      (typeof mediaUrl === 'string' ? mediaUrl : undefined);
    if (!targetUrl) return;

    const resolved = resolveMediaUrl(targetUrl);
    const downloadName =
      docAttachment?.name ||
      props.mediaName ||
      targetUrl.split('/').pop()?.split('?')[0] ||
      (detectedImageUrl ? 'image.jpg' : 'download');

    try {
      await downloadFile(resolved, downloadName);
    } catch {
      window.open(resolved, '_blank');
    }
  };

  return {
    showMenu,
    setShowMenu,
    showReactions,
    setShowReactions,
    longPressTimerRef,
    detectedImageUrl,
    detectedPhotos,
    imageSrc,
    replyImageSrc,
    displayContent,
    docAttachment,
    voiceAttachment,
    hasMedia,
    hasImage: shareableImageItems.length > 0,
    hasMultipleImages: shareableImageItems.length > 1,
    shareableMediaItems,
    detectedPhoneNumbers,
    activePhoneAction,
    setActivePhoneAction,
    phoneCopied,
    waShareFeedback,
    dismissWaShareFeedback: () => setWaShareFeedback(null),
    copied,
    sharedStatus,
    handleCopy,
    handleShare,
    handleCopyPhone,
    handleShareOnWhatsApp,
    handlePhoneElementClick,
    handleDownload,
  };
}
