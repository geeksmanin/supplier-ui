import React from 'react';
import { MoreVertical, Copy, Edit3 } from 'lucide-react';
import { ChatTheme, ChatMessage } from './ChatPanel.types';

export interface ChatMessageMenuProps {
  msg: ChatMessage;
  isSelf: boolean;
  activeTheme: ChatTheme;
  hoveredMsgId: string | null;
  activeMenuMsgId: string | null;
  setActiveMenuMsgId: React.Dispatch<React.SetStateAction<string | null>>;
  copiedMsgId: string | null;
  handleCopyMessage: (content: string, id: string) => void;
  handleRecompose: (msg: ChatMessage) => void;
}

export type ChatMessageMenuDesktopProps = ChatMessageMenuProps;

export const ChatMessageMenu: React.FC<ChatMessageMenuProps> = ({
  msg,
  isSelf,
  activeTheme,
  hoveredMsgId,
  activeMenuMsgId,
  setActiveMenuMsgId,
  copiedMsgId,
  handleCopyMessage,
  handleRecompose
}) => {
  const isMenuVisible = hoveredMsgId === msg.id || activeMenuMsgId === msg.id;

  return (
    <div
      style={{
        position: 'absolute',
        top: '4px',
        right: '4px',
        opacity: isMenuVisible ? 1 : 0,
        transition: 'opacity 0.15s cubic-bezier(0.25, 1, 0.5, 1)',
        pointerEvents: isMenuVisible ? 'auto' : 'none',
        zIndex: 10
      }}
    >
      {copiedMsgId === msg.id && (
        <span style={{
          position: 'absolute',
          bottom: 'calc(100% + 4px)',
          right: 0,
          backgroundColor: 'var(--text-primary, black)',
          color: 'white',
          fontSize: '0.68rem',
          fontWeight: 700,
          padding: '3px 8px',
          borderRadius: '6px',
          boxShadow: '0 4px 10px rgba(0,0,0,0.15)',
          zIndex: 30,
          whiteSpace: 'nowrap'
        }}>
          ✓ Copied!
        </span>
      )}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setActiveMenuMsgId(prev => (prev === msg.id ? null : msg.id));
        }}
        style={{
          background: activeMenuMsgId === msg.id ? 'rgba(0, 0, 0, 0.12)' : 'rgba(0, 0, 0, 0.06)',
          border: 'none',
          color: isSelf ? activeTheme.bubbleSelfText : 'var(--text-secondary, gray)',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '24px',
          height: '24px',
          borderRadius: '50%',
          flexShrink: 0
        }}
        title="Message options"
      >
        <MoreVertical size={13} />
      </button>

      {activeMenuMsgId === msg.id && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            position: 'absolute',
            top: 'calc(100% + 4px)',
            right: 0,
            backgroundColor: 'var(--card-bg, white)',
            border: '1px solid var(--border-color, lightgray)',
            borderRadius: '10px',
            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.15)',
            padding: '0.35rem',
            zIndex: 200,
            minWidth: '130px',
            display: 'flex',
            flexDirection: 'column',
            gap: '2px'
          }}
        >
          <button
            type="button"
            onClick={() => handleCopyMessage(msg.content, msg.id)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              width: '100%',
              padding: '0.45rem 0.6rem',
              border: 'none',
              background: 'transparent',
              borderRadius: '6px',
              color: 'var(--text-primary, black)',
              fontSize: '0.78rem',
              fontWeight: 600,
              cursor: 'pointer',
              textAlign: 'left'
            }}
          >
            <Copy size={13} color="var(--text-secondary, gray)" />
            <span>Copy</span>
          </button>

          <button
            type="button"
            onClick={() => handleRecompose(msg)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              width: '100%',
              padding: '0.45rem 0.6rem',
              border: 'none',
              background: 'transparent',
              borderRadius: '6px',
              color: 'var(--text-primary, black)',
              fontSize: '0.78rem',
              fontWeight: 600,
              cursor: 'pointer',
              textAlign: 'left'
            }}
          >
            <Edit3 size={13} color="var(--text-secondary, gray)" />
            <span>Recompose</span>
          </button>
        </div>
      )}
    </div>
  );
};

export const ChatMessageMenuDesktop = ChatMessageMenu;

