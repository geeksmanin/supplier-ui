import React, { useState } from 'react';
import { TeamMembersPreview } from './TeamMembersPreview';
import {
  ArrowLeft,
  MoreVertical,
  Search,
  UserPlus,
  UserMinus,
  LogOut,
  Check,
  X,
  RefreshCw,
  Settings,
  Trash2,
  ChevronRight,
  Pencil,
  Camera
} from 'lucide-react';
import { WhatsAppGroupInfoProps, GroupMemberItem, ThreadSettings } from './WhatsAppGroupInfo.types';
import { styles } from './WhatsAppGroupInfo.mobile.styles';
import { WhatsAppGroupInfoAddParticipantsMobile } from './WhatsAppGroupInfoAddParticipants.mobile';
import { WhatsAppGroupInfoDialogsMobile } from './WhatsAppGroupInfoDialogs.mobile';
import { WhatsAppGroupIconPickerModal, isImageAvatarUrl } from './WhatsAppGroupIconPicker';
import { GROUP_AVATAR_WRAPPER_STYLE, GROUP_AVATAR_EDIT_BADGE_STYLE } from './WhatsAppGroupIconPicker.types';
import { resolveMediaUrl } from '../../utils/uploadUtils';

export const WhatsAppGroupInfoMobile: React.FC<WhatsAppGroupInfoProps> = ({
  isOpen,
  onClose,
  groupId,
  groupTitle,
  groupDescription,
  groupAvatarText = '👥',
  groupAvatarBg = '#DCFCE7',
  groupAvatarIcon,
  createdAt,
  members = [],
  currentUserId,
  staffList = [],
  isAdmin = false,
  canDeleteGroup,
  onUpdateGroupInfo,
  onUploadGroupIcon,
  groupSettings,
  onUpdateGroupSettings,
  onAddMember,
  onAddParticipants,
  onRemoveMember,
  onSelectMember,
  onExitGroup,
  onDeleteGroup,
  onClearChat,
  mediaCount = 0,
  onViewMedia,
  onRefreshStaff,
  isRefreshingStaff = false,
  onSearchStaff
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [selectedMemberModal, setSelectedMemberModal] = useState<GroupMemberItem | null>(null);

  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [settingsDraft, setSettingsDraft] = useState<ThreadSettings>({
    allow_member_message_delete: groupSettings?.allow_member_message_delete ?? false,
    allow_member_clear_chat: groupSettings?.allow_member_clear_chat ?? false,
    allow_member_info_edit: groupSettings?.allow_member_info_edit ?? false,
    track_reply_status: groupSettings?.track_reply_status ?? false,
  });
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  const [isDeleteGroupModalOpen, setIsDeleteGroupModalOpen] = useState(false);
  const [isDeletingGroup, setIsDeletingGroup] = useState(false);
  const [isClearChatModalOpen, setIsClearChatModalOpen] = useState(false);
  const [isClearingChat, setIsClearingChat] = useState(false);

  const [isAddingParticipants, setIsAddingParticipants] = useState(false);
  const [selectedStaffIds, setSelectedStaffIds] = useState<string[]>([]);
  const [addSearchQuery, setAddSearchQuery] = useState('');
  const [isSubmittingAdd, setIsSubmittingAdd] = useState(false);

  const [memberToRemove, setMemberToRemove] = useState<GroupMemberItem | null>(null);
  const [isSubmittingRemove, setIsSubmittingRemove] = useState(false);

  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editedTitle, setEditedTitle] = useState(groupTitle);
  const [isSavingTitle, setIsSavingTitle] = useState(false);

  const [isEditingDescription, setIsEditingDescription] = useState(false);
  const [editedDescription, setEditedDescription] = useState(groupDescription || '');
  const [isSavingDescription, setIsSavingDescription] = useState(false);

  const [isIconPickerOpen, setIsIconPickerOpen] = useState(false);

  const canEditInfo = isAdmin || groupSettings?.allow_member_info_edit !== false;

  if (!isOpen) return null;

  const filteredMembers = members.filter((m) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      m.name.toLowerCase().includes(q) ||
      (m.role && m.role.toLowerCase().includes(q)) ||
      (m.branch && m.branch.toLowerCase().includes(q))
    );
  });

  const existingMemberIds = new Set(members.map((m) => m.id));
  const availableStaff = (staffList || []).filter(
    (s) => !existingMemberIds.has(s.id) && s.id !== currentUserId
  );
  const filteredAvailableStaff = availableStaff.filter((s) => {
    if (!addSearchQuery.trim()) return true;
    const q = addSearchQuery.toLowerCase();
    return (
      s.name.toLowerCase().includes(q) ||
      (s.role && s.role.toLowerCase().includes(q)) ||
      (s.branch && s.branch.toLowerCase().includes(q))
    );
  });

  const toggleSelectStaff = (id: string) => {
    setSelectedStaffIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const areAllAvailableStaffSelected =
    filteredAvailableStaff.length > 0 &&
    filteredAvailableStaff.every((s) => selectedStaffIds.includes(s.id));

  const toggleSelectAllStaff = () => {
    if (areAllAvailableStaffSelected) {
      const filteredIds = new Set(filteredAvailableStaff.map((s) => s.id));
      setSelectedStaffIds((prev) => prev.filter((id) => !filteredIds.has(id)));
    } else {
      const newIds = new Set([...selectedStaffIds, ...filteredAvailableStaff.map((s) => s.id)]);
      setSelectedStaffIds(Array.from(newIds));
    }
  };

  const handleConfirmAddParticipants = async () => {
    if (selectedStaffIds.length === 0 || !onAddParticipants) return;
    setIsSubmittingAdd(true);
    try {
      await onAddParticipants(selectedStaffIds);
      setSelectedStaffIds([]);
      setAddSearchQuery('');
      setIsAddingParticipants(false);
    } finally {
      setIsSubmittingAdd(false);
    }
  };

  const handleConfirmRemoveParticipant = async () => {
    if (!memberToRemove || !onRemoveMember) return;
    setIsSubmittingRemove(true);
    try {
      await onRemoveMember(memberToRemove);
      setMemberToRemove(null);
    } finally {
      setIsSubmittingRemove(false);
    }
  };

  const handleSaveTitle = async () => {
    if (!editedTitle.trim() || !onUpdateGroupInfo) return;
    setIsSavingTitle(true);
    try {
      await onUpdateGroupInfo(editedTitle.trim(), groupDescription);
      setIsEditingTitle(false);
    } finally {
      setIsSavingTitle(false);
    }
  };

  const handleSaveDescription = async () => {
    if (!onUpdateGroupInfo) return;
    setIsSavingDescription(true);
    try {
      await onUpdateGroupInfo(groupTitle, editedDescription.trim());
      setIsEditingDescription(false);
    } finally {
      setIsSavingDescription(false);
    }
  };

  if (isAddingParticipants) {
    return (
      <WhatsAppGroupInfoAddParticipantsMobile
        staffList={staffList}
        availableStaff={availableStaff}
        filteredAvailableStaff={filteredAvailableStaff}
        selectedStaffIds={selectedStaffIds}
        addSearchQuery={addSearchQuery}
        isSubmittingAdd={isSubmittingAdd}
        isRefreshingStaff={isRefreshingStaff}
        areAllAvailableStaffSelected={areAllAvailableStaffSelected}
        onBack={() => {
          setIsAddingParticipants(false);
          setSelectedStaffIds([]);
          setAddSearchQuery('');
        }}
        onSearchChange={(val) => {
          setAddSearchQuery(val);
          if (onSearchStaff) onSearchStaff(val);
        }}
        onClearSearch={() => setAddSearchQuery('')}
        onRefreshStaff={onRefreshStaff}
        onToggleSelectStaff={toggleSelectStaff}
        onToggleSelectAll={toggleSelectAllStaff}
        onConfirmAdd={handleConfirmAddParticipants}
      />
    );
  }

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <div style={styles.headerLeft}>
          <button style={styles.iconBtn} onClick={onClose} type="button" aria-label="Back">
            <ArrowLeft size={22} color="#ffffff" />
          </button>
          <span style={styles.headerTitle}>Group info</span>
        </div>
        <button style={styles.iconBtn} type="button" aria-label="More">
          <MoreVertical size={20} color="#ffffff" />
        </button>
      </header>

      <div style={styles.scrollBody}>
        <div style={styles.profileCard}>
          <div style={GROUP_AVATAR_WRAPPER_STYLE}>
            <div
              style={{
                ...styles.avatarLarge,
                backgroundColor: groupAvatarBg,
                cursor: canEditInfo && onUpdateGroupInfo ? 'pointer' : 'default'
              }}
              onClick={() => {
                if (canEditInfo && onUpdateGroupInfo) setIsIconPickerOpen(true);
              }}
              role={canEditInfo && onUpdateGroupInfo ? 'button' : undefined}
              tabIndex={canEditInfo && onUpdateGroupInfo ? 0 : undefined}
              aria-label={canEditInfo && onUpdateGroupInfo ? 'Change group icon' : undefined}
              onKeyDown={(e) => {
                if (canEditInfo && onUpdateGroupInfo && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault();
                  setIsIconPickerOpen(true);
                }
              }}
            >
              {groupAvatarIcon ? (
                groupAvatarIcon
              ) : isImageAvatarUrl(groupAvatarText) ? (
                <img
                  src={resolveMediaUrl(groupAvatarText)}
                  alt={groupTitle}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <span style={styles.avatarFallbackText}>{groupAvatarText}</span>
              )}
            </div>
            {canEditInfo && onUpdateGroupInfo && (
              <button
                type="button"
                title="Change group icon"
                aria-label="Change group icon"
                data-testid="mobile-edit-group-icon-btn"
                onClick={() => setIsIconPickerOpen(true)}
                style={GROUP_AVATAR_EDIT_BADGE_STYLE}
              >
                <Camera size={15} color="#FFFFFF" />
              </button>
            )}
          </div>

          {isEditingTitle ? (
            <div style={styles.editTitleRow}>
              <input
                type="text"
                value={editedTitle}
                onChange={(e) => setEditedTitle(e.target.value)}
                onKeyDown={async (e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    await handleSaveTitle();
                  } else if (e.key === 'Escape') {
                    setIsEditingTitle(false);
                    setEditedTitle(groupTitle);
                  }
                }}
                autoFocus
                style={styles.editTitleInput}
              />
              <button
                type="button"
                title="Save title"
                disabled={isSavingTitle || !editedTitle.trim()}
                onClick={handleSaveTitle}
                style={styles.editSaveIconBtn}
              >
                <Check size={16} />
              </button>
              <button
                type="button"
                title="Cancel"
                disabled={isSavingTitle}
                onClick={() => {
                  setIsEditingTitle(false);
                  setEditedTitle(groupTitle);
                }}
                style={styles.editCancelIconBtn}
              >
                <X size={16} />
              </button>
            </div>
          ) : (
            <div style={styles.titleDisplayRow}>
              <h2 style={styles.groupTitleText}>{groupTitle}</h2>
              {canEditInfo && onUpdateGroupInfo && (
                <button
                  type="button"
                  title="Edit group name"
                  onClick={() => {
                    setEditedTitle(groupTitle);
                    setIsEditingTitle(true);
                  }}
                  style={styles.editPencilBtn}
                >
                  <Pencil size={15} />
                </button>
              )}
            </div>
          )}

          <div style={styles.groupMetaText}>
            Group • {members.length} {members.length === 1 ? 'participant' : 'participants'}
          </div>
          {createdAt && (
            <div style={styles.createdDateText}>
              Created on {new Date(createdAt).toLocaleDateString()}
            </div>
          )}
        </div>

        <div style={styles.card}>
          <div style={styles.cardHeaderRow}>
            <div style={styles.cardLabel}>Description</div>
            {canEditInfo && onUpdateGroupInfo && !isEditingDescription && (
              <button
                type="button"
                title="Edit description"
                onClick={() => {
                  setEditedDescription(groupDescription || '');
                  setIsEditingDescription(true);
                }}
                style={styles.editPencilBtn}
              >
                <Pencil size={14} />
              </button>
            )}
          </div>
          {isEditingDescription ? (
            <div style={styles.editDescContainer}>
              <textarea
                value={editedDescription}
                onChange={(e) => setEditedDescription(e.target.value)}
                rows={3}
                autoFocus
                placeholder="Add group description..."
                style={styles.editDescTextarea}
              />
              <div style={styles.editDescActions}>
                <button
                  type="button"
                  disabled={isSavingDescription}
                  onClick={() => {
                    setIsEditingDescription(false);
                    setEditedDescription(groupDescription || '');
                  }}
                  style={styles.editDescCancelBtn}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isSavingDescription}
                  onClick={handleSaveDescription}
                  style={styles.editDescSaveBtn}
                >
                  {isSavingDescription ? 'Saving...' : 'Save'}
                </button>
              </div>
            </div>
          ) : (
            <div style={styles.descriptionText}>
              {groupDescription && groupDescription.trim()
                ? groupDescription
                : 'No group description added yet.'}
            </div>
          )}
        </div>

        <div style={{ ...styles.card, cursor: 'pointer' }} onClick={onViewMedia}>
          <div style={styles.mediaRow}>
            <span style={styles.mediaLabelText}>Media, links, and docs</span>
            <span style={styles.mediaCountText}>{mediaCount} ›</span>
          </div>
        </div>

        <div style={styles.card}>
          <div style={styles.membersHeaderRow}>
            <div style={styles.membersCountLabel}>
              {members.length} {members.length === 1 ? 'participant' : 'participants'}
            </div>
            <button
              style={styles.searchToggleBtn}
              type="button"
              onClick={() => setIsSearching(!isSearching)}
              aria-label="Search members"
            >
              <Search size={18} color="#54656F" />
            </button>
          </div>

          {isSearching && (
            <div style={styles.searchBar} className="searchBar wa-bounding-box" data-wa-bounding-box="true">
              <Search size={16} color="#667781" />
              <input
                type="text"
                placeholder="Search participants..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={styles.searchInput}
                className="bare-input"
                data-bare-input="true"
                autoFocus
              />
            </div>
          )}

          {(onAddMember || onAddParticipants) && (
            <div
              style={styles.addMemberRow}
              onClick={() => {
                if (onAddMember) onAddMember();
                else setIsAddingParticipants(true);
              }}
            >
              <div style={styles.addMemberIconCircle}>
                <UserPlus size={18} color="#ffffff" />
              </div>
              <span style={styles.addMemberText}>Add participants</span>
            </div>
          )}

          <div style={styles.memberList}>
            {filteredMembers.map((member) => {
              const isCurrentUser = member.isSelf || (currentUserId && member.id === currentUserId);
              return (
                <div
                  key={member.id}
                  style={styles.memberItem}
                  onClick={() => {
                    if (isCurrentUser) return;
                    if (onSelectMember) {
                      onSelectMember(member);
                    } else {
                      setSelectedMemberModal(member);
                    }
                  }}
                >
                  <div style={{ ...styles.memberAvatar, backgroundColor: member.avatarBg || '#DCFCE7' }}>
                    <span style={styles.memberAvatarInitials}>
                      {member.avatarText || member.name.slice(0, 2).toUpperCase()}
                    </span>
                  </div>

                  <div style={styles.memberInfo}>
                    <div style={styles.memberNameRow}>
                      <span style={styles.memberName}>
                        {isCurrentUser ? `${member.name} (You)` : member.name}
                      </span>
                      {member.principalType === 'team' && (
                        <span style={{ fontSize: '0.62rem', fontWeight: 700, padding: '1px 5px', borderRadius: '4px', backgroundColor: '#DCFCE7', color: '#166534', marginLeft: '6px' }}>
                          TEAM
                        </span>
                      )}
                      {member.isAdmin && (
                        <span style={styles.adminBadge}>Group Admin</span>
                      )}
                    </div>

                    <div style={styles.memberRoleSubtitle}>
                      {member.isAdmin ? 'Group Admin' : (member.role || 'Member')}
                    </div>
                    {member.principalType === 'team' && member.memberNames && member.memberNames.length > 0 && (
                      <TeamMembersPreview names={member.memberNames} previewCount={4} />
                    )}
                  </div>

                  {onRemoveMember && !isCurrentUser && (
                    <button
                      type="button"
                      style={styles.removeIconBtn}
                      onClick={(e) => {
                        e.stopPropagation();
                        setMemberToRemove(member);
                      }}
                      title={`Remove ${member.name}`}
                      aria-label={`Remove ${member.name}`}
                    >
                      <UserMinus size={18} color="#EA4335" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {isAdmin && (
          <div style={styles.card}>
            <div
              style={styles.settingsRow}
              onClick={() => {
                setSettingsDraft({
                  allow_member_message_delete: groupSettings?.allow_member_message_delete ?? false,
                  allow_member_clear_chat: groupSettings?.allow_member_clear_chat ?? false,
                  allow_member_info_edit: groupSettings?.allow_member_info_edit ?? false,
                  track_reply_status: groupSettings?.track_reply_status ?? false,
                });
                setIsSettingsModalOpen(true);
              }}
            >
              <div style={styles.settingsRowLeft}>
                <Settings size={20} color="#008069" />
                <div>
                  <div style={styles.settingsTitle}>Group settings</div>
                  <div style={styles.settingsSubtitle}>Manage member permissions and message deletion</div>
                </div>
              </div>
              <ChevronRight size={18} color="#94A3B8" />
            </div>
          </div>
        )}

        <div style={styles.card}>
          {onClearChat && (
            <div style={styles.dangerRow} onClick={() => setIsClearChatModalOpen(true)}>
              <RefreshCw size={18} color="#EA4335" />
              <span style={styles.dangerText}>Clear chat</span>
            </div>
          )}

          <div
            style={styles.dangerRow}
            onClick={() => {
              if (onExitGroup) onExitGroup();
              else onClose();
            }}
          >
            <LogOut size={18} color="#EA4335" />
            <span style={styles.dangerText}>Exit group</span>
          </div>

          {(canDeleteGroup ?? isAdmin) && onDeleteGroup && (
            <div style={styles.dangerRow} onClick={() => setIsDeleteGroupModalOpen(true)}>
              <Trash2 size={18} color="#EA4335" />
              <span style={{ ...styles.dangerText, fontWeight: 700 }}>Delete group</span>
            </div>
          )}
        </div>
      </div>

      <WhatsAppGroupInfoDialogsMobile
        key={`${selectedMemberModal?.id || 'none'}-${memberToRemove?.id || 'none'}`}
        groupTitle={groupTitle}
        currentUserId={currentUserId}
        isSettingsModalOpen={isSettingsModalOpen}
        settingsDraft={settingsDraft}
        isSavingSettings={isSavingSettings}
        onChangeSettingsDraft={setSettingsDraft}
        onCloseSettingsModal={() => setIsSettingsModalOpen(false)}
        onSaveSettings={async () => {
          if (!onUpdateGroupSettings) return;
          try {
            setIsSavingSettings(true);
            await onUpdateGroupSettings(settingsDraft);
            setIsSettingsModalOpen(false);
          } catch (err) {
            console.error('Failed to update group settings:', err);
          } finally {
            setIsSavingSettings(false);
          }
        }}
        isDeleteGroupModalOpen={isDeleteGroupModalOpen}
        isDeletingGroup={isDeletingGroup}
        onCloseDeleteGroupModal={() => setIsDeleteGroupModalOpen(false)}
        onConfirmDeleteGroup={async () => {
          if (!onDeleteGroup) return;
          try {
            setIsDeletingGroup(true);
            await onDeleteGroup();
            setIsDeleteGroupModalOpen(false);
            onClose();
          } catch (err) {
            console.error('Failed to delete group:', err);
          } finally {
            setIsDeletingGroup(false);
          }
        }}
        isClearChatModalOpen={isClearChatModalOpen}
        isClearingChat={isClearingChat}
        onCloseClearChatModal={() => setIsClearChatModalOpen(false)}
        onConfirmClearChat={async () => {
          if (!onClearChat) return;
          try {
            setIsClearingChat(true);
            await onClearChat();
            setIsClearChatModalOpen(false);
          } catch (err) {
            console.error('Failed to clear chat:', err);
          } finally {
            setIsClearingChat(false);
          }
        }}
        selectedMemberModal={selectedMemberModal}
        onCloseMemberModal={() => setSelectedMemberModal(null)}
        onMessageMember={(target) => {
          setSelectedMemberModal(null);
          onClose();
          if (onSelectMember) onSelectMember(target);
        }}
        onRequestRemoveMember={(target) => {
          setSelectedMemberModal(null);
          setMemberToRemove(target);
        }}
        canRemoveMember={Boolean(onRemoveMember)}
        memberToRemove={memberToRemove}
        isSubmittingRemove={isSubmittingRemove}
        onCloseRemoveModal={() => setMemberToRemove(null)}
        onConfirmRemoveMember={handleConfirmRemoveParticipant}
      />

      {isIconPickerOpen && onUpdateGroupInfo && (
        <WhatsAppGroupIconPickerModal
          key={`${groupId}-icon-${groupAvatarText}-${groupAvatarBg}`}
          initialIcon={groupAvatarText}
          initialColor={groupAvatarBg}
          variant="mobile"
          onClose={() => setIsIconPickerOpen(false)}
          onUploadPhoto={onUploadGroupIcon}
          onSave={async (icon, color) => {
            await onUpdateGroupInfo(groupTitle, groupDescription, icon, color);
          }}
        />
      )}
    </div>
  );
};
