import React from 'react';
import { createPortal } from 'react-dom';
import { Check, Copy, MessageCircle, X } from 'lucide-react';
import { styles } from './WhatsAppMessageBubble.styles';
import { menuStyles } from './MessageBubbleMenus.styles';
import { MessagePhoneActionMenuProps } from './MessagePhoneActionMenu.types';

export const MessagePhoneActionMenuMobile: React.FC<MessagePhoneActionMenuProps> = ({
  activePhone,
  hasImage,
  phoneCopied,
  onShareWhatsApp,
  onCopyPhone,
  onClose,
}) => {
  if (!activePhone) return null;

  const content = (
    <>
      <div
        style={menuStyles.phoneSheetBackdrop}
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
        onTouchStart={(e) => {
          e.stopPropagation();
          onClose();
        }}
      />
      <div
        className="wa-phone-action-menu"
        style={menuStyles.phoneActionSheet}
        onClick={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
      >
        <div style={menuStyles.phoneSheetHandle} />
        <div style={menuStyles.phoneMenuHeader}>
          <span>{activePhone.display}</span>
          <button
            type="button"
            aria-label="Close phone menu"
            onClick={onClose}
            style={{ ...styles.actionBtn, float: 'right', padding: '2px' }}
          >
            <X size={15} color="var(--color-icon-secondary, #54656F)" />
          </button>
        </div>
        <div style={styles.menuDivider} />
        <button
          type="button"
          style={styles.menuItem}
          onClick={() => onShareWhatsApp(activePhone.normalized)}
        >
          <MessageCircle size={17} color="var(--color-primary-dark, #008069)" />
          <div>
            <span>Share on WhatsApp</span>
            <span style={menuStyles.phoneMenuSubtext}>
              {hasImage ? 'Prefills message text (attach photo or use Share for files)' : 'Opens chat with prefilled message'}
            </span>
          </div>
        </button>
        <button
          type="button"
          style={styles.menuItem}
          onClick={() => onCopyPhone(activePhone.display)}
        >
          {phoneCopied ? (
            <Check size={17} color="var(--color-primary-dark, #008069)" />
          ) : (
            <Copy size={17} color="var(--color-icon-secondary, #54656F)" />
          )}
          <span>{phoneCopied ? 'Copied phone number' : 'Copy phone number'}</span>
        </button>
      </div>
    </>
  );

  return typeof document !== 'undefined' ? createPortal(content, document.body) : content;
};
