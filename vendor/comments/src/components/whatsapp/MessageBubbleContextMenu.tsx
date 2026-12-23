import React from 'react';
import {
  Check,
  CornerUpLeft,
  Forward,
  RotateCcw,
  Download,
  Copy,
  Share2,
  Trash2,
  Ban,
} from 'lucide-react';
import { WhatsAppIcon } from './WhatsAppIcon';
import { styles } from './WhatsAppMessageBubble.styles';
import { menuStyles } from './MessageBubbleMenus.styles';
import { WhatsAppMessageProps } from './WhatsAppMessageBubble.types';
import { ParsedPhoneNumber } from '../../utils/phoneUtils';
import { WhatsAppTarget, getPreferredWhatsAppApp } from './shareUtils';

export interface MessageBubbleContextMenuProps {
  message: WhatsAppMessageProps;
  hasMedia: boolean;
  copied: boolean;
  sharedStatus: 'idle' | 'shared' | 'copied_fallback';
  detectedPhoneNumbers: ParsedPhoneNumber[];
  isMobile?: boolean;
  onClose: () => void;
  onCopy: (e?: React.MouseEvent) => void;
  onShare: (e?: React.MouseEvent) => void;
  onShareOnWhatsApp: (phone?: string, target?: WhatsAppTarget) => void;
  onOpenShareDrawer?: () => void;
  onDownload: (e?: React.MouseEvent) => void;
}

const QUICK_EMOJIS = ['👍', '❤️', '😂', '😮', '😢', '🙏'];

export const MessageBubbleContextMenu: React.FC<MessageBubbleContextMenuProps> = ({
  message,
  hasMedia,
  copied,
  sharedStatus,
  detectedPhoneNumbers,
  isMobile = false,
  onClose,
  onCopy,
  onShare,
  onShareOnWhatsApp,
  onOpenShareDrawer,
  onDownload,
}) => {
  const { id, isSelf, isDiscarded, canDiscard, canDelete, onReact, onReply, onForward, onRecompose, onToggleDiscard, onDelete } = message;
  const shareLabel = sharedStatus === 'shared'
    ? 'Shared!'
    : sharedStatus === 'copied_fallback'
      ? 'Copied link & text'
      : hasMedia
        ? 'Share via Apps / Images'
        : 'Share';
  const preferredApp = isMobile ? getPreferredWhatsAppApp() : null;

  return (
    <>
      <div
        className={isMobile ? 'wa-message-menu-backdrop' : undefined}
        style={styles.menuBackdrop}
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
        onTouchStart={isMobile ? (e) => {
          e.stopPropagation();
          onClose();
        } : undefined}
      />
      <div
        className={isMobile ? 'wa-message-context-menu' : undefined}
        style={{
          ...styles.contextMenu,
          right: isSelf ? '4px' : 'auto',
          left: isSelf ? 'auto' : '4px',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {onReact && (
          <>
            <div style={styles.menuReactionsRow}>
              {QUICK_EMOJIS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  style={styles.menuEmojiBtn}
                  onClick={(e) => {
                    e.stopPropagation();
                    onClose();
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

        {onReply && (
          <button
            type="button"
            style={styles.menuItem}
            onClick={(e) => {
              e.stopPropagation();
              onClose();
              onReply(message);
            }}
          >
            <CornerUpLeft size={15} color="var(--color-icon-secondary, #54656F)" />
            <span>Reply</span>
          </button>
        )}

        {onForward && !isDiscarded && (
          <button
            type="button"
            style={styles.menuItem}
            onClick={(e) => {
              e.stopPropagation();
              onClose();
              onForward(message);
            }}
          >
            <Forward size={15} color="var(--color-icon-secondary, #54656F)" />
            <span>Forward</span>
          </button>
        )}

        <button type="button" style={styles.menuItem} onClick={onCopy}>
          {copied ? <Check size={15} color="var(--color-primary-dark, #008069)" /> : <Copy size={15} color="var(--color-icon-secondary, #54656F)" />}
          <span style={copied ? styles.menuItemRestoreText : undefined}>
            {copied ? 'Copied to clipboard' : 'Copy'}
          </span>
        </button>

        {isMobile && onOpenShareDrawer ? (
          <button
            type="button"
            style={styles.menuItem}
            onClick={(e) => {
              e.stopPropagation();
              onClose();
              onOpenShareDrawer();
            }}
          >
            <Share2 size={15} color="var(--color-primary-dark, #008069)" />
            <span>Share...</span>
          </button>
        ) : (
          <>
            <button type="button" style={styles.menuItem} onClick={onShare}>
              {sharedStatus !== 'idle' ? <Check size={15} color="var(--color-primary-dark, #008069)" /> : <Share2 size={15} color="var(--color-icon-secondary, #54656F)" />}
              <span style={sharedStatus !== 'idle' ? styles.menuItemRestoreText : undefined}>
                {shareLabel}
              </span>
            </button>

            {detectedPhoneNumbers.length <= 1 ? (
              isMobile ? (
            <>
              <button
                type="button"
                style={styles.menuItem}
                onClick={(e) => {
                  e.stopPropagation();
                  onShareOnWhatsApp(detectedPhoneNumbers[0]?.normalized, 'auto');
                }}
              >
                <WhatsAppIcon size={15} />
                <span>
                  {detectedPhoneNumbers.length === 1
                    ? `Share on WhatsApp (${detectedPhoneNumbers[0].display})`
                    : 'Share on WhatsApp'}
                </span>
              </button>
              <button
                type="button"
                style={styles.menuItem}
                onClick={(e) => {
                  e.stopPropagation();
                  onShareOnWhatsApp(detectedPhoneNumbers[0]?.normalized, 'business');
                }}
              >
                <WhatsAppIcon size={15} />
                <span>
                  {detectedPhoneNumbers.length === 1
                    ? `WhatsApp Business (${detectedPhoneNumbers[0].display})`
                    : `WhatsApp Business${preferredApp === 'business' ? ' (Preferred)' : ''}`}
                </span>
              </button>
              <button
                type="button"
                style={styles.menuItem}
                onClick={(e) => {
                  e.stopPropagation();
                  onShareOnWhatsApp(detectedPhoneNumbers[0]?.normalized, 'messenger');
                }}
              >
                <WhatsAppIcon size={15} />
                <span>
                  {detectedPhoneNumbers.length === 1
                    ? `WhatsApp Messenger (${detectedPhoneNumbers[0].display})`
                    : `WhatsApp Messenger${preferredApp === 'messenger' ? ' (Preferred)' : ''}`}
                </span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                style={styles.menuItem}
                onClick={(e) => {
                  e.stopPropagation();
                  onShareOnWhatsApp(detectedPhoneNumbers[0]?.normalized, 'desktop');
                }}
              >
                <WhatsAppIcon size={15} />
                <span>
                  {detectedPhoneNumbers.length === 1
                    ? `WhatsApp Desktop (${detectedPhoneNumbers[0].display})`
                    : 'WhatsApp Desktop'}
                </span>
              </button>
              <button
                type="button"
                style={styles.menuItem}
                onClick={(e) => {
                  e.stopPropagation();
                  onShareOnWhatsApp(detectedPhoneNumbers[0]?.normalized, 'web');
                }}
              >
                <WhatsAppIcon size={15} />
                <span>
                  {detectedPhoneNumbers.length === 1
                    ? `WhatsApp Web (${detectedPhoneNumbers[0].display})`
                    : 'WhatsApp Web'}
                </span>
              </button>
            </>
          )
        ) : (
          <>
            <div style={menuStyles.phonePillSectionLabel}>Share on WhatsApp</div>
            {detectedPhoneNumbers.map((p) => (
              <button
                key={p.normalized}
                type="button"
                style={styles.menuItem}
                onClick={(e) => {
                  e.stopPropagation();
                  onShareOnWhatsApp(p.normalized);
                }}
              >
                <WhatsAppIcon size={14} />
                <span>{p.display}</span>
              </button>
            ))}
          </>
        )}
          </>
        )}

        {hasMedia && (
          <button type="button" style={styles.menuItem} onClick={onDownload}>
            <Download size={15} color="var(--color-icon-secondary, #54656F)" />
            <span>Download</span>
          </button>
        )}

        {onRecompose && (
          <button
            type="button"
            style={styles.menuItem}
            onClick={(e) => {
              e.stopPropagation();
              onClose();
              onRecompose(message);
            }}
          >
            <RotateCcw size={15} color="var(--color-icon-secondary, #54656F)" />
            <span>Recompose</span>
          </button>
        )}

        {onToggleDiscard && (canDiscard ?? (canDelete ?? true)) && (
          <button
            type="button"
            style={isDiscarded ? styles.menuItem : styles.menuItemDelete}
            onClick={(e) => {
              e.stopPropagation();
              onClose();
              onToggleDiscard(id, !isDiscarded);
            }}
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

        {onDelete && (canDelete ?? true) && (
          <button
            type="button"
            style={styles.menuItemDelete}
            onClick={(e) => {
              e.stopPropagation();
              onClose();
              onDelete(id);
            }}
          >
            <Trash2 size={15} color="var(--color-danger, #EA4335)" />
            <span style={styles.menuItemDeleteText}>Delete message</span>
          </button>
        )}
      </div>
    </>
  );
};
