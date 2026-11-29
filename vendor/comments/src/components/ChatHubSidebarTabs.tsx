import React from 'react';
import { ChatChannel } from './ChatHub.types';
import { isNotificationChannel } from './ChatHubSidebar';

export interface ChatHubSidebarTabsProps {
  allowedTabs: ('direct' | 'groups' | 'directory' | 'notifications')[];
  activeTab: 'direct' | 'groups' | 'directory' | 'notifications';
  setActiveTab: (tab: 'direct' | 'groups' | 'directory' | 'notifications') => void;
  channels: ChatChannel[];
  enableParticipantSearch: boolean;
  staffCount: number;
}

export const ChatHubSidebarTabs: React.FC<ChatHubSidebarTabsProps> = ({
  allowedTabs,
  activeTab,
  setActiveTab,
  channels,
  enableParticipantSearch,
  staffCount
}) => {
  return (
    <div style={{ display: 'flex', borderBottom: '1px solid var(--border-color, lightgray)', backgroundColor: 'var(--bg-muted, white)' }}>
      {allowedTabs.includes('direct') && (
        <button
          onClick={() => setActiveTab('direct')}
          style={{
            flex: 1,
            padding: '0.75rem 0.25rem',
            border: 'none',
            borderBottom: activeTab === 'direct' ? '2.5px solid var(--primary, blue)' : '2.5px solid transparent',
            backgroundColor: activeTab === 'direct' ? 'var(--card-bg, white)' : 'transparent',
            color: activeTab === 'direct' ? 'var(--primary, blue)' : 'var(--text-secondary, gray)',
            fontWeight: activeTab === 'direct' ? 700 : 600,
            fontSize: '0.78rem',
            cursor: 'pointer'
          }}
        >
          Direct ({channels.filter(c => !c.isGroup && !isNotificationChannel(c)).length})
        </button>
      )}
      {allowedTabs.includes('groups') && (
        <button
          onClick={() => setActiveTab('groups')}
          style={{
            flex: 1,
            padding: '0.75rem 0.25rem',
            border: 'none',
            borderBottom: activeTab === 'groups' ? '2.5px solid var(--primary, blue)' : '2.5px solid transparent',
            backgroundColor: activeTab === 'groups' ? 'var(--card-bg, white)' : 'transparent',
            color: activeTab === 'groups' ? 'var(--primary, blue)' : 'var(--text-secondary, gray)',
            fontWeight: activeTab === 'groups' ? 700 : 600,
            fontSize: '0.78rem',
            cursor: 'pointer'
          }}
        >
          Groups ({channels.filter(c => c.isGroup && !isNotificationChannel(c)).length})
        </button>
      )}
      {allowedTabs.includes('notifications') && (
        <button
          onClick={() => setActiveTab('notifications')}
          style={{
            flex: 1,
            padding: '0.75rem 0.25rem',
            border: 'none',
            borderBottom: activeTab === 'notifications' ? '2.5px solid var(--primary, blue)' : '2.5px solid transparent',
            backgroundColor: activeTab === 'notifications' ? 'var(--card-bg, white)' : 'transparent',
            color: activeTab === 'notifications' ? 'var(--primary, blue)' : 'var(--text-secondary, gray)',
            fontWeight: activeTab === 'notifications' ? 700 : 600,
            fontSize: '0.78rem',
            cursor: 'pointer'
          }}
        >
          Notifications ({channels.filter(isNotificationChannel).length})
        </button>
      )}
      {allowedTabs.includes('directory') && enableParticipantSearch && (
        <button
          onClick={() => setActiveTab('directory')}
          style={{
            flex: 1,
            padding: '0.75rem 0.25rem',
            border: 'none',
            borderBottom: activeTab === 'directory' ? '2.5px solid var(--primary, blue)' : '2.5px solid transparent',
            backgroundColor: activeTab === 'directory' ? 'var(--card-bg, white)' : 'transparent',
            color: activeTab === 'directory' ? 'var(--primary, blue)' : 'var(--text-secondary, gray)',
            fontWeight: activeTab === 'directory' ? 700 : 600,
            fontSize: '0.78rem',
            cursor: 'pointer'
          }}
        >
          Directory ({staffCount})
        </button>
      )}
    </div>
  );
};

