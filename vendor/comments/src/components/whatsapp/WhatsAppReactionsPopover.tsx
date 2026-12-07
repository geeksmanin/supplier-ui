import React from 'react';

export interface WhatsAppReactionsPopoverProps {
  onSelectReaction: (emoji: string) => void;
  onClose: () => void;
  isSelf?: boolean;
}

const EMOJIS = ['👍', '❤️', '😂', '😮', '😢', '🙏'];

export const WhatsAppReactionsPopover: React.FC<WhatsAppReactionsPopoverProps> = ({
  onSelectReaction,
  onClose,
  isSelf = false
}) => {
  return (
    <div
      style={{
        ...styles.popover,
        right: isSelf ? 0 : 'auto',
        left: isSelf ? 'auto' : 0
      }}
      onClick={(e) => e.stopPropagation()}
    >
      {EMOJIS.map((emoji) => (
        <button
          key={emoji}
          style={styles.emojiBtn}
          onClick={() => {
            onSelectReaction(emoji);
            onClose();
          }}
          type="button"
        >
          {emoji}
        </button>
      ))}
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  popover: {
    position: 'absolute',
    top: '-42px',
    backgroundColor: '#FFFFFF',
    borderRadius: '24px',
    boxShadow: '0 4px 14px rgba(11, 20, 26, 0.2)',
    padding: '4px 8px',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    zIndex: 100,
    animation: 'popIn 0.15s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
  },
  emojiBtn: {
    background: 'none',
    border: 'none',
    fontSize: '1.25rem',
    cursor: 'pointer',
    padding: '2px 4px',
    borderRadius: '50%',
    transition: 'transform 0.15s ease',
    lineHeight: 1
  }
};
