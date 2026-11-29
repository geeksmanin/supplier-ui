import React from 'react';
import { RefreshCw } from 'lucide-react';
import { ChatChannel } from './ChatPanel.types';

export interface ChatPanelHeaderDesktopProps {
  selectedChannel: ChatChannel;
  refreshComments: () => void;
}

export const ChatPanelHeaderDesktop: React.FC<ChatPanelHeaderDesktopProps> = ({
  selectedChannel,
  refreshComments
}) => {
  return (
    <div style={{
      padding: '1.25rem 1.5rem',
      borderBottom: '1px solid var(--border-color, lightgray)',
      backgroundColor: 'var(--card-bg, white)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexShrink: 0
    }} className="desktop-chat-header">
      <div style={{ display: 'flex', flexDirection: 'column', textAlign: 'left' }}>
        <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 900, color: 'var(--text-primary, black)' }}>
          {selectedChannel.owner_name || 'Support Chat'}
        </h3>
        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary, gray)', fontWeight: 600, marginTop: '0.1rem' }}>
          Customer: {selectedChannel.created_by?.name || 'Customer User'}
          {selectedChannel.created_by?.email ? ` (${selectedChannel.created_by.email})` : ''}
        </span>
      </div>
      <button
        type="button"
        onClick={refreshComments}
        style={{
          background: 'none',
          border: 'none',
          color: 'var(--text-secondary, gray)',
          cursor: 'pointer',
          padding: '0.5rem',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          outline: 'none'
        }}
        title="Refresh Messages"
      >
        <RefreshCw size={18} />
      </button>
    </div>
  );
};

