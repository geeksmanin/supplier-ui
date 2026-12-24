import React, { useState, useRef, useEffect } from 'react';
import {
  Check,
  Clock,
  CornerUpLeft,
  RotateCcw,
  ZoomIn,
  FileText,
  Download,
  Play,
  MoreVertical,
  Copy,
  Share2,
  Trash2,
  Ban,
} from 'lucide-react';
import { resolveMediaUrl, getDocTheme } from '@geeksman/core-ui';
import { WhatsAppAudioPlayer } from './WhatsAppVoiceRecorder';
import { WhatsAppReactionsPopover } from './WhatsAppReactionsPopover';
import { ChatTableView } from '../table/ChatTableView';
import { ChatTableEditor } from '../table/ChatTableEditor';
import { InlineTextRecomposeEditor } from './InlineTextRecomposeEditor';
import { isTableContent, parseMessageBlocks } from '../../utils/tableHtmlConverter';
import { parseFormattedText, getParticipantColor } from '../../utils/textParser';
import { styles } from './WhatsAppMessageBubble.styles';
import { WhatsAppMessageProps } from './WhatsAppMessageBubble.types';
import { useMessageBubbleMedia } from './useMessageBubbleMedia';
import { WhatsAppMultiPhotoGrid } from './WhatsAppMultiPhotoGrid';
import { getBubbleVisualTheme } from './messageBubbleHelpers';
import { MessageBubbleFooter } from './MessageBubbleFooter';

export const WhatsAppMessageBubbleMobile: React.FC<WhatsAppMessageProps> = (props) => {
  const {
    id,
    senderId,
    senderName,
    content,
    isSelf,
    status = 'read',
    reactions = [],
    replyTo,
    onReplyQuoteClick,
    onReply,
    onReact,
    onImageClick,
    canDelete,
    onDelete,
    isDiscarded = false,
    discardedBy,
    canDiscard,
    onToggleDiscard,
    isRecomposing = false,
    isInternal = false,
    onRecompose,
    onRecomposeSend,
    onRecomposeCancel,
    replyCount = 0,
    trackReplyStatus = false,
    onReplyCountClick,
  } = props;

  const [showMenu, setShowMenu] = useState(false);
  const [showReactions, setShowReactions] = useState(false);

  useEffect(() => {
    if (isRecomposing) {
      setShowMenu(false);
      setShowReactions(false);
    }
  }, [isRecomposing]);

  const {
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
  } = useMessageBubbleMedia(props, () => setShowMenu(false));

  const hasTable = isTableContent(content);
  const effectiveReplyCount = Number(replyCount ?? 0);
  const bubbleTheme = getBubbleVisualTheme({
    isDiscarded,
    isInternal,
    isSelf,
    trackReplyStatus,
    replyCount: effectiveReplyCount,
    hasReplyTo: Boolean(replyTo || props.replyToId),
  });

  const longPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const touchStartPosRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const isScrollingRef = useRef<boolean>(false);
  const isLongPressTriggeredRef = useRef<boolean>(false);

  const clearLongPressTimer = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
    touchStartPosRef.current = null;
  };

  useEffect(() => {
    return () => {
      if (longPressTimerRef.current) {
        clearTimeout(longPressTimerRef.current);
      }
    };
  }, []);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (isRecomposing) return;
    if (e.touches.length !== 1) {
      clearLongPressTimer();
      isScrollingRef.current = true;
      return;
    }
    const touch = e.touches[0];
    touchStartPosRef.current = { x: touch.clientX, y: touch.clientY, time: Date.now() };
    isScrollingRef.current = false;
    isLongPressTriggeredRef.current = false;

    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
    }

    // 700ms long-press threshold with haptic vibration feedback
    longPressTimerRef.current = setTimeout(() => {
      if (!isScrollingRef.current) {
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
    if (isRecomposing) return;
    if (!touchStartPosRef.current || !longPressTimerRef.current) return;
    if (e.touches.length !== 1) {
      isScrollingRef.current = true;
      clearLongPressTimer();
      return;
    }
    const touch = e.touches[0];
    const dx = touch.clientX - touchStartPosRef.current.x;
    const dy = touch.clientY - touchStartPosRef.current.y;
    // Android touch slop: if finger moves > 15px, user is scrolling or dragging — cancel long press immediately
    if (Math.hypot(dx, dy) > 15) {
      isScrollingRef.current = true;
      clearLongPressTimer();
    }
  };

  const handleTouchEnd = () => {
    clearLongPressTimer();
  };

  const isInteractiveTarget = (target: EventTarget | null) => {
    if (!target || typeof (target as HTMLElement).closest !== 'function') return false;
    return Boolean((target as HTMLElement).closest('button, a, input, textarea, [contenteditable="true"]'));
  };

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isRecomposing || isInteractiveTarget(e.target)) return;
    // If long press already opened the menu, absorb the click event
    if (isLongPressTriggeredRef.current) {
      isLongPressTriggeredRef.current = false;
      return;
    }
    // If user was scrolling, ignore the synthetic click completely so scrolling never opens the menu!
    if (isScrollingRef.current) {
      isScrollingRef.current = false;
      return;
    }
    // Ignore click generated after dragging text selection handles
    const sel = typeof window !== 'undefined' ? window.getSelection() : null;
    if (sel && !sel.isCollapsed && sel.toString().length > 0) {
      return;
    }
    // Double-tap/click on mobile opens the menu cleanly without toggle flicker
    if (e.detail >= 2) {
      setShowMenu(true);
      return;
    }
    // Genuine tap on the message bubble: toggle the dropdown menu
    setShowMenu((prev) => !prev);
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    if (isRecomposing || isInteractiveTarget(e.target)) return;
    e.preventDefault();
    e.stopPropagation();
    // Android Chrome long-press or desktop right-click triggers contextmenu event natively
    if (!isScrollingRef.current) {
      isLongPressTriggeredRef.current = true;
      setShowMenu(true);
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        try { navigator.vibrate(35); } catch (_) { }
      }
    }
  };

  return (
    <div
      id={id ? `wa-msg-${id}` : undefined}
      data-msg-id={id}
      className="wa-message-bubble-wrapper"
      style={{
        ...styles.bubbleWrapper,
        justifyContent: isSelf ? 'flex-end' : 'flex-start',
      }}
    >
      <style>{`
        @keyframes waReplyFlashHighlight {
          0% {
            background-color: rgba(0, 168, 132, 0.35);
          }
          100% {
            background-color: transparent;
          }
        }
        .wa-message-bubble.wa-flash-highlight {
          animation: waReplyFlashHighlight 1.6s ease-out forwards;
        }
      `}</style>
      <div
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
          setShowMenu(true);
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
      >
        {/* Authentic WhatsApp Bubble Corner Tail */}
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

        {/* Internal Note Indicator */}
        {isInternal && (
          <div style={styles.internalNoteBadge}>
            🔒 Internal Note (Staff Only)
          </div>
        )}

        {/* Discarded Header Badge */}
        {isDiscarded && (
          <div style={styles.discardBadge}>
            <Ban size={11} color="#64748B" />
            <span>VOID / DISCARDED</span>
            {discardedBy && (
              <span style={{ fontWeight: 500, textTransform: 'none', marginLeft: '2px' }}>
                • by {discardedBy}
              </span>
            )}
          </div>
        )}

        {/* 3 Dots Menu Button in Top-Right Corner (hidden while editing/recomposing) */}
        {!isRecomposing && (
          <button
            type="button"
            aria-label="Message options"
            style={{
              ...styles.threeDotsBtn,
              opacity: 1,
              pointerEvents: 'auto',
              backgroundColor: showMenu ? 'rgba(0,0,0,0.08)' : 'transparent',
            }}
            onClick={(e) => {
              e.stopPropagation();
              setShowMenu((prev) => !prev);
            }}
            title="Message options"
          >
            <MoreVertical size={13} color="var(--color-icon-secondary, #54656F)" />
          </button>
        )}

        {/* Floating Context Action Menu & Backdrop */}
        {showMenu && (
          <>
            <div
              className="wa-message-menu-backdrop"
              style={styles.menuBackdrop}
              onClick={(e) => {
                e.stopPropagation();
                setShowMenu(false);
              }}
              onTouchStart={(e) => {
                e.stopPropagation();
                setShowMenu(false);
              }}
            />
            <div
              className="wa-message-context-menu"
              style={{
                ...styles.contextMenu,
                right: isSelf ? '4px' : 'auto',
                left: isSelf ? 'auto' : '4px',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Quick Emoji Reaction Bar */}
              {onReact && (
                <>
                  <div style={styles.menuReactionsRow}>
                    {['👍', '❤️', '😂', '😮', '😢', '🙏'].map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        style={styles.menuEmojiBtn}
                        onClick={(e) => {
                          e.stopPropagation();
                          setShowMenu(false);
                          onReact(id, emoji);
                        }}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                  <div style={styles.menuDivider} />
                </>
              )}

              {/* Reply */}
              {onReply && (
                <button
                  type="button"
                  style={styles.menuItem}
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowMenu(false);
                    onReply(props);
                  }}
                >
                  <CornerUpLeft size={15} color="var(--color-icon-secondary, #54656F)" />
                  <span>Reply</span>
                </button>
              )}

              {/* Copy */}
              <button
                type="button"
                style={styles.menuItem}
                onClick={handleCopy}
              >
                {copied ? <Check size={15} color="var(--color-primary-dark, #008069)" /> : <Copy size={15} color="var(--color-icon-secondary, #54656F)" />}
                <span style={{ color: copied ? 'var(--color-primary-dark, #008069)' : undefined, fontWeight: copied ? 600 : undefined }}>
                  {copied ? 'Copied to clipboard' : 'Copy'}
                </span>
              </button>

              {/* Share */}
              <button
                type="button"
                style={styles.menuItem}
                onClick={handleShare}
              >
                {sharedStatus !== 'idle' ? <Check size={15} color="var(--color-primary-dark, #008069)" /> : <Share2 size={15} color="var(--color-icon-secondary, #54656F)" />}
                <span style={{ color: sharedStatus !== 'idle' ? 'var(--color-primary-dark, #008069)' : undefined, fontWeight: sharedStatus !== 'idle' ? 600 : undefined }}>
                  {sharedStatus === 'shared' ? 'Shared!' : sharedStatus === 'copied_fallback' ? 'Copied link & text' : 'Share'}
                </span>
              </button>

              {/* Download (for media) */}
              {hasMedia && (
                <button
                  type="button"
                  style={styles.menuItem}
                  onClick={handleDownload}
                >
                  <Download size={15} color="var(--color-icon-secondary, #54656F)" />
                  <span>Download</span>
                </button>
              )}

              {/* Recompose */}
              {onRecompose && (
                <button
                  type="button"
                  style={styles.menuItem}
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowMenu(false);
                    onRecompose(props);
                  }}
                >
                  <RotateCcw size={15} color="var(--color-icon-secondary, #54656F)" />
                  <span>Recompose</span>
                </button>
              )}

              {/* Discard / Restore Message */}
              {onToggleDiscard && (canDiscard ?? (canDelete ?? true)) && (
                <button
                  type="button"
                  style={isDiscarded ? styles.menuItem : styles.menuItemDelete}
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowMenu(false);
                    onToggleDiscard(id, !isDiscarded);
                  }}
                  title={isDiscarded ? 'Restore message' : 'Discard message'}
                >
                  {isDiscarded ? (
                    <>
                      <RotateCcw size={15} color="var(--color-primary-dark, #008069)" />
                      <span style={styles.menuItemRestoreText}>Restore message</span>
                    </>
                  ) : (
                    <>
                      <Ban size={15} color="var(--color-danger, #EA4335)" />
                      <span style={styles.menuItemDeleteText}>Discard message</span>
                    </>
                  )}
                </button>
              )}

              {/* Delete Message */}
              {onDelete && (canDelete ?? true) && (
                <button
                  type="button"
                  style={styles.menuItemDelete}
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowMenu(false);
                    onDelete(id);
                  }}
                >
                  <Trash2 size={15} color="var(--color-danger, #EA4335)" />
                  <span style={styles.menuItemDeleteText}>Delete message</span>
                </button>
              )}
            </div>
          </>
        )}

        {/* Reaction Popover */}
        {showReactions && onReact && (
          <WhatsAppReactionsPopover
            isSelf={isSelf}
            onSelectReaction={(emoji) => onReact(id, emoji)}
            onClose={() => setShowReactions(false)}
          />
        )}

        {/* Sender Name */}
        {!isSelf && Boolean(senderName && senderName !== 'You' && senderName !== 'usr-self') && (
          <div
            style={{
              ...styles.senderHeader,
              color: getParticipantColor(senderId, senderName),
            }}
          >
            {senderName}
          </div>
        )}

        {/* Replying-To Quote Preview */}
        {replyTo && (
          <div
            className="wa-reply-quote"
            style={{
              ...styles.replyQuote,
              borderLeftColor: getParticipantColor(undefined, replyTo.senderName),
              paddingRight: replyTo.mediaUrl ? '4px' : '8px',
              cursor: 'pointer',
            }}
            onClick={(e) => {
              e.stopPropagation();
              const targetId = replyTo.messageId;
              if (onReplyQuoteClick && targetId) {
                onReplyQuoteClick(targetId);
              } else if (targetId) {
                const targetEl = document.getElementById(`wa-msg-${targetId}`) ||
                  document.querySelector(`[data-msg-id="${targetId}"]`) ||
                  document.getElementById(`msg-${targetId}`);
                if (targetEl) {
                  targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  const bubble = targetEl.classList.contains('wa-message-bubble')
                    ? targetEl
                    : targetEl.querySelector('.wa-message-bubble');
                  if (bubble) {
                    bubble.classList.remove('wa-flash-highlight');
                    void (bubble as HTMLElement).offsetWidth;
                    bubble.classList.add('wa-flash-highlight');
                  }
                }
              }
            }}
          >
            <div style={styles.replyContentWrapper}>
              <span
                style={{
                  ...styles.replySender,
                  color: getParticipantColor(undefined, replyTo.senderName),
                }}
              >
                {replyTo.senderName}
              </span>
              <span style={styles.replySnippet}>
                {replyTo.mediaUrl && !replyTo.snippet ? '📷 Photo' : replyTo.snippet}
              </span>
            </div>
            {replyTo.mediaUrl && (replyTo.mediaType?.startsWith('image') || !replyTo.mediaType || replyTo.mediaUrl.match(/\.(jpg|jpeg|png|webp|gif)/i)) && (
              <img
                src={replyImageSrc}
                alt="Reply photo"
                style={styles.replyThumbnail}
                loading="lazy"
                onError={(e) => {
                  const target = e.currentTarget;
                  const fallback = replyTo.mediaUrl ? resolveMediaUrl(replyTo.mediaUrl) : '';
                  if (fallback && target.src !== fallback) {
                    target.src = fallback;
                  }
                }}
              />
            )}
          </div>
        )}

        {/* 1. Multi-Photo Grid (2+ photos) OR Single Photo Thumbnail */}
        {detectedPhotos && detectedPhotos.length > 1 ? (
          <WhatsAppMultiPhotoGrid
            photos={detectedPhotos}
            caption={displayContent}
            isSelf={isSelf}
            onPhotoClick={(url, idx) => {
              if (onImageClick) {
                onImageClick(
                  url,
                  displayContent,
                  detectedPhotos.map((p) => ({ url: resolveMediaUrl(p), caption: displayContent }))
                );
              }
            }}
          />
        ) : detectedImageUrl ? (
          <div
            style={{
              ...styles.imageCardContainer,
              borderRadius: isSelf
                ? (displayContent ? '6px 0px 0px 0px' : '6px 0px 6px 6px')
                : (displayContent ? '0px 6px 0px 0px' : '0px 6px 6px 6px'),
            }}
            onClick={() => {
              if (onImageClick) {
                onImageClick(imageSrc || resolveMediaUrl(detectedImageUrl), displayContent);
              }
            }}
            title="Tap to preview photo"
          >
            <img
              src={imageSrc}
              alt="Photo preview"
              style={{
                ...styles.imageThumbnail,
                borderRadius: 'inherit',
              }}
              loading="lazy"
              onError={(e) => {
                const target = e.currentTarget;
                const fallback = resolveMediaUrl(detectedImageUrl);
                if (fallback && target.src !== fallback) {
                  target.src = fallback;
                }
              }}
            />
            {status === 'pending' ? (
              <div
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  backgroundColor: 'rgba(11, 20, 26, 0.65)',
                  borderRadius: '50%',
                  width: '38px',
                  height: '38px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
                  zIndex: 2,
                }}
                title="Sending photo..."
              >
                <Clock size={20} color="var(--color-surface, #ffffff)" />
              </div>
            ) : (
              <div style={styles.imageOverlayBadge}>
                <ZoomIn size={14} color="var(--color-surface, #ffffff)" />
              </div>
            )}
          </div>
        ) : null}

        {/* 2. Document Card */}
        {!detectedImageUrl && docAttachment && (
          <div
            style={styles.docCard}
            onClick={() => {
              if (docAttachment.url) {
                const fullUrl = resolveMediaUrl(docAttachment.url);
                window.open(fullUrl, '_blank', 'noopener,noreferrer');
              }
            }}
            title={docAttachment.url ? "Click to open document" : "Document"}
          >
            <div style={{ ...styles.docIconCircle, backgroundColor: getDocTheme(docAttachment.name).bg }}>
              <FileText size={20} color={getDocTheme(docAttachment.name).color} />
              <span style={{ ...styles.docBadgeText, color: getDocTheme(docAttachment.name).color }}>
                {getDocTheme(docAttachment.name).ext}
              </span>
            </div>
            <div style={{ flex: 1, minWidth: 0, paddingRight: '6px' }}>
              <div style={styles.docName} title={docAttachment.name}>
                {docAttachment.name}
              </div>
              <div style={styles.docSize}>
                {docAttachment.size ? `${docAttachment.size} • ` : ''}
                {getDocTheme(docAttachment.name).ext}
              </div>
            </div>
            {docAttachment.url && (
              <a
                href={resolveMediaUrl(docAttachment.url, { download: true })}
                target="_blank"
                rel="noopener noreferrer"
                download
                style={styles.docDownloadBtn}
                onClick={(e) => e.stopPropagation()}
                title="Download document"
              >
                <Download size={16} color="var(--color-icon-secondary, #54656F)" />
              </a>
            )}
          </div>
        )}

        {/* 3. Voice Note Card */}
        {!detectedImageUrl && !docAttachment && voiceAttachment && (
          <div style={{ margin: '2px 0' }}>
            {voiceAttachment.url ? (
              <WhatsAppAudioPlayer
                audioUrl={voiceAttachment.url}
                durationSeconds={voiceAttachment.duration}
                isSelf={isSelf}
              />
            ) : (
              <div style={styles.voiceCard}>
                <div style={styles.voicePlayBtn}>
                  <Play size={16} color="var(--color-surface, #ffffff)" fill="var(--color-surface, #ffffff)" style={{ marginLeft: '2px' }} />
                </div>
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '3px', margin: '0 8px' }}>
                  <div style={styles.voiceWaveBar1} />
                  <div style={styles.voiceWaveBar2} />
                  <div style={styles.voiceWaveBar3} />
                  <div style={styles.voiceWaveBar2} />
                  <div style={styles.voiceWaveBar1} />
                </div>
                <span style={styles.voiceLabel}>{voiceAttachment.name}</span>
              </div>
            )}
          </div>
        )}

        {/* Message Content Text */}
        {displayContent && (
          <div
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
                        <div
                          key={bIdx}
                          onClick={(e) => e.stopPropagation()}
                          onDoubleClick={(e) => e.stopPropagation()}
                          onContextMenu={(e) => e.stopPropagation()}
                          style={{ margin: '6px 0', width: '100%' }}
                        >
                          <ChatTableEditor
                            initialData={block.tableData}
                            mode="recompose"
                            isSelf={isSelf}
                            theme="whatsapp"
                            onSend={(updated) => onRecomposeSend && onRecomposeSend(props, updated)}
                            onCancel={onRecomposeCancel}
                          />
                        </div>
                      );
                    }
                    return (
                      <div key={bIdx} style={{ margin: '4px 0', width: '100%' }}>
                        <ChatTableView
                          data={block.tableData}
                          isSelf={isSelf}
                          theme="whatsapp"
                        />
                        {onRecompose && !isRecomposing && (
                          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '4px' }}>
                            <button
                              type="button"
                              onClick={() => onRecompose(props)}
                              style={styles.recomposeButton}
                              title="Recompose or edit this table"
                            >
                              <RotateCcw size={11} />
                              <span>Recompose</span>
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  }
                  return (
                    <div
                      key={bIdx}
                      style={{ marginBottom: '4px' }}
                      dangerouslySetInnerHTML={{ __html: parseFormattedText(block.content) }}
                    />
                  );
                })}
              </div>
            ) : isRecomposing ? (
              <InlineTextRecomposeEditor
                initialContent={displayContent}
                isSelf={isSelf}
                onSend={(updated, photos) => onRecomposeSend && onRecomposeSend(props, updated, photos)}
                onCancel={onRecomposeCancel}
              />
            ) : (
              <span
                style={{
                  color: isDiscarded ? '#64748B' : undefined,
                  textDecoration: isDiscarded ? 'line-through' : undefined,
                }}
                dangerouslySetInnerHTML={{ __html: parseFormattedText(displayContent) }}
              />
            )}
          </div>
        )}

        {/* Meta Line: Reply Count, Saved Status & Formatted Timestamp */}
        <MessageBubbleFooter
          message={props}
          effectiveReplyCount={effectiveReplyCount}
          trackReplyStatus={trackReplyStatus}
          isDiscarded={isDiscarded}
          isInternal={isInternal}
          hasReplyTo={Boolean(replyTo || props.replyToId)}
          compactMediaOverlay={Boolean(detectedImageUrl && !displayContent)}
          onReplyCountClick={onReplyCountClick}
        />

        {/* Reaction badge pill pinned to bottom */}
        {reactions.length > 0 && (
          <div style={{ ...styles.reactionPill, left: isSelf ? 'auto' : '8px', right: isSelf ? '8px' : 'auto' }}>
            {reactions.slice(0, 3).map((r, i) => (
              <span key={i}>{r}</span>
            ))}
            {reactions.length > 1 && (
              <span style={styles.reactionCount}>{reactions.length}</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

