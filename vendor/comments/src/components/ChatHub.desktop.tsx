import React from 'react';
import { Trash2, Eraser, Hash } from 'lucide-react';
import { getBaseUrl, getActiveTenant } from '@geeksman/core-ui';
import { ChatHubProps } from './ChatHub.types';
import { useChatHubState } from '../hooks/useChatHubState';
import { ChatHubSidebar, getInitials, getPastelColor } from './ChatHubSidebar';
import { CreateGroupModal } from './CreateGroupModal';
import { ChatHubModals } from './ChatHubModals';
import { ChatPanelDesktop } from './ChatPanelDesktop';

export const ChatHubDesktop: React.FC<ChatHubProps> = (props) => {
  const state = useChatHubState(props);

  return (
    <div style={{
      display: 'flex',
      height: 'calc(100vh - 64px)',
      backgroundColor: 'var(--bg-muted, white)',
      overflow: 'hidden',
      fontFamily: '"Outfit", "Inter", sans-serif'
    }}>
      {/* Sidebar: Channels/Rooms list */}
      <ChatHubSidebar
        sseActive={false}
        fetchRooms={() => {}}
        fetchMessages={() => {}}
        activeChannelId={state.activeChannelId}
        isAdmin={state.isAdmin}
        showAdminMenu={state.showAdminMenu}
        setShowAdminMenu={state.setShowAdminMenu}
        setAdminActionModal={state.setAdminActionModal}
        enableGroupCreation={props.enableGroupCreation ?? true}
        setShowCreateGroupModal={state.setShowCreateGroupModal}
        allowedTabs={props.allowedTabs || ['direct', 'groups', 'directory']}
        activeTab={state.activeTab}
        setActiveTab={state.setActiveTab}
        channels={state.channels}
        enableParticipantSearch={props.enableParticipantSearch ?? true}
        staffList={state.filteredStaffList}
        searchQuery={state.searchQuery}
        setSearchQuery={state.setSearchQuery}
        sortedChannels={state.sortedChannels}
        handleSelectChannel={state.handleSelectChannel}
        directorySearchResults={state.directorySearchResults}
        filteredStaffList={state.filteredStaffList}
        chatError={state.chatError}
        setChatError={state.setChatError}
        startingChatWith={state.startingChatWith}
        handleStartDirectChat={state.handleStartDirectChat}
      />

      {/* Main Chat Thread Window */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: 'var(--bg-muted, white)' }}>
        {state.activeChannel ? (
          <>
            <div style={{
              padding: '1rem 1.5rem',
              borderBottom: '1px solid var(--border-color, lightgray)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: 'var(--card-bg, white)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{
                  width: '36px', height: '36px', borderRadius: '50%',
                  backgroundColor: getPastelColor(state.activeChannel.name).bg,
                  color: getPastelColor(state.activeChannel.name).text,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.85rem'
                }}>
                  {state.activeChannel.isGroup ? <Hash size={16} /> : getInitials(state.activeChannel.name)}
                </div>
                <div>
                  <h3 style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-primary, black)', margin: 0 }}>
                    {state.activeChannel.name}
                  </h3>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary, gray)', margin: 0, fontWeight: 600 }}>
                    {state.activeChannel.description || (state.activeChannel.isGroup ? `${state.activeChannel.membersCount} members` : 'Direct Staff Conversation')}
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                {state.isAdmin && (
                  <>
                    <button
                      type="button"
                      onClick={() => state.setShowClearConfirmModal(true)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '5px',
                        padding: '6px 12px',
                        backgroundColor: 'var(--bg-muted, white)',
                        border: '1px solid var(--border-color, lightgray)',
                        borderRadius: '8px',
                        color: 'var(--text-primary, black)',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                      title="Clear all messages in this room"
                    >
                      <Eraser size={13} />
                      <span>Clear History</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => state.setShowDeleteConfirmModal(true)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '5px',
                        padding: '6px 12px',
                        backgroundColor: 'rgba(239, 68, 68, 0.06)',
                        border: '1px solid rgba(239, 68, 68, 0.25)',
                        borderRadius: '8px',
                        color: 'var(--danger, red)',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                      title="Delete entire room"
                    >
                      <Trash2 size={13} />
                      <span>Delete Room</span>
                    </button>
                  </>
                )}
              </div>
            </div>

            <div style={{ flex: 1, overflow: 'hidden', position: 'relative', display: 'flex', flexDirection: 'column' }}>
              <ChatPanelDesktop
                selectedChannel={{ id: state.activeChannel.id, owner_name: state.activeChannel.name }}
                currentUserId={state.currentUserId}
                isAdmin={state.isAdmin}
                entityName="staff_chat"
                apiBaseUrl={getBaseUrl()}
                tenantCode={getActiveTenant()}
                userToken={localStorage.getItem('token') || ''}
                resolveConfig={() => ({
                  apiBaseUrl: getBaseUrl(),
                  tenantCode: getActiveTenant(),
                  userToken: localStorage.getItem('token') || ''
                })}
                showHeader={false}
              />
            </div>
          </>
        ) : (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary, gray)' }}>
            <span style={{ fontSize: '3rem', marginBottom: '1rem' }}>💬</span>
            <h3 style={{ margin: 0, fontWeight: 800, color: 'var(--text-primary, black)' }}>TeamSync</h3>
            <p style={{ margin: '0.5rem 0 0', fontSize: '0.85rem', color: 'var(--text-secondary, gray)' }}>
              Select a chat or search staff directory to start a new room.
            </p>
          </div>
        )}
      </div>

      {/* Modals */}
      <CreateGroupModal
        showCreateGroupModal={state.showCreateGroupModal}
        setShowCreateGroupModal={state.setShowCreateGroupModal}
        selectedStaffMembers={state.selectedStaffMembers}
        setSelectedStaffMembers={state.setSelectedStaffMembers}
        staffSearchQuery={state.staffSearchQuery}
        setStaffSearchQuery={state.setStaffSearchQuery}
        filteredStaffList={state.filteredStaffList}
        handleStartDirectChat={state.handleStartDirectChat}
        handleCreateGroup={state.handleCreateGroup}
        newGroupName={state.newGroupName}
        setNewGroupName={state.setNewGroupName}
        newGroupDescription={state.newGroupDescription}
        setNewGroupDescription={state.setNewGroupDescription}
        creatingGroup={state.creatingGroup}
      />

      <ChatHubModals
        activeChannel={state.activeChannel}
        showClearConfirmModal={state.showClearConfirmModal}
        setShowClearConfirmModal={state.setShowClearConfirmModal}
        handleClearChatHistory={state.handleClearChatHistory}
        showDeleteConfirmModal={state.showDeleteConfirmModal}
        setShowDeleteConfirmModal={state.setShowDeleteConfirmModal}
        handleDeleteChatRoom={state.handleDeleteChatRoom}
        adminActionModal={state.adminActionModal}
        setAdminActionModal={state.setAdminActionModal}
        handleAdminClearAll={state.handleAdminClearAll}
        handleAdminDeleteAll={state.handleAdminDeleteAll}
        actionLoading={state.actionLoading}
        actionNotice={state.actionNotice}
        activeToast={state.activeToast}
        setActiveToast={state.setActiveToast}
      />
    </div>
  );
};

