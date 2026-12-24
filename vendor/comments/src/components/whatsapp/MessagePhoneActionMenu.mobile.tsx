import React from 'react';
import { createPortal } from 'react-dom';
import { Check, Copy, Share2, X } from 'lucide-react';
import { WhatsAppIcon } from './WhatsAppIcon';
import { styles } from './WhatsAppMessageBubble.styles';
import { menuStyles } from './MessageBubbleMenus.styles';
import { MessagePhoneActionMenuProps } from './MessagePhoneActionMenu.types';
import { getPreferredWhatsAppApp } from './shareUtils';

export const MessagePhoneActionMenuMobile: React.FC<MessagePhoneActionMenuProps> = ({
  activePhone,
  hasImage,
  hasMultipleImages,
  phoneCopied,
  onShareWhatsApp,
  onShareImages,
  onCopyPhone,
  onClose,
}) => {
  if (!activePhone) return null;
  const preferredApp = getPreferredWhatsAppApp();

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
          onClick={() => onShareWhatsApp(activePhone.normalized, 'auto')}
        >
          <WhatsAppIcon size={17} />
          <div>
            <span>Share on WhatsApp</span>
            <span style={menuStyles.phoneMenuSubtext}>
              {preferredApp === 'business'
                ? 'Opens preferred app (WhatsApp Business)'
                : preferredApp === 'messenger'
                  ? 'Opens preferred app (WhatsApp Messenger)'
                  : 'Opens chat with prefilled message'}
            </span>
          </div>
        </button>
        <button
          type="button"
          style={styles.menuItem}
          onClick={() => onShareWhatsApp(activePhone.normalized, 'business')}
        >
          <WhatsAppIcon size={17} />
          <div>
            <span>WhatsApp Business{preferredApp === 'business' ? ' (Preferred)' : ''}</span>
            <span style={menuStyles.phoneMenuSubtext}>Open directly in WhatsApp Business</span>
          </div>
        </button>
        <button
          type="button"
          style={styles.menuItem}
          onClick={() => onShareWhatsApp(activePhone.normalized, 'messenger')}
        >
          <WhatsAppIcon size={17} />
          <div>
            <span>WhatsApp Messenger{preferredApp === 'messenger' ? ' (Preferred)' : ''}</span>
            <span style={menuStyles.phoneMenuSubtext}>Open directly in WhatsApp Messenger</span>
          </div>
        </button>
        {hasImage && onShareImages && (
          <button
            type="button"
            style={styles.menuItem}
            onClick={onShareImages}
          >
            <Share2 size={17} color="var(--color-primary-dark, #008069)" />
            <div>
              <span>Share via WhatsApp / Share Images</span>
              <span style={menuStyles.phoneMenuSubtext}>
                {hasMultipleImages
                  ? 'Send text and all images together via device Share menu'
                  : 'Send text and image together via device Share menu'}
              </span>
            </div>
          </button>
        )}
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
