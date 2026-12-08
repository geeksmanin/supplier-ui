import React from 'react';
import { createPortal } from 'react-dom';
import { Check, Copy, MessageCircle, X } from 'lucide-react';
import { styles } from './WhatsAppMessageBubble.styles';
import { menuStyles } from './MessageBubbleMenus.styles';
import { MessagePhoneActionMenuProps } from './MessagePhoneActionMenu.types';

export const MessagePhoneActionMenuDesktop: React.FC<MessagePhoneActionMenuProps> = ({
  activePhone,
  hasImage,
  hasMultipleImages,
  phoneCopied,
  onShareWhatsApp,
  onCopyPhone,
  onClose,
}) => {
  if (!activePhone) return null;

  const viewportW = typeof window !== 'undefined' ? window.innerWidth : 1024;
  const viewportH = typeof window !== 'undefined' ? window.innerHeight : 768;
  const clampedLeft = Math.max(12, Math.min(activePhone.anchorX, viewportW - 292));
  const clampedTop = Math.max(12, Math.min(activePhone.anchorY + 8, viewportH - 160));

  const mediaHint = hasMultipleImages
    ? 'Text + 1st image copied for paste'
    : hasImage
      ? 'Message text + image copied for paste'
      : 'Message text prefilled';

  const content = (
    <>
      <div
        style={styles.menuBackdrop}
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
      />
      <div
        className="wa-phone-action-menu"
        style={{
          ...menuStyles.phoneActionPopover,
          left: `${clampedLeft}px`,
          top: `${clampedTop}px`,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={menuStyles.phoneMenuHeader}>
          <span>{activePhone.display}</span>
          <button
            type="button"
            aria-label="Close phone menu"
            onClick={onClose}
            style={{ ...styles.actionBtn, float: 'right', padding: '1px' }}
          >
            <X size={13} color="var(--color-icon-secondary, #54656F)" />
          </button>
        </div>
        <div style={styles.menuDivider} />
        <button
          type="button"
          style={styles.menuItem}
          onClick={() => onShareWhatsApp(activePhone.normalized, 'desktop')}
        >
          <MessageCircle size={15} color="var(--color-primary-dark, #008069)" />
          <div>
            <span>WhatsApp Desktop</span>
            <span style={menuStyles.phoneMenuSubtext}>{mediaHint}</span>
          </div>
        </button>
        <button
          type="button"
          style={styles.menuItem}
          onClick={() => onShareWhatsApp(activePhone.normalized, 'web')}
        >
          <MessageCircle size={15} color="var(--color-primary-dark, #008069)" />
          <div>
            <span>WhatsApp Web</span>
            <span style={menuStyles.phoneMenuSubtext}>{mediaHint}</span>
          </div>
        </button>
        <button
          type="button"
          style={styles.menuItem}
          onClick={() => onCopyPhone(activePhone.display)}
        >
          {phoneCopied ? (
            <Check size={15} color="var(--color-primary-dark, #008069)" />
          ) : (
            <Copy size={15} color="var(--color-icon-secondary, #54656F)" />
          )}
          <span>{phoneCopied ? 'Copied phone number' : 'Copy phone number'}</span>
        </button>
      </div>
    </>
  );

  return typeof document !== 'undefined' ? createPortal(content, document.body) : content;
};
