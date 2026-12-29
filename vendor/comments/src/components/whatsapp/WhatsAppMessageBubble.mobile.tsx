import React, { useEffect, useRef, useState } from 'react';
import { Clock, RotateCcw, ZoomIn, FileText, Download, Play, MoreVertical, Ban } from 'lucide-react';
import { resolveMediaUrl, getDocTheme } from '@geeksman/core-ui';
import { WhatsAppAudioPlayer } from './WhatsAppVoiceRecorder';
import { WhatsAppReactionsPopover } from './WhatsAppReactionsPopover';
import { ChatTableView } from '../table/ChatTableView';
import { ChatTableEditor } from '../table/ChatTableEditor';
import { InlineTextRecomposeEditor } from './InlineTextRecomposeEditor';
import { isTableContent, parseMessageBlocks } from '../../utils/tableHtmlConverter';
import { parseFormattedText, getParticipantColor } from '../../utils/textParser';
import { styles } from './WhatsAppMessageBubble.styles';
import { menuStyles } from './MessageBubbleMenus.styles';
import { WhatsAppMessageBubbleViewProps } from './WhatsAppMessageBubble.types';
import { WhatsAppMultiPhotoGrid } from './WhatsAppMultiPhotoGrid';
import { getBubbleVisualTheme } from './messageBubbleHelpers';
import { MessageBubbleFooter } from './MessageBubbleFooter';
import { MessageBubbleContextMenu } from './MessageBubbleContextMenu';
import { MessagePhoneActionMenuMobile } from './MessagePhoneActionMenu.mobile';
import { MessageShareDrawerMobile } from './MessageShareDrawer.mobile';
import {
  CopiedNumberToast,
  FloatingCopyPill,
  SelectionCopyPosition,
  getActiveSelectionInside,
  getSelectionCopyPosition,
  selectWordAtPoint,
  tryCopyHighlightedNumberFromEvent,
} from './WhatsAppMessageBubble.copyPill';

export const WhatsAppMessageBubbleMobile: React.FC<WhatsAppMessageBubbleViewProps> = (props) => {
  const {
    id, senderId, senderName, content, isSelf, status = 'read', reactions = [],
    replyTo, onReplyQuoteClick, onReact, onImageClick, isDiscarded = false, discardedBy,
    isRecomposing = false, isInternal = false, onRecompose, onRecomposeSend,
    onRecomposeCancel, replyCount = 0, trackReplyStatus = false, onReplyCountClick, mediaState,
  } = props;

  const {
    showMenu, setShowMenu, showReactions, setShowReactions, longPressTimerRef,
    detectedImageUrl, detectedPhotos, imageSrc, replyImageSrc, displayContent,
    docAttachment, voiceAttachment, hasMedia, hasImage, hasMultipleImages, shareableMediaItems,
    detectedPhoneNumbers, activePhoneAction, setActivePhoneAction, phoneCopied,
    waShareFeedback, dismissWaShareFeedback, copied, sharedStatus, handleCopy,
    handleShare, handleCopyPhone, handleShareOnWhatsApp, handlePhoneElementClick,
    handleDownload,
  } = mediaState;

  const hasTable = isTableContent(content);
  const effectiveReplyCount = Number(replyCount ?? 0);
  const bubbleTheme = getBubbleVisualTheme({
    isDiscarded, isInternal, isSelf, trackReplyStatus, replyCount: effectiveReplyCount, hasReplyTo: Boolean(replyTo || props.replyToId),
  });

  const bubbleRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const singleTapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const copiedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const touchStartPosRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const isScrollingRef = useRef<boolean>(false);
  const isLongPressTriggeredRef = useRef<boolean>(false);
  const [selectionCopyPos, setSelectionCopyPos] = useState<SelectionCopyPosition | null>(null);
  const [showShareDrawer, setShowShareDrawer] = useState(false);
  const [copiedNumber, setCopiedNumber] = useState<string | null>(null);

  const clearLongPressTimer = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
    touchStartPosRef.current = null;
  };

  const clearSingleTapTimer = () => {
    if (singleTapTimerRef.current) {
      clearTimeout(singleTapTimerRef.current);
      singleTapTimerRef.current = null;
    }
  };

  const triggerCopiedFeedback = (val: string) => {
    setCopiedNumber(val);
    if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current);
    copiedTimerRef.current = setTimeout(() => setCopiedNumber(null), 1600);
  };

  useEffect(() => {
    const handleSelectionChange = () => {
      if (isRecomposing) {
        setSelectionCopyPos(null);
        return;
      }
      const pos = getSelectionCopyPosition(bubbleRef.current, contentRef.current);
      setSelectionCopyPos(pos);
      if (pos) setShowMenu(false);
    };
    document.addEventListener('selectionchange', handleSelectionChange);
    return () => {
      document.removeEventListener('selectionchange', handleSelectionChange);
      if (singleTapTimerRef.current) clearTimeout(singleTapTimerRef.current);
      if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current);
    };
  }, [isRecomposing]);

  const isInteractiveTarget = (target: EventTarget | null) => {
    if (!target || typeof (target as HTMLElement).closest !== 'function') return false;
    return Boolean((target as HTMLElement).closest('button, a, input, textarea, [contenteditable="true"], [data-wa-phone]'));
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (isRecomposing) return;
    if ((e.target as HTMLElement | null)?.closest?.('[data-wa-phone]')) {
      e.stopPropagation();
      clearLongPressTimer();
      return;
    }
    if (e.touches.length !== 1) {
      clearLongPressTimer();
      isScrollingRef.current = true;
      return;
    }
    const touch = e.touches[0];
    touchStartPosRef.current = { x: touch.clientX, y: touch.clientY, time: Date.now() };
    isScrollingRef.current = false;
    isLongPressTriggeredRef.current = false;
    if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
    longPressTimerRef.current = setTimeout(() => {
      if (!isScrollingRef.current && !getActiveSelectionInside(contentRef.current)) {
        isLongPressTriggeredRef.current = true;
        setShowMenu(true);
        if (typeof navigator !== 'undefined' && navigator.vibrate) {
          try { navigator.vibrate(35); } catch (_) { }
        }
      }
      longPressTimerRef.current = null;
    }, 700);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (isRecomposing || !touchStartPosRef.current || !longPressTimerRef.current) return;
    if (e.touches.length !== 1) {
      isScrollingRef.current = true;
      clearLongPressTimer();
      return;
    }
    const touch = e.touches[0];
    const dx = touch.clientX - touchStartPosRef.current.x;
    const dy = touch.clientY - touchStartPosRef.current.y;
    if (Math.hypot(dx, dy) > 15) {
      isScrollingRef.current = true;
      clearLongPressTimer();
      clearSingleTapTimer();
    }
  };

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isRecomposing || isInteractiveTarget(e.target)) return;
    if (isLongPressTriggeredRef.current) { isLongPressTriggeredRef.current = false; return; }
    if (isScrollingRef.current) { isScrollingRef.current = false; return; }
    if (getActiveSelectionInside(contentRef.current)) return;

    const targetEl = e.target as HTMLElement | null;
    const isInsideContent = Boolean(contentRef.current && targetEl && contentRef.current.contains(targetEl));
    const isCopyableNumber = Boolean(targetEl?.closest?.('.wa-copyable-number'));

    clearSingleTapTimer();
    if (e.detail >= 2) {
      if (!isInsideContent) {
        setShowMenu(true);
      }
      return;
    }

    if (isCopyableNumber) {
      singleTapTimerRef.current = setTimeout(() => {
        singleTapTimerRef.current = null;
        const copiedNum = tryCopyHighlightedNumberFromEvent(e);
        if (copiedNum) triggerCopiedFeedback(copiedNum);
      }, 220);
      return;
    }

    singleTapTimerRef.current = setTimeout(() => {
      singleTapTimerRef.current = null;
      if (getActiveSelectionInside(contentRef.current)) return;
      setShowMenu((prev) => !prev);
    }, 220);
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    if (isRecomposing || isInteractiveTarget(e.target)) return;
    if (getActiveSelectionInside(contentRef.current)) return;
    e.preventDefault();
    e.stopPropagation();
    if (!isScrollingRef.current) {
      isLongPressTriggeredRef.current = true;
      setShowMenu(true);
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        try { navigator.vibrate(35); } catch (_) { }
      }
    }
  };

  const handleReplyJump = (e: React.MouseEvent) => {
    e.stopPropagation();
    const targetId = replyTo?.messageId;
    if (onReplyQuoteClick && targetId) return onReplyQuoteClick(targetId);
    if (!targetId) return;
    const targetEl = document.getElementById(`wa-msg-${targetId}`) || document.querySelector(`[data-msg-id="${targetId}"]`) || document.getElementById(`msg-${targetId}`);
    if (!targetEl) return;
    targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    const bubble = targetEl.classList.contains('wa-message-bubble') ? targetEl : targetEl.querySelector('.wa-message-bubble');
    if (bubble) {
      bubble.classList.remove('wa-flash-highlight');
      void (bubble as HTMLElement).offsetWidth;
      bubble.classList.add('wa-flash-highlight');
    }
  };

  return (
    <div id={id ? `wa-msg-${id}` : undefined} data-msg-id={id} className="wa-message-bubble-wrapper" style={{ ...styles.bubbleWrapper, justifyContent: isSelf ? 'flex-end' : 'flex-start' }}>
      <style>{`
        @keyframes waReplyFlashHighlight { 0% { background-color: rgba(0, 168, 132, 0.35); } 100% { background-color: transparent; } }
        .wa-message-bubble.wa-flash-highlight { animation: waReplyFlashHighlight 1.6s ease-out forwards; }
      `}</style>
      <div
        ref={bubbleRef}
        className="wa-message-bubble"
        data-reply-state={bubbleTheme.replyState}
        data-reply-count={effectiveReplyCount}
        style={{
          ...styles.bubbleContainer,
          backgroundColor: bubbleTheme.backgroundColor,
          border: bubbleTheme.border,
          borderRadius: isSelf ? '8px 0px 8px 8px' : '0px 8px 8px 8px',
          maxWidth: isRecomposing ? 'min(100%, 680px)' : hasTable ? 'min(100%, 540px)' : detectedImageUrl ? 'min(100%, 420px)' : '88%',
          width: isRecomposing ? '100%' : hasTable || detectedImageUrl ? 'fit-content' : undefined,
          minWidth: isRecomposing ? 'min(280px, 92vw)' : detectedImageUrl ? '220px' : replyTo || trackReplyStatus || effectiveReplyCount > 0 ? 'min(200px, 88%)' : 0,
          padding: detectedImageUrl ? '3px 3px 5px 3px' : styles.bubbleContainer.padding,
          paddingBottom: reactions.length > 0 ? '14px' : undefined,
          boxSizing: 'border-box',
          cursor: 'pointer',
          opacity: isDiscarded ? 0.88 : 1,
        }}
        onClick={handleClick}
        onContextMenu={handleContextMenu}
        onDoubleClick={(e) => {
          e.stopPropagation();
          if (isRecomposing || isInteractiveTarget(e.target)) return;
          clearSingleTapTimer();
          const targetEl = e.target as HTMLElement | null;
          if (contentRef.current && targetEl && contentRef.current.contains(targetEl)) {
            selectWordAtPoint(contentRef.current, e.clientX, e.clientY);
            const pos = getSelectionCopyPosition(bubbleRef.current, contentRef.current);
            setSelectionCopyPos(pos);
            if (pos) setShowMenu(false);
            return;
          }
          setShowMenu(true);
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={clearLongPressTimer}
        onTouchCancel={clearLongPressTimer}
      >
        {isSelf ? (
          <svg style={styles.tailRight} viewBox="0 0 8 13" width="8" height="13">
            <path opacity="0.13" fill="#000000" d="M5.188 1H0v11.193l6.467-8.625C7.526 2.156 6.958 1 5.188 1z" />
            <path fill={bubbleTheme.tailFill} d="M5.188 0H0v11.193l6.467-8.625C7.526 1.156 6.958 0 5.188 0z" />
          </svg>
        ) : (
          <svg style={styles.tailLeft} viewBox="0 0 8 13" width="8" height="13">
            <path opacity="0.13" fill="#000000" d="M1.533 2.568L8 11.193V1H2.812C1.042 1 .474 2.156 1.533 2.568z" />
            <path fill={bubbleTheme.tailFill} d="M1.533 1.568L8 10.193V0H2.812C1.042 0 .474 1.156 1.533 1.568z" />
          </svg>
        )}

        {isInternal && <div style={styles.internalNoteBadge}>🔒 Internal Note (Staff Only)</div>}

        {isDiscarded && (
          <div style={styles.discardBadge}>
            <Ban size={11} color="var(--color-text-secondary, #64748B)" />
            <span>VOID / DISCARDED</span>
            {discardedBy && <span style={{ fontWeight: 500, textTransform: 'none', marginLeft: '2px' }}>• by {discardedBy}</span>}
          </div>
        )}

        {!isRecomposing && (
          <button
            type="button"
            aria-label="Message options"
            style={{ ...styles.threeDotsBtn, opacity: 1, pointerEvents: 'auto', backgroundColor: showMenu ? 'rgba(0,0,0,0.08)' : 'transparent' }}
            onClick={(e) => {
              e.stopPropagation();
              setShowMenu((prev) => !prev);
            }}
            onPointerDown={(e) => e.stopPropagation()}
            onTouchStart={(e) => e.stopPropagation()}
            title="Message options"
          >
            <MoreVertical size={13} color="var(--color-icon-secondary, #54656F)" />
          </button>
        )}

        {showMenu && (
          <MessageBubbleContextMenu
            message={props}
            hasMedia={hasMedia}
            copied={copied}
            sharedStatus={sharedStatus}
            detectedPhoneNumbers={detectedPhoneNumbers}
            isMobile
            onClose={() => setShowMenu(false)}
            onCopy={handleCopy}
            onShare={handleShare}
            onShareOnWhatsApp={(phone, target) => { void handleShareOnWhatsApp(phone, target); }}
            onOpenShareDrawer={() => setShowShareDrawer(true)}
            onDownload={handleDownload}
          />
        )}

        <MessageShareDrawerMobile
          key={id}
          isOpen={showShareDrawer}
          text={displayContent || (typeof content === 'string' ? content : '')}
          mediaItems={shareableMediaItems}
          detectedPhoneNumbers={detectedPhoneNumbers}
          onShareWhatsApp={(target, t, m, phone) =>
            handleShareOnWhatsApp(phone, target, { text: t, mediaItems: m })
          }
          onShareSystem={(t, m) => handleShare(undefined, { text: t, mediaItems: m })}
          onCopyText={(t) => handleCopy(undefined, t)}
          onClose={() => setShowShareDrawer(false)}
        />

        <MessagePhoneActionMenuMobile
          activePhone={activePhoneAction}
          hasImage={hasImage}
          hasMultipleImages={hasMultipleImages}
          phoneCopied={phoneCopied}
          onShareWhatsApp={(phone, target) => { void handleShareOnWhatsApp(phone, target); }}
          onShareImages={() => {
            setActivePhoneAction(null);
            void handleShare();
          }}
          onCopyPhone={(displayPhone) => { void handleCopyPhone(displayPhone); }}
          onClose={() => setActivePhoneAction(null)}
        />

        {selectionCopyPos && (
          <FloatingCopyPill
            pos={selectionCopyPos}
            onCopy={(text) => {
              setSelectionCopyPos(null);
              triggerCopiedFeedback(text.length > 24 ? `${text.slice(0, 24)}…` : text);
            }}
          />
        )}

        {showReactions && onReact && (
          <WhatsAppReactionsPopover isSelf={isSelf} onSelectReaction={(emoji) => onReact(id, emoji)} onClose={() => setShowReactions(false)} />
        )}

        {!isSelf && Boolean(senderName && senderName !== 'You' && senderName !== 'usr-self') && (
          <div style={{ ...styles.senderHeader, color: getParticipantColor(senderId, senderName) }}>{senderName}</div>
        )}

        {replyTo && (
          <div className="wa-reply-quote" style={{ ...styles.replyQuote, borderLeftColor: getParticipantColor(undefined, replyTo.senderName), paddingRight: replyTo.mediaUrl ? '4px' : '8px', cursor: 'pointer' }} onClick={handleReplyJump}>
            <div style={styles.replyContentWrapper}>
              <span style={{ ...styles.replySender, color: getParticipantColor(undefined, replyTo.senderName) }}>{replyTo.senderName}</span>
              <span style={styles.replySnippet}>{replyTo.mediaUrl && !replyTo.snippet ? '📷 Photo' : replyTo.snippet}</span>
            </div>
            {replyTo.mediaUrl && (replyTo.mediaType?.startsWith('image') || !replyTo.mediaType || replyTo.mediaUrl.match(/\.(jpg|jpeg|png|webp|gif)/i)) && (
              <img src={replyImageSrc} alt="Reply photo" style={styles.replyThumbnail} loading="lazy" onError={(e) => { const fallback = replyTo.mediaUrl ? resolveMediaUrl(replyTo.mediaUrl) : ''; if (fallback && e.currentTarget.src !== fallback) e.currentTarget.src = fallback; }} />
            )}
          </div>
        )}

        {detectedPhotos && detectedPhotos.length > 1 ? (
          <WhatsAppMultiPhotoGrid
            photos={detectedPhotos}
            caption={displayContent}
            isSelf={isSelf}
            onPhotoClick={(url) => onImageClick?.(url, displayContent, detectedPhotos.map((p) => ({ url: resolveMediaUrl(p), caption: displayContent })))}
          />
        ) : detectedImageUrl ? (
          <div
            style={{ ...styles.imageCardContainer, borderRadius: isSelf ? (displayContent ? '6px 0px 0px 0px' : '6px 0px 6px 6px') : (displayContent ? '0px 6px 0px 0px' : '0px 6px 6px 6px') }}
            onClick={() => onImageClick?.(imageSrc || resolveMediaUrl(detectedImageUrl), displayContent)}
            title="Tap to preview photo"
          >
            <img src={imageSrc} alt="Photo preview" style={{ ...styles.imageThumbnail, borderRadius: 'inherit' }} loading="lazy" onError={(e) => { const fallback = resolveMediaUrl(detectedImageUrl); if (fallback && e.currentTarget.src !== fallback) e.currentTarget.src = fallback; }} />
            {status === 'pending' ? (
              <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', backgroundColor: 'rgba(11, 20, 26, 0.65)', borderRadius: '50%', width: '38px', height: '38px', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2 }} title="Sending photo...">
                <Clock size={20} color="var(--color-surface, #ffffff)" />
              </div>
            ) : (
              <div style={styles.imageOverlayBadge}><ZoomIn size={14} color="var(--color-surface, #ffffff)" /></div>
            )}
          </div>
        ) : null}

        {!detectedImageUrl && docAttachment && (
          <div style={styles.docCard} onClick={() => { if (docAttachment.url) window.open(resolveMediaUrl(docAttachment.url), '_blank', 'noopener,noreferrer'); }} title={docAttachment.url ? 'Click to open document' : 'Document'}>
            <div style={{ ...styles.docIconCircle, backgroundColor: getDocTheme(docAttachment.name || 'Document').bg }}>
              <FileText size={20} color={getDocTheme(docAttachment.name || 'Document').color} />
              <span style={{ ...styles.docBadgeText, color: getDocTheme(docAttachment.name || 'Document').color }}>{getDocTheme(docAttachment.name || 'Document').ext}</span>
            </div>
            <div style={{ flex: 1, minWidth: 0, paddingRight: '6px' }}>
              <div style={styles.docName} title={docAttachment.name || 'Document'}>{docAttachment.name || 'Document'}</div>
              <div style={styles.docSize}>{docAttachment.size ? `${docAttachment.size} • ` : ''}{getDocTheme(docAttachment.name || 'Document').ext}</div>
            </div>
            {docAttachment.url && (
              <a href={resolveMediaUrl(docAttachment.url, { download: true })} target="_blank" rel="noopener noreferrer" download style={styles.docDownloadBtn} onClick={(e) => e.stopPropagation()} title="Download document">
                <Download size={16} color="var(--color-icon-secondary, #54656F)" />
              </a>
            )}
          </div>
        )}

        {!detectedImageUrl && !docAttachment && voiceAttachment && (
          <div style={{ margin: '2px 0' }}>
            {voiceAttachment.url ? (
              <WhatsAppAudioPlayer audioUrl={voiceAttachment.url} durationSeconds={voiceAttachment.duration} isSelf={isSelf} />
            ) : (
              <div style={styles.voiceCard}>
                <div style={styles.voicePlayBtn}><Play size={16} color="var(--color-surface, #ffffff)" fill="var(--color-surface, #ffffff)" style={{ marginLeft: '2px' }} /></div>
                <span style={styles.voiceLabel}>{voiceAttachment.name}</span>
              </div>
            )}
          </div>
        )}

        {displayContent && (
          <div
            ref={contentRef}
            className="wa-message-content"
            onClick={(e) => {
              if ((e.target as HTMLElement | null)?.closest?.('[data-wa-phone]')) {
                handlePhoneElementClick(e);
              }
            }}
            onPointerDown={(e) => {
              if ((e.target as HTMLElement | null)?.closest?.('[data-wa-phone]')) e.stopPropagation();
            }}
            onTouchStart={(e) => {
              if ((e.target as HTMLElement | null)?.closest?.('[data-wa-phone]')) e.stopPropagation();
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                const copiedNum = tryCopyHighlightedNumberFromEvent(e);
                if (copiedNum) {
                  e.preventDefault();
                  triggerCopiedFeedback(copiedNum);
                  return;
                }
                if ((e.target as HTMLElement | null)?.closest?.('[data-wa-phone]')) {
                  e.preventDefault();
                  handlePhoneElementClick(e);
                }
              }
            }}
            style={{
              ...styles.messageContent,
              display: hasTable || detectedImageUrl || (detectedPhotos && detectedPhotos.length > 1) ? 'block' : 'inline',
              marginTop: detectedImageUrl || (detectedPhotos && detectedPhotos.length > 1) ? '4px' : 0,
              padding: detectedImageUrl || (detectedPhotos && detectedPhotos.length > 1) ? '2px 8px 2px 6px' : undefined,
            }}
          >
            {hasTable ? (
              <div>
                {parseMessageBlocks(displayContent).map((block, bIdx) => {
                  if (block.type === 'table' && block.tableData) {
                    if (isRecomposing) {
                      return (
                        <div key={bIdx} onClick={(e) => e.stopPropagation()} onDoubleClick={(e) => e.stopPropagation()} onContextMenu={(e) => e.stopPropagation()} style={{ margin: '6px 0', width: '100%' }}>
                          <ChatTableEditor initialData={block.tableData} mode="recompose" isSelf={isSelf} theme="whatsapp" onSend={(updated) => onRecomposeSend?.(props, updated)} onCancel={onRecomposeCancel} />
                        </div>
                      );
                    }
                    return (
                      <div key={bIdx} style={{ margin: '4px 0', width: '100%' }}>
                        <ChatTableView data={block.tableData} isSelf={isSelf} theme="whatsapp" />
                        {onRecompose && (
                          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '4px' }}>
                            <button type="button" onClick={() => onRecompose(props)} style={styles.recomposeButton} title="Recompose or edit this table">
                              <RotateCcw size={11} />
                              <span>Recompose</span>
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  }
                  return <div key={bIdx} style={{ marginBottom: '4px' }} dangerouslySetInnerHTML={{ __html: parseFormattedText(block.content) }} />;
                })}
              </div>
            ) : isRecomposing ? (
              <InlineTextRecomposeEditor initialContent={displayContent} isSelf={isSelf} onSend={(updated, nextPhotos) => onRecomposeSend?.(props, updated, nextPhotos)} onCancel={onRecomposeCancel} />
            ) : (
              <span style={{ color: isDiscarded ? 'var(--color-text-secondary, #64748B)' : undefined, textDecoration: isDiscarded ? 'line-through' : undefined }} dangerouslySetInnerHTML={{ __html: parseFormattedText(displayContent) }} />
            )}
          </div>
        )}

        {copiedNumber && <CopiedNumberToast copiedValue={copiedNumber} />}

        {waShareFeedback && (
          <div style={{ ...menuStyles.waFeedbackBanner, ...(waShareFeedback.kind === 'warning' ? menuStyles.waFeedbackWarning : menuStyles.waFeedbackSuccess) }}>
            <span>{waShareFeedback.message}</span>
            {waShareFeedback.popupUrl && (
              <a href={waShareFeedback.popupUrl} target="_blank" rel="noopener noreferrer" style={menuStyles.waFeedbackLinkBtn} onClick={dismissWaShareFeedback}>
                Open WhatsApp Chat
              </a>
            )}
            {waShareFeedback.showShareImages && (
              <button
                type="button"
                style={menuStyles.waFeedbackLinkBtn}
                onClick={(e) => {
                  e.stopPropagation();
                  void handleShare(e);
                }}
              >
                Share via WhatsApp / Share Images
              </button>
            )}
          </div>
        )}

        <MessageBubbleFooter message={props} effectiveReplyCount={effectiveReplyCount} trackReplyStatus={trackReplyStatus} isDiscarded={isDiscarded} isInternal={isInternal} hasReplyTo={Boolean(replyTo || props.replyToId)} compactMediaOverlay={Boolean(detectedImageUrl && !displayContent)} onReplyCountClick={onReplyCountClick} />

        {reactions.length > 0 && (
          <div style={{ ...styles.reactionPill, left: isSelf ? 'auto' : '8px', right: isSelf ? '8px' : 'auto' }}>
            {reactions.slice(0, 3).map((r, i) => (<span key={i}>{r}</span>))}
            {reactions.length > 1 && <span style={styles.reactionCount}>{reactions.length}</span>}
          </div>
        )}
      </div>
    </div>
  );
};
