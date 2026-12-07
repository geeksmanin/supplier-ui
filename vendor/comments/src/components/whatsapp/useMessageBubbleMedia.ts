import React, { useMemo, useState } from 'react';
import { resolveMediaUrl, useCachedMediaUrl, isDocumentFile, isUrlString, extractMediaUrl, downloadFile } from '@geeksman/core-ui';
import { WhatsAppMessageProps } from './WhatsAppMessageBubble.types';
import { writeCleanClipboardText, normalizeMessageTextForCopy } from './WhatsAppFormattingToolbar.utils';
import { normalizeShareText, shareMessageContent, ShareableMediaItem } from './shareUtils';

export function useMessageBubbleMedia(props: WhatsAppMessageProps, onMenuClose?: () => void) {
  const {
    content,
    mediaUrl,
    mediaType,
    attachments = [],
    replyTo,
    photos,
    metadata,
  } = props;

  const [copied, setCopied] = useState(false);
  const [sharedStatus, setSharedStatus] = useState<'idle' | 'shared' | 'copied_fallback'>('idle');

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

  // Clean text content
  const displayContent = useMemo(() => {
    if (!content) return '';
    const rawStr = typeof content === 'string'
      ? content
      : (typeof content === 'object' && (content as any)?.content ? String((content as any).content) : '');
    if (!rawStr) return '';

    if (detectedImageUrl && (rawStr === detectedImageUrl || rawStr.trim() === '📷 Photo' || rawStr.trim() === '📷')) return '';
    if (detectedImageUrl && rawStr.startsWith('📷 ') && rawStr.includes(detectedImageUrl)) {
      const textAfter = rawStr.replace('📷 ', '').replace(detectedImageUrl, '').trim();
      return textAfter;
    }
    if (detectedImageUrl && rawStr.includes(detectedImageUrl)) {
      const textWithoutUrl = rawStr.replace(detectedImageUrl, '').replace(/^📷\s*/, '').trim();
      return textWithoutUrl;
    }
    if (detectedImageUrl) {
      const cleanImg = detectedImageUrl.split('?')[0].split('#')[0];
      const filename = cleanImg.split('/').pop();
      if (filename && filename.length > 5 && rawStr.includes(filename)) {
        const textWithout = rawStr
          .replace(new RegExp(`https?://[^\\s]*${filename}`, 'g'), '')
          .replace(new RegExp(`/[^\\s]*${filename}`, 'g'), '')
          .replace(filename, '')
          .replace(/^📷\s*/, '')
          .trim();
        return textWithout;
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
      const captionLines = lines.slice(1).filter((line) => !isUrlString(line));
      return captionLines.join('\n').trim();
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

    return {
      url: extractedUrl,
      name: fileName,
      size: fileSize,
    };
  }, [attachments, content, mediaType, mediaUrl]);

  const voiceAttachment = useMemo(() => {
    const secMatch = typeof content === 'string' ? content.match(/\(?(\d+)\s*s\)?/i) : null;
    const durationSec = secMatch ? parseInt(secMatch[1], 10) : undefined;

    const audioAtt = attachments.find(a => a.type === 'audio');
    if (audioAtt && audioAtt.url) {
      return {
        ...audioAtt,
        duration: audioAtt.duration || durationSec
      };
    }

    const isAudioMedia = (mediaType && mediaType.startsWith('audio')) ||
      (mediaUrl && /\.(webm|ogg|mp3|wav|m4a|aac|opus)(\?.*)?$/i.test(mediaUrl)) ||
      (typeof content === 'string' && (content.startsWith('🎤 Voice note') || content.startsWith('🎤 ')));

    if (!isAudioMedia) return null;

    const extractedUrl = extractMediaUrl(mediaUrl, typeof content === 'string' ? content : undefined);

    return {
      url: extractedUrl,
      name: typeof content === 'string' && content ? content.split('\n')[0] : 'Voice note',
      duration: durationSec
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

    detectedPhotos.forEach((p, idx) => pushUnique(p, `image-${idx + 1}.jpg`));
    pushUnique(detectedImageUrl, props.mediaName || 'image.jpg');
    pushUnique(docAttachment?.url, docAttachment?.name);
    pushUnique(voiceAttachment?.url, voiceAttachment?.name);
    attachments.forEach((att) => pushUnique(att.url, att.name));
    if (typeof mediaUrl === 'string' && mediaUrl) {
      pushUnique(mediaUrl, props.mediaName);
    }
    return items;
  }, [detectedPhotos, detectedImageUrl, docAttachment, voiceAttachment, attachments, mediaUrl, props.mediaName]);

  const handleCopy = async (e?: React.MouseEvent) => {
    e?.stopPropagation();
    const textToCopy = displayContent || (typeof content === 'string' ? content : '');
    const cleanText = normalizeShareText(textToCopy);
    if (!cleanText) {
      onMenuClose?.();
      return;
    }
    try {
      await writeCleanClipboardText(cleanText);
      setCopied(true);
      setTimeout(() => {
        setCopied(false);
        onMenuClose?.();
      }, 900);
    } catch (err) {
      console.warn('[WhatsAppMessageBubble] Copy failed:', err);
      onMenuClose?.();
    }
  };

  const handleShare = async (e?: React.MouseEvent) => {
    e?.stopPropagation();
    const textToShare = displayContent || (typeof content === 'string' ? content : '');
    try {
      const result = await shareMessageContent({
        text: textToShare,
        mediaItems: shareableMediaItems,
      });
      if (result === 'shared' || result === 'copied_fallback') {
        setSharedStatus(result);
        setTimeout(() => {
          setSharedStatus('idle');
          onMenuClose?.();
        }, 900);
      } else {
        onMenuClose?.();
      }
    } catch (err) {
      console.warn('[WhatsAppMessageBubble] Share failed:', err);
      onMenuClose?.();
    }
  };

  const handleDownload = async (e?: React.MouseEvent) => {
    e?.stopPropagation();
    onMenuClose?.();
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
    detectedImageUrl,
    detectedPhotos,
    imageSrc,
    replyImageSrc,
    displayContent,
    docAttachment,
    voiceAttachment,
    hasMedia,
    copied,
    sharedStatus,
    handleCopy,
    handleShare,
    handleDownload,
  };
}

