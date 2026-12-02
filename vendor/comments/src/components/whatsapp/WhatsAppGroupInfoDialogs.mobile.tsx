import React from 'react';
import {
  UserMinus,
  MessageSquare,
  X,
  Settings,
  Trash2,
  AlertTriangle
} from 'lucide-react';
import { GroupMemberItem, ThreadSettings } from './WhatsAppGroupInfo.types';
import { styles } from './WhatsAppGroupInfoDialogs.mobile.styles';

export interface WhatsAppGroupInfoDialogsMobileProps {
  groupTitle: string;
  currentUserId?: string;
  isSettingsModalOpen: boolean;
  settingsDraft: ThreadSettings;
  isSavingSettings: boolean;
  onChangeSettingsDraft: React.Dispatch<React.SetStateAction<ThreadSettings>>;
  onCloseSettingsModal: () => void;
  onSaveSettings: () => Promise<void>;
  isDeleteGroupModalOpen: boolean;
  isDeletingGroup: boolean;
  onCloseDeleteGroupModal: () => void;
  onConfirmDeleteGroup: () => Promise<void>;
  isClearChatModalOpen: boolean;
  isClearingChat: boolean;
  onCloseClearChatModal: () => void;
  onConfirmClearChat: () => Promise<void>;
  selectedMemberModal: GroupMemberItem | null;
  onCloseMemberModal: () => void;
  onMessageMember: (member: GroupMemberItem) => void;
  onRequestRemoveMember: (member: GroupMemberItem) => void;
  canRemoveMember: boolean;
  memberToRemove: GroupMemberItem | null;
  isSubmittingRemove: boolean;
  onCloseRemoveModal: () => void;
  onConfirmRemoveMember: () => Promise<void>;
}

export const WhatsAppGroupInfoDialogsMobile: React.FC<WhatsAppGroupInfoDialogsMobileProps> = ({
  groupTitle,
  currentUserId,
  isSettingsModalOpen,
  settingsDraft,
  isSavingSettings,
  onChangeSettingsDraft,
  onCloseSettingsModal,
  onSaveSettings,
  isDeleteGroupModalOpen,
  isDeletingGroup,
  onCloseDeleteGroupModal,
  onConfirmDeleteGroup,
  isClearChatModalOpen,
  isClearingChat,
  onCloseClearChatModal,
  onConfirmClearChat,
  selectedMemberModal,
  onCloseMemberModal,
  onMessageMember,
  onRequestRemoveMember,
  canRemoveMember,
  memberToRemove,
  isSubmittingRemove,
  onCloseRemoveModal,
  onConfirmRemoveMember
}) => {
  return (
    <>
      {isSettingsModalOpen && (
        <div style={styles.modalBackdrop} onClick={() => !isSavingSettings && onCloseSettingsModal()}>
          <div style={styles.settingsModalContent} onClick={(e) => e.stopPropagation()}>
            <div style={styles.settingsModalHeader}>
              <div style={styles.settingsModalTitleRow}>
                <Settings size={20} color="#008069" />
                <h4 style={styles.settingsModalTitle}>Group Permissions</h4>
              </div>
              <button
                type="button"
                style={styles.closeIconBtn}
                onClick={onCloseSettingsModal}
                aria-label="Close"
              >
                <X size={18} color="#64748B" />
              </button>
            </div>

            <div>
              <div style={styles.settingToggleItem}>
                <div>
                  <div style={styles.settingToggleLabel}>Delete Messages</div>
                  <div style={styles.settingToggleSublabel}>Allow members to delete their own messages</div>
                </div>
                <button
                  type="button"
                  style={{
                    ...styles.toggleSwitch,
                    backgroundColor: settingsDraft.allow_member_message_delete ? '#008069' : '#CBD5E1',
                    justifyContent: settingsDraft.allow_member_message_delete ? 'flex-end' : 'flex-start'
                  }}
                  onClick={() =>
                    onChangeSettingsDraft((prev) => ({
                      ...prev,
                      allow_member_message_delete: !prev.allow_member_message_delete
                    }))
                  }
                >
                  <div style={styles.toggleThumb} />
                </button>
              </div>

              <div style={styles.settingToggleItem}>
                <div>
                  <div style={styles.settingToggleLabel}>Clear Chat</div>
                  <div style={styles.settingToggleSublabel}>Allow members to clear group conversation messages</div>
                </div>
                <button
                  type="button"
                  style={{
                    ...styles.toggleSwitch,
                    backgroundColor: settingsDraft.allow_member_clear_chat ? '#008069' : '#CBD5E1',
                    justifyContent: settingsDraft.allow_member_clear_chat ? 'flex-end' : 'flex-start'
                  }}
                  onClick={() =>
                    onChangeSettingsDraft((prev) => ({
                      ...prev,
                      allow_member_clear_chat: !prev.allow_member_clear_chat
                    }))
                  }
                >
                  <div style={styles.toggleThumb} />
                </button>
              </div>

              <div style={{ ...styles.settingToggleItem, borderBottom: 'none' }}>
                <div>
                  <div style={styles.settingToggleLabel}>Edit Group Info</div>
                  <div style={styles.settingToggleSublabel}>Allow members to edit group title and description</div>
                </div>
                <button
                  type="button"
                  style={{
                    ...styles.toggleSwitch,
                    backgroundColor: settingsDraft.allow_member_info_edit ? '#008069' : '#CBD5E1',
                    justifyContent: settingsDraft.allow_member_info_edit ? 'flex-end' : 'flex-start'
                  }}
                  onClick={() =>
                    onChangeSettingsDraft((prev) => ({
                      ...prev,
                      allow_member_info_edit: !prev.allow_member_info_edit
                    }))
                  }
                >
                  <div style={styles.toggleThumb} />
                </button>
              </div>
            </div>

            <div style={styles.confirmActionRow}>
              <button
                type="button"
                style={styles.cancelBtn}
                disabled={isSavingSettings}
                onClick={onCloseSettingsModal}
              >
                Cancel
              </button>
              <button
                type="button"
                style={styles.primarySubmitBtn}
                disabled={isSavingSettings}
                onClick={onSaveSettings}
              >
                {isSavingSettings ? 'Saving...' : 'Save Permissions'}
              </button>
            </div>
          </div>
        </div>
      )}

      {isDeleteGroupModalOpen && (
        <div style={styles.modalBackdrop} onClick={() => !isDeletingGroup && onCloseDeleteGroupModal()}>
          <div style={styles.confirmModalContent} onClick={(e) => e.stopPropagation()}>
            <div style={styles.dangerIconCircle}>
              <Trash2 size={24} color="#EA4335" />
            </div>
            <h4 style={styles.confirmTitle}>Delete this group?</h4>
            <p style={styles.confirmDesc}>
              All messages, media attachments, and participants will be deleted permanently. This action cannot be undone.
            </p>
            <div style={styles.confirmActionRow}>
              <button
                style={styles.cancelBtn}
                type="button"
                disabled={isDeletingGroup}
                onClick={onCloseDeleteGroupModal}
              >
                Cancel
              </button>
              <button
                style={styles.confirmDeleteBtn}
                type="button"
                disabled={isDeletingGroup}
                onClick={onConfirmDeleteGroup}
              >
                {isDeletingGroup ? 'Deleting...' : 'Delete Group'}
              </button>
            </div>
          </div>
        </div>
      )}

      {isClearChatModalOpen && (
        <div style={styles.modalBackdrop} onClick={() => !isClearingChat && onCloseClearChatModal()}>
          <div style={styles.confirmModalContent} onClick={(e) => e.stopPropagation()}>
            <div style={styles.dangerIconCircle}>
              <AlertTriangle size={24} color="#EA4335" />
            </div>
            <h4 style={styles.confirmTitle}>Clear all messages?</h4>
            <p style={styles.confirmDesc}>
              All messages in this group will be cleared for everyone.
            </p>
            <div style={styles.confirmActionRow}>
              <button
                style={styles.cancelBtn}
                type="button"
                disabled={isClearingChat}
                onClick={onCloseClearChatModal}
              >
                Cancel
              </button>
              <button
                style={styles.confirmDeleteBtn}
                type="button"
                disabled={isClearingChat}
                onClick={onConfirmClearChat}
              >
                {isClearingChat ? 'Clearing...' : 'Clear Chat'}
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedMemberModal && (
        <div style={styles.bottomSheetBackdrop} onClick={onCloseMemberModal}>
          <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <div style={styles.modalName}>{selectedMemberModal.name}</div>
              <div style={styles.modalRole}>
                {selectedMemberModal.role} • {selectedMemberModal.branch || 'Warehouse'}
              </div>
            </div>

            <button
              style={styles.modalActionBtn}
              type="button"
              onClick={() => onMessageMember(selectedMemberModal)}
            >
              <MessageSquare size={18} color="#008069" />
              <span>Message {selectedMemberModal.name}</span>
            </button>

            {canRemoveMember && !(selectedMemberModal.isSelf || (currentUserId && selectedMemberModal.id === currentUserId)) && (
              <button
                style={styles.modalDangerBtn}
                type="button"
                onClick={() => onRequestRemoveMember(selectedMemberModal)}
              >
                <UserMinus size={18} color="#EA4335" />
                <span>Remove {selectedMemberModal.name} from group</span>
              </button>
            )}
          </div>
        </div>
      )}

      {memberToRemove && (
        <div style={styles.modalBackdrop} onClick={() => !isSubmittingRemove && onCloseRemoveModal()}>
          <div style={styles.confirmModalContent} onClick={(e) => e.stopPropagation()}>
            <div style={styles.dangerIconCircle}>
              <UserMinus size={28} color="#EA4335" />
            </div>
            <h3 style={styles.confirmTitle}>Remove participant?</h3>
            <p style={styles.confirmDesc}>
              Remove <strong>{memberToRemove.name}</strong> from <strong>{groupTitle}</strong>? They will no longer receive updates or messages from this group.
            </p>
            <div style={styles.confirmActionRow}>
              <button
                style={styles.cancelBtn}
                type="button"
                disabled={isSubmittingRemove}
                onClick={onCloseRemoveModal}
              >
                Cancel
              </button>
              <button
                style={styles.confirmDeleteBtn}
                type="button"
                disabled={isSubmittingRemove}
                onClick={onConfirmRemoveMember}
              >
                {isSubmittingRemove ? 'Removing...' : 'Remove'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
