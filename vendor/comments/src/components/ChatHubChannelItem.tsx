import React from 'react';
import { Hash } from 'lucide-react';
import { ChatChannel } from './ChatHub.types';
import { getInitials, getPastelColor } from './ChatHubSidebar';

export interface ChatHubChannelItemProps {
  channel: ChatChannel;
  isActive: boolean;
  onClick: () => void;
}

export const ChatHubChannelItem: React.FC<ChatHubChannelItemProps> = ({
  channel,
  isActive,
  onClick
}) => {
  const initials = getInitials(channel.name);
  const colors = getPastelColor(channel.name);

  return (
    <div
      onClick={onClick}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        padding: '0.75rem 1rem',
        cursor: 'pointer',
        borderRadius: '0.5rem',
        backgroundColor: isActive ? 'rgba(26, 86, 219, 0.06)' : 'transparent',
        borderLeft: isActive ? '3px solid var(--primary, blue)' : '3px solid transparent',
        marginBottom: '4px'
      }}
    >
      <div style={{
        width: '38px', height: '38px', borderRadius: '50%',
        backgroundColor: colors.bg,
        color: colors.text, display: 'flex', alignItems: 'center',
        justifyContent: 'center', fontWeight: 800, fontSize: '0.85rem', flexShrink: 0
      }}>
        {channel.isGroup ? <Hash size={16} /> : initials}
      </div>

      <div style={{ flex: 1, overflow: 'hidden' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.875rem', fontWeight: isActive ? 800 : 600, color: 'var(--text-primary, black)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
            {channel.name}
          </span>
          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted, gray)' }}>{channel.lastMessageTime}</span>
        </div>
        <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary, gray)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', marginTop: '3px' }}>
          {channel.lastMessage}
        </div>
      </div>

      {channel.unreadCount ? (
        <span style={{ backgroundColor: 'var(--primary, blue)', color: 'white', fontSize: '0.7rem', fontWeight: 700, borderRadius: '50%', minWidth: '16px', height: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2px' }}>
          {channel.unreadCount}
        </span>
      ) : null}
    </div>
  );
};

