import React from 'react';
import { CheckCircle2, Clock, AlertCircle, CornerUpLeft, RotateCw } from 'lucide-react';
import { WhatsAppMessageProps } from './WhatsAppMessageBubble.types';
import { resolveMessageTimeLabel } from './messageBubbleHelpers';

interface MessageBubbleFooterProps {
  message: WhatsAppMessageProps;
  effectiveReplyCount: number;
  trackReplyStatus: boolean;
  isDiscarded: boolean;
  isInternal: boolean;
  hasReplyTo?: boolean;
  compactMediaOverlay?: boolean;
  onReplyCountClick?: (msgId: string) => void;
}

export const MessageBubbleFooter: React.FC<MessageBubbleFooterProps> = ({
  message,
  effectiveReplyCount,
  trackReplyStatus,
  isDiscarded,
  isInternal,
  compactMediaOverlay = false,
  onReplyCountClick,
}) => {
  const { id, status = 'sent', canRetry = false, onRetry } = message;
  const formattedTime = resolveMessageTimeLabel(message);

  const showRepliedPill = !isDiscarded && !isInternal && effectiveReplyCount > 0;
  const showPendingPill = !isDiscarded && !isInternal && trackReplyStatus && effectiveReplyCount === 0;

  const renderRetryButton = (isError: boolean) => {
    if (!onRetry || !id) return null;
    return (
      <button
        type="button"
        className="wa-message-retry-btn"
        data-msg-id={id}
        onClick={(e) => {
          e.stopPropagation();
          onRetry(id);
        }}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '3px',
          marginLeft: '4px',
          padding: '1px 6px',
          borderRadius: '9999px',
          border: `1px solid ${
            isError
              ? 'var(--color-danger-border, #FCA5A5)'
              : 'var(--color-warning-border, #FCD34D)'
          }`,
          backgroundColor: 'var(--color-surface, #FFFFFF)',
          color: isError
            ? 'var(--color-danger, #DC2626)'
            : 'var(--color-warning-text, #92400E)',
          fontSize: '0.62rem',
          fontWeight: 700,
          cursor: 'pointer',
          lineHeight: 1.2,
        }}
        title="Retry sending message"
      >
        <RotateCw size={10} />
        <span>Retry</span>
      </button>
    );
  };

  const renderSavedBadge = () => {
    if (status === 'pending') {
      return (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '3px',
            color: 'var(--color-text-muted, #667781)',
            fontSize: '0.64rem',
            fontWeight: 600,
          }}
          title="Sending to server…"
        >
          <Clock size={11} />
          <span>Sending…</span>
          {canRetry && renderRetryButton(false)}
        </span>
      );
    }

    if (status === 'failed' || status === 'error') {
      return (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '3px',
            color: 'var(--color-danger, #DC2626)',
            backgroundColor: 'rgba(220, 38, 38, 0.1)',
            padding: '1px 6px',
            borderRadius: '9999px',
            fontSize: '0.64rem',
            fontWeight: 700,
          }}
          title="Not saved to server"
        >
          <AlertCircle size={11} />
          <span>Not saved</span>
          {renderRetryButton(true)}
        </span>
      );
    }

    return (
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '3px',
          color: 'var(--color-success-dark, #15803D)',
          backgroundColor: 'rgba(22, 163, 74, 0.1)',
          padding: '1px 6px',
          borderRadius: '9999px',
          fontSize: '0.64rem',
          fontWeight: 700,
        }}
        title="Saved"
      >
        <CheckCircle2 size={11} />
        <span>Saved</span>
      </span>
    );
  };

  return (
    <div
      className="wa-message-footer"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: showRepliedPill || showPendingPill ? 'space-between' : 'flex-end',
        flexWrap: 'wrap',
        gap: '6px',
        marginTop: '4px',
        paddingRight: compactMediaOverlay ? '4px' : undefined,
        width: '100%',
        lineHeight: 1.1,
      }}
    >
      {(showRepliedPill || showPendingPill) && (
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
          {showRepliedPill && (
            <button
              type="button"
              className="wa-reply-count-pill wa-reply-count-pill--replied"
              onClick={(e) => {
                e.stopPropagation();
                if (id && onReplyCountClick) {
                  onReplyCountClick(id);
                }
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '3px',
                border: '1px solid #93C5FD',
                backgroundColor: '#DBEAFE',
                color: '#1D4ED8',
                borderRadius: '9999px',
                padding: '2px 7px',
                fontSize: '0.66rem',
                fontWeight: 700,
                cursor: onReplyCountClick ? 'pointer' : 'default',
                lineHeight: 1.1,
              }}
              title="Jump to reply"
            >
              <CornerUpLeft size={10} />
              <span>{effectiveReplyCount} {effectiveReplyCount === 1 ? 'reply' : 'replies'}</span>
            </button>
          )}
          {showPendingPill && (
            <span
              className="wa-reply-count-pill wa-reply-count-pill--pending"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                border: '1px solid #FCA5A5',
                backgroundColor: '#FEE2E2',
                color: '#B91C1C',
                borderRadius: '9999px',
                padding: '2px 7px',
                fontSize: '0.66rem',
                fontWeight: 700,
                lineHeight: 1.1,
              }}
              title="No replies yet"
            >
              <span>Pending ·</span>
              <span style={{ color: '#1D4ED8' }}>0 replies</span>
            </span>
          )}
        </div>
      )}

      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '5px',
          marginLeft: 'auto',
        }}
      >
        {renderSavedBadge()}
        {formattedTime && (
          <span
            className="wa-message-timestamp"
            style={{
              fontSize: '0.67rem',
              color: 'var(--color-text-muted, #667781)',
              fontWeight: 500,
              whiteSpace: 'nowrap',
            }}
          >
            {formattedTime}
          </span>
        )}
      </div>
    </div>
  );
};
