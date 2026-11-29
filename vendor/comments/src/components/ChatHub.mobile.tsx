import React from 'react';
import { ChevronLeft, Hash, Eraser, Trash2, X } from 'lucide-react';
import { MobileBottomBanner, getBaseUrl, getActiveTenant } from '@geeksman/core-ui';
import { ChatHubProps } from './ChatHub.types';
import { useChatHubState } from '../hooks/useChatHubState';
import { ChatHubSidebar, getInitials, getPastelColor } from './ChatHubSidebar';
import { CreateGroupModal } from './CreateGroupModal';
import { ChatHubModals } from './ChatHubModals';
import { ChatPanelMobile } from './ChatPanelMobile';

export const ChatHubMobile: React.FC<ChatHubProps> = (props) => {
  const state = useChatHubState(props);

  return (
    <div style={{
      display: 'flex',
      height: 'calc(100vh - 120px)',
      backgroundColor: 'var(--bg-muted, white)',
      overflow: 'hidden',
      fontFamily: '"Outfit", "Inter", sans-serif'
    }}>
      {/* Mobile Sidebar View */}
      {!state.activeChannelId && (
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
      )}

      {/* Mobile Chat Bottom Banner Sheet */}
      <MobileBottomBanner
        isOpen={Boolean(state.activeChannel)}
        onClose={() => state.setActiveChannelId('')}
        fullHeight={true}
        hideHeader={true}
        showDragHandle={true}
      >
        {state.activeChannel && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
            <div style={{
              padding: '0.75rem 1rem',
              borderBottom: '1px solid var(--border-color, lightgray)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: 'var(--card-bg, white)',
              flexShrink: 0
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flex: 1, minWidth: 0 }}>
                <button
                  onClick={() => state.setActiveChannelId('')}
                  style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' }}
                >
                  <ChevronLeft size={20} color="var(--text-secondary, gray)" />
                </button>
                <div style={{
                  width: '34px', height: '34px', borderRadius: '50%',
                  backgroundColor: getPastelColor(state.activeChannel.name).bg,
                  color: getPastelColor(state.activeChannel.name).text,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.85rem',
                  flexShrink: 0
                }}>
                  {state.activeChannel.isGroup ? <Hash size={16} /> : getInitials(state.activeChannel.name)}
                </div>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <h3 style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--text-primary, black)', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {state.activeChannel.name}
                  </h3>
                  <p style={{ fontSize: '0.7rem', color: 'var(--text-secondary, gray)', margin: 0, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {state.activeChannel.description || (state.activeChannel.isGroup ? `${state.activeChannel.membersCount} members` : 'Direct Staff Chat')}
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', flexShrink: 0 }}>
                {state.isAdmin && (
                  <>
                    <button
                      type="button"
                      onClick={() => state.setShowClearConfirmModal(true)}
                      style={{
                        padding: '4px 8px',
                        backgroundColor: 'var(--bg-muted, white)',
                        border: '1px solid var(--border-color, lightgray)',
                        borderRadius: '6px',
                        color: 'var(--text-primary, black)',
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                      title="Clear history"
                    >
                      <Eraser size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={() => state.setShowDeleteConfirmModal(true)}
                      style={{
                        padding: '4px 8px',
                        backgroundColor: 'rgba(239, 68, 68, 0.06)',
                        border: '1px solid rgba(239, 68, 68, 0.25)',
                        borderRadius: '6px',
                        color: 'var(--danger, red)',
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                      title="Delete room"
                    >
                      <Trash2 size={12} />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => state.setActiveChannelId('')}
                  style={{
                    border: 'none',
                    background: 'var(--bg-input, lightgray)',
                    borderRadius: '50%',
                    width: '28px',
                    height: '28px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    color: 'var(--text-secondary, gray)'
                  }}
                >
                  <X size={15} />
                </button>
              </div>
            </div>

            <div style={{ flex: 1, overflow: 'hidden', position: 'relative', display: 'flex', flexDirection: 'column' }}>
              <ChatPanelMobile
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
          </div>
        )}
      </MobileBottomBanner>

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

