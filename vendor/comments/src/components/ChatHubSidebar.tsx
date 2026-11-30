import React from 'react';
import { Search, Plus, Trash2, Eraser, RefreshCw, X } from 'lucide-react';
import { ChatChannel, StaffMember } from './ChatHub.types';
import { ChatHubChannelItem } from './ChatHubChannelItem';
import { ChatHubDirectoryItem } from './ChatHubDirectoryItem';
import { ChatHubSidebarTabs } from './ChatHubSidebarTabs';

export interface ChatHubSidebarProps {
  sseActive: boolean;
  fetchRooms: () => void;
  fetchMessages: () => void;
  activeChannelId: string;
  isAdmin: boolean;
  showAdminMenu: boolean;
  setShowAdminMenu: React.Dispatch<React.SetStateAction<boolean>>;
  setAdminActionModal: (action: 'clear_all' | 'delete_all' | null) => void;
  enableGroupCreation: boolean;
  setShowCreateGroupModal: (show: boolean) => void;
  allowedTabs: ('direct' | 'groups' | 'directory' | 'notifications')[];
  activeTab: 'direct' | 'groups' | 'directory' | 'notifications';
  setActiveTab: (tab: 'direct' | 'groups' | 'directory' | 'notifications') => void;
  channels: ChatChannel[];
  enableParticipantSearch: boolean;
  staffList: StaffMember[];
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  sortedChannels: ChatChannel[];
  handleSelectChannel: (channelId: string) => void;
  directorySearchResults: StaffMember[];
  filteredStaffList: StaffMember[];
  chatError: string | null;
  setChatError: (err: string | null) => void;
  startingChatWith: string | null;
  handleStartDirectChat: (staff: StaffMember) => void;
}

export const getInitials = (name: string) => {
  return name.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase() || 'U';
};

export const getPastelColor = (name: string) => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const h = Math.abs(hash % 360);
  return {
    bg: `hsl(${h}, 70%, 94%)`,
    text: `hsl(${h}, 60%, 25%)`
  };
};

export const isNotificationChannel = (c: ChatChannel) => {
  const nameLower = c.name.toLowerCase();
  return nameLower.includes('notification') || nameLower.includes('system') || nameLower.includes('alert') || (c as any).isNotification === true;
};

export const ChatHubSidebar: React.FC<ChatHubSidebarProps> = ({
  sseActive,
  fetchRooms,
  fetchMessages,
  activeChannelId,
  isAdmin,
  showAdminMenu,
  setShowAdminMenu,
  setAdminActionModal,
  enableGroupCreation,
  setShowCreateGroupModal,
  allowedTabs,
  activeTab,
  setActiveTab,
  channels,
  enableParticipantSearch,
  staffList,
  searchQuery,
  setSearchQuery,
  sortedChannels,
  handleSelectChannel,
  directorySearchResults,
  filteredStaffList,
  chatError,
  setChatError,
  startingChatWith,
  handleStartDirectChat
}) => {
  return (
    <div style={{
      width: '100%',
      height: '100%',
      backgroundColor: 'var(--card-bg, white)',
      borderRight: '1px solid var(--border-color, lightgray)',
      display: 'flex',
      flexDirection: 'column'
    }}>
      {/* Header */}
      <div style={{
        padding: '1.25rem 1.5rem',
        borderBottom: '1px solid var(--border-color, lightgray)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: 'var(--card-bg, white)',
        position: 'relative'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <span style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', lineHeight: 1 }}>💬</span>
          <h2 style={{ fontSize: '1rem', fontWeight: 800, margin: 0, color: 'var(--text-primary, black)', letterSpacing: '0.025em' }}>TeamSync</h2>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', position: 'relative' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginRight: '0.2rem' }}>
            <span
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                backgroundColor: sseActive ? 'var(--success, green)' : 'var(--text-muted, gray)',
                display: 'inline-block'
              }}
              title={sseActive ? "Live Chat Connected" : "Live Chat Offline (Manual Mode)"}
            />
            <button
              onClick={() => {
                fetchRooms();
                if (activeChannelId) fetchMessages();
              }}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--text-secondary, gray)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                padding: '4px',
                borderRadius: '4px'
              }}
              title="Refresh Chat"
            >
              <RefreshCw size={14} />
            </button>
          </div>

          {isAdmin && (
            <>
              <button
                onClick={() => setShowAdminMenu(prev => !prev)}
                style={{
                  backgroundColor: showAdminMenu ? 'rgba(239, 68, 68, 0.15)' : 'rgba(239, 68, 68, 0.08)',
                  color: 'var(--danger, red)',
                  border: 'none',
                  borderRadius: '50%',
                  width: '34px',
                  height: '34px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
                title="Admin: Clear / Delete Chats"
              >
                <Trash2 size={16} />
              </button>

              {showAdminMenu && (
                <div style={{
                  position: 'absolute',
                  top: '115%',
                  right: 0,
                  backgroundColor: 'var(--card-bg, white)',
                  border: '1px solid var(--border-color, lightgray)',
                  borderRadius: '10px',
                  boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.12)',
                  padding: '0.5rem',
                  zIndex: 200,
                  width: '220px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.25rem'
                }}>
                  <div style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--text-muted, gray)', padding: '0.35rem 0.6rem', textTransform: 'uppercase' }}>
                    Admin Controls
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAdminMenu(false);
                      setAdminActionModal('clear_all');
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      width: '100%',
                      padding: '0.5rem 0.6rem',
                      border: 'none',
                      background: 'transparent',
                      borderRadius: '6px',
                      color: 'var(--text-primary, black)',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      textAlign: 'left'
                    }}
                  >
                    <Eraser size={14} color="var(--text-secondary, gray)" />
                    <span>Clear All Chat Messages</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowAdminMenu(false);
                      setAdminActionModal('delete_all');
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      width: '100%',
                      padding: '0.5rem 0.6rem',
                      border: 'none',
                      background: 'transparent',
                      borderRadius: '6px',
                      color: 'var(--danger, red)',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      textAlign: 'left'
                    }}
                  >
                    <Trash2 size={14} color="var(--danger, red)" />
                    <span>Delete All Chat Rooms</span>
                  </button>
                </div>
              )}
            </>
          )}

          {enableGroupCreation && (
            <button
              onClick={() => setShowCreateGroupModal(true)}
              style={{
                backgroundColor: 'rgba(26, 86, 219, 0.08)',
                color: 'var(--primary, blue)',
                border: 'none',
                borderRadius: '50%',
                width: '34px',
                height: '34px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer'
              }}
              title="New Group Chat"
            >
              <Plus size={18} />
            </button>
          )}
        </div>
      </div>

      {/* Tabs Component */}
      <ChatHubSidebarTabs
        allowedTabs={allowedTabs}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        channels={channels}
        enableParticipantSearch={enableParticipantSearch}
        staffCount={staffList.length}
      />

      {/* Search Input */}
      <div style={{ padding: '0.75rem 1rem', borderBottom: '1px solid var(--border-color, lightgray)', backgroundColor: 'var(--card-bg, white)' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            backgroundColor: 'var(--bg-input, lightgray)',
            borderRadius: '0.5rem',
            padding: '0.5rem 0.75rem',
            gap: '0.5rem'
          }}
        >
          <Search size={16} color="var(--text-secondary, gray)" style={{ flexShrink: 0 }} />
          <input
            type="text"
            placeholder="Search active chats or staff directory..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            style={{ border: 'none', background: 'transparent', outline: 'none', fontSize: '0.85rem', width: '100%', color: 'var(--text-primary, black)' }}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              style={{
                background: 'none',
                border: 'none',
                padding: '2px',
                cursor: 'pointer',
                color: 'var(--text-secondary, gray)',
                display: 'flex',
                alignItems: 'center'
              }}
              title="Clear search"
              aria-label="Clear search"
              className="clear-search-btn"
            >
              <X size={15} />
            </button>
          )}
        </div>
      </div>

      {/* Channels List */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '0.5rem' }}>
        {sortedChannels.length > 0 && (
          <div style={{ marginBottom: '1rem' }}>
            <div style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--text-muted, gray)', padding: '0.25rem 0.5rem 0.5rem', textTransform: 'uppercase' }}>Active Chats</div>
            {sortedChannels.map(channel => (
              <ChatHubChannelItem
                key={channel.id}
                channel={channel}
                isActive={channel.id === activeChannelId}
                onClick={() => handleSelectChannel(channel.id)}
              />
            ))}
          </div>
        )}

        {(activeTab === 'directory' || directorySearchResults.length > 0) && (
          <div>
            <div style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--text-muted, gray)', padding: '0.25rem 0.5rem 0.5rem', textTransform: 'uppercase' }}>
              {activeTab === 'directory' ? 'Staff Directory' : 'Directory / Start Chat'}
            </div>
            {chatError && (
              <div style={{
                margin: '0 0.5rem 0.5rem',
                padding: '0.6rem 0.85rem',
                backgroundColor: 'rgba(239, 68, 68, 0.06)',
                border: '1px solid rgba(239, 68, 68, 0.2)',
                borderRadius: '8px',
                fontSize: '0.78rem',
                color: 'var(--danger, red)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}>
                <span>⚠ {chatError}</span>
                <button onClick={() => setChatError(null)} style={{ background: 'none', border: 'none', color: 'var(--danger, red)', cursor: 'pointer', fontWeight: 700 }}>×</button>
              </div>
            )}
            {(activeTab === 'directory' ? filteredStaffList : directorySearchResults).map(st => (
              <ChatHubDirectoryItem
                key={st.id}
                staff={st}
                isLoading={startingChatWith === st.id}
                isDisabled={Boolean(startingChatWith)}
                onStartChat={handleStartDirectChat}
              />
            ))}
          </div>
        )}

        {sortedChannels.length === 0 && directorySearchResults.length === 0 && (
          <div style={{ padding: '3rem 1.5rem', textAlign: 'center', color: 'var(--text-secondary, gray)', fontSize: '0.85rem' }}>
            {searchQuery.trim()
              ? `No active chats or staff directory members found for "${searchQuery}".`
              : 'No active chats. Search for a staff member name above to start a chat directly.'
            }
          </div>
        )}
      </div>
    </div>
  );
};
