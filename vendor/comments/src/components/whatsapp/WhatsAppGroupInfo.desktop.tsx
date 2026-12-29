import React, { useState } from 'react';
import { TeamMembersPreview } from './TeamMembersPreview';
import {
  X,
  Search,
  UserPlus,
  UserMinus,
  LogOut,
  MessageSquare,
  Check,
  ChevronRight,
  RefreshCw,
  Settings,
  Trash2,
  AlertTriangle,
  Pencil,
  Camera
} from 'lucide-react';
import { WhatsAppGroupInfoProps, GroupMemberItem, ThreadSettings, GROUP_PERMISSION_TOGGLES } from './WhatsAppGroupInfo.types';
import { styles } from './WhatsAppGroupInfo.desktop.styles';
import { WhatsAppGroupIconPickerModal, isImageAvatarUrl } from './WhatsAppGroupIconPicker';
import { GROUP_AVATAR_WRAPPER_STYLE, GROUP_AVATAR_EDIT_BADGE_STYLE } from './WhatsAppGroupIconPicker.types';
import { resolveMediaUrl } from '../../utils/uploadUtils';

export const WhatsAppGroupInfoDesktop: React.FC<WhatsAppGroupInfoProps> = ({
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
  onDeleteChatForMe,
  onClearChat,
  mediaCount = 0,
  onViewMedia,
  onRefreshStaff,
  isRefreshingStaff = false,
  onSearchStaff
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  // Group Settings state
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [settingsDraft, setSettingsDraft] = useState<ThreadSettings>({
    allow_member_message_delete: groupSettings?.allow_member_message_delete ?? false,
    allow_member_clear_chat: groupSettings?.allow_member_clear_chat ?? false,
    allow_member_info_edit: groupSettings?.allow_member_info_edit ?? false,
    track_reply_status: groupSettings?.track_reply_status ?? false,
  });
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  // Delete Group & Clear Chat modals state
  const [isDeleteGroupModalOpen, setIsDeleteGroupModalOpen] = useState(false);
  const [isDeletingGroup, setIsDeletingGroup] = useState(false);
  const [isClearChatModalOpen, setIsClearChatModalOpen] = useState(false);
  const [isClearingChat, setIsClearingChat] = useState(false);

  // Add participants state
  const [isAddingParticipants, setIsAddingParticipants] = useState(false);
  const [selectedStaffIds, setSelectedStaffIds] = useState<string[]>([]);
  const [addSearchQuery, setAddSearchQuery] = useState('');
  const [isSubmittingAdd, setIsSubmittingAdd] = useState(false);

  // Remove participant state
  const [memberToRemove, setMemberToRemove] = useState<GroupMemberItem | null>(null);
  const [isSubmittingRemove, setIsSubmittingRemove] = useState(false);

  // Edit Title & Description state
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

  return (
    <div style={styles.container}>
      {/* 1. Header */}
      <div style={styles.header}>
        <div style={styles.headerTitleRow}>
          <button style={styles.closeBtn} onClick={onClose} type="button" aria-label="Close">
            <X size={20} color="#54656F" />
          </button>
          <span style={styles.headerTitle}>
            {isAddingParticipants ? 'Add participants' : 'Group info'}
          </span>
        </div>
      </div>

      {isAddingParticipants ? (
        <div style={styles.scrollBody}>
          <div style={{ padding: '0.75rem 1rem', backgroundColor: '#ffffff', borderBottom: '1px solid #E2E8F0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ ...styles.searchBar, flex: 1, margin: 0 }}>
                <Search size={16} color="#667781" />
                <input
                  type="text"
                  className="bare-input"
                  data-bare-input="true"
                  placeholder="Search staff to add..."
                  value={addSearchQuery}
                  onChange={(e) => {
                    const val = e.target.value;
                    setAddSearchQuery(val);
                    if (onSearchStaff) onSearchStaff(val);
                  }}
                  style={styles.searchInput}
                  autoFocus
                />
              </div>
              {onRefreshStaff && (
                <button
                  type="button"
                  onClick={() => onRefreshStaff()}
                  disabled={isRefreshingStaff}
                  title="Refresh staff directory"
                  style={styles.refreshBtn}
                >
                  <RefreshCw size={16} color="#008069" className={isRefreshingStaff ? 'animate-spin' : ''} />
                </button>
              )}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem' }}>
              <span style={{ fontSize: '0.8rem', color: '#667781' }}>
                {selectedStaffIds.length} of {availableStaff.length} selected
              </span>
              {filteredAvailableStaff.length > 0 && (
                <button
                  type="button"
                  onClick={toggleSelectAllStaff}
                  data-testid="add-participants-select-all-btn"
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#008069',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '2px 4px'
                  }}
                >
                  <div style={{
                    width: '16px',
                    height: '16px',
                    borderRadius: '50%',
                    border: areAllAvailableStaffSelected ? 'none' : '1.5px solid #008069',
                    background: areAllAvailableStaffSelected ? '#008069' : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                    {areAllAvailableStaffSelected && <Check size={10} color="#FFFFFF" strokeWidth={3} />}
                  </div>
                  <span>{areAllAvailableStaffSelected ? 'Deselect All' : `Select All (${filteredAvailableStaff.length})`}</span>
                </button>
              )}
            </div>
          </div>

          <div style={{ ...styles.sectionCard, flex: 1 }}>
            {filteredAvailableStaff.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem 1rem', color: '#64748B' }}>
                {availableStaff.length === 0
                  ? 'All staff members are already in this group.'
                  : 'No staff members match your search.'}
              </div>
            ) : (
              filteredAvailableStaff.map((staff) => {
                const isSelected = selectedStaffIds.includes(staff.id);
                return (
                  <div
                    key={staff.id}
                    style={{
                      ...styles.staffPickerRow,
                      backgroundColor: isSelected ? '#F0FDF4' : 'transparent',
                    }}
                    onClick={() => toggleSelectStaff(staff.id)}
                  >
                    <div style={{ ...styles.memberAvatar, backgroundColor: staff.avatarBg || '#E0F2FE' }}>
                      <span style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0369A1' }}>
                        {staff.avatarText || staff.name.slice(0, 2).toUpperCase()}
                      </span>
                    </div>
                    <div style={styles.memberInfo}>
                      <div style={styles.memberName}>
                        {staff.name}
                        {staff.principalType === 'team' && (
                          <span style={{ marginLeft: 6, fontSize: '0.7rem', fontWeight: 700, padding: '1px 6px', borderRadius: 999, backgroundColor: '#DCFCE7', color: '#166534' }}>
                            TEAM
                          </span>
                        )}
                      </div>
                      <div style={styles.memberRoleSubtitle}>
                        {staff.role || 'Staff Member'}
                      </div>
                      {staff.principalType === 'team' && staff.memberNames && staff.memberNames.length > 0 && (
                        <TeamMembersPreview names={staff.memberNames} previewCount={5} />
                      )}
                    </div>
                    <div
                      style={{
                        ...styles.checkboxCircle,
                        backgroundColor: isSelected ? '#008069' : '#FFFFFF',
                        borderColor: isSelected ? '#008069' : '#CBD5E1'
                      }}
                    >
                      {isSelected && <Check size={14} color="#FFFFFF" strokeWidth={3} />}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div style={styles.footerActionContainer}>
            <button
              type="button"
              style={styles.cancelBtn}
              onClick={() => {
                setIsAddingParticipants(false);
                setSelectedStaffIds([]);
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              style={{
                ...styles.primarySubmitBtn,
                opacity: selectedStaffIds.length === 0 || isSubmittingAdd ? 0.6 : 1,
                cursor: selectedStaffIds.length === 0 || isSubmittingAdd ? 'not-allowed' : 'pointer'
              }}
              disabled={selectedStaffIds.length === 0 || isSubmittingAdd}
              onClick={handleConfirmAddParticipants}
            >
              {isSubmittingAdd ? 'Adding...' : `Add Selected (${selectedStaffIds.length})`}
            </button>
          </div>
        </div>
      ) : (
        /* 2. Scrollable Body */
        <div style={styles.scrollBody}>
          {/* Profile Header */}
          <div style={styles.profileSection}>
            <div style={{ ...GROUP_AVATAR_WRAPPER_STYLE, marginBottom: '1rem' }}>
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
                  <span style={{ fontSize: '3rem', fontWeight: 700, color: '#334155' }}>
                    {groupAvatarText}
                  </span>
                )}
              </div>
              {canEditInfo && onUpdateGroupInfo && (
                <button
                  type="button"
                  title="Change group icon"
                  aria-label="Change group icon"
                  data-testid="desktop-edit-group-icon-btn"
                  onClick={() => setIsIconPickerOpen(true)}
                  style={GROUP_AVATAR_EDIT_BADGE_STYLE}
                >
                  <Camera size={16} color="#FFFFFF" />
                </button>
              )}
            </div>

            {isEditingTitle ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%', maxWidth: '320px', margin: '0.5rem auto' }}>
                <input
                  type="text"
                  value={editedTitle}
                  onChange={(e) => setEditedTitle(e.target.value)}
                  onKeyDown={async (e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      if (!editedTitle.trim() || !onUpdateGroupInfo) return;
                      setIsSavingTitle(true);
                      try {
                        await onUpdateGroupInfo(editedTitle.trim(), groupDescription);
                        setIsEditingTitle(false);
                      } finally {
                        setIsSavingTitle(false);
                      }
                    } else if (e.key === 'Escape') {
                      setIsEditingTitle(false);
                      setEditedTitle(groupTitle);
                    }
                  }}
                  autoFocus
                  style={{
                    flex: 1,
                    padding: '6px 10px',
                    borderRadius: '6px',
                    border: '1.5px solid #008069',
                    fontSize: '1.1rem',
                    fontWeight: 600,
                    outline: 'none',
                    color: '#111B21'
                  }}
                />
                <button
                  type="button"
                  title="Save title"
                  disabled={isSavingTitle || !editedTitle.trim()}
                  onClick={async () => {
                    if (!editedTitle.trim() || !onUpdateGroupInfo) return;
                    setIsSavingTitle(true);
                    try {
                      await onUpdateGroupInfo(editedTitle.trim(), groupDescription);
                      setIsEditingTitle(false);
                    } finally {
                      setIsSavingTitle(false);
                    }
                  }}
                  style={{
                    padding: '6px',
                    borderRadius: '6px',
                    border: 'none',
                    backgroundColor: '#008069',
                    color: '#FFFFFF',
                    cursor: 'pointer'
                  }}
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
                  style={{
                    padding: '6px',
                    borderRadius: '6px',
                    border: '1px solid #CBD5E1',
                    backgroundColor: '#F8FAFC',
                    color: '#64748B',
                    cursor: 'pointer'
                  }}
                >
                  <X size={16} />
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                <h3 style={styles.groupTitleText}>{groupTitle}</h3>
                {canEditInfo && onUpdateGroupInfo && (
                  <button
                    type="button"
                    title="Edit group name"
                    onClick={() => {
                      setEditedTitle(groupTitle);
                      setIsEditingTitle(true);
                    }}
                    style={{
                      border: 'none',
                      background: 'none',
                      cursor: 'pointer',
                      padding: '4px',
                      color: '#54656F',
                      display: 'flex',
                      alignItems: 'center'
                    }}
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

          {/* Group Description */}
          <div style={styles.sectionCard}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
              <div style={styles.sectionLabel}>Description</div>
              {canEditInfo && onUpdateGroupInfo && !isEditingDescription && (
                <button
                  type="button"
                  title="Edit description"
                  onClick={() => {
                    setEditedDescription(groupDescription || '');
                    setIsEditingDescription(true);
                  }}
                  style={{
                    border: 'none',
                    background: 'none',
                    cursor: 'pointer',
                    padding: '4px',
                    color: '#54656F',
                    display: 'flex',
                    alignItems: 'center'
                  }}
                >
                  <Pencil size={14} />
                </button>
              )}
            </div>
            {isEditingDescription ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '4px' }}>
                <textarea
                  value={editedDescription}
                  onChange={(e) => setEditedDescription(e.target.value)}
                  rows={3}
                  autoFocus
                  placeholder="Add group description..."
                  style={{
                    width: '100%',
                    padding: '8px 10px',
                    borderRadius: '6px',
                    border: '1.5px solid #008069',
                    fontSize: '0.9rem',
                    outline: 'none',
                    color: '#111B21',
                    resize: 'vertical',
                    fontFamily: 'inherit'
                  }}
                />
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                  <button
                    type="button"
                    disabled={isSavingDescription}
                    onClick={() => {
                      setIsEditingDescription(false);
                      setEditedDescription(groupDescription || '');
                    }}
                    style={{
                      padding: '4px 10px',
                      borderRadius: '6px',
                      border: '1px solid #CBD5E1',
                      backgroundColor: '#F8FAFC',
                      fontSize: '0.8rem',
                      color: '#64748B',
                      cursor: 'pointer'
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={isSavingDescription}
                    onClick={async () => {
                      if (!onUpdateGroupInfo) return;
                      setIsSavingDescription(true);
                      try {
                        await onUpdateGroupInfo(groupTitle, editedDescription.trim());
                        setIsEditingDescription(false);
                      } finally {
                        setIsSavingDescription(false);
                      }
                    }}
                    style={{
                      padding: '4px 12px',
                      borderRadius: '6px',
                      border: 'none',
                      backgroundColor: '#008069',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      color: '#FFFFFF',
                      cursor: 'pointer'
                    }}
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

          {/* Media, links, and docs Section */}
          <div
            style={styles.mediaCard}
            onClick={onViewMedia}
            role="button"
            tabIndex={0}
            title="View media, links, and docs"
          >
            <div style={styles.mediaRow}>
              <span style={styles.mediaLabel}>Media, links, and docs</span>
              <div style={styles.mediaRight}>
                <span style={styles.mediaCountText}>{mediaCount}</span>
                <ChevronRight size={18} color="#667781" />
              </div>
            </div>
          </div>

          {/* Members / Participants Section */}
          <div style={styles.sectionCard}>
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

            {/* Search Input Filter */}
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

            {/* Add Member Row */}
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

            {/* Member List */}
            <div style={styles.memberList}>
              {filteredMembers.map((member) => {
                const isCurrentUser = member.isSelf || (currentUserId && member.id === currentUserId);
                return (
                  <div
                    key={member.id}
                    style={styles.memberItem}
                    onClick={() => !isCurrentUser && onSelectMember && onSelectMember(member)}
                    title={isCurrentUser ? member.name : `Message ${member.name}`}
                  >
                    {/* Member Avatar */}
                    <div style={{ ...styles.memberAvatar, backgroundColor: member.avatarBg || '#DCFCE7' }}>
                      <span style={{ fontSize: '0.95rem', fontWeight: 700, color: '#334155' }}>
                        {member.avatarText || member.name.slice(0, 2).toUpperCase()}
                      </span>
                    </div>

                    {/* Member Details */}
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
                        <TeamMembersPreview names={member.memberNames} previewCount={5} />
                      )}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      {onSelectMember && !isCurrentUser && (
                        <button
                          style={styles.messageBtn}
                          type="button"
                          aria-label={`Message ${member.name}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectMember(member);
                          }}
                        >
                          <MessageSquare size={16} color="#008069" />
                        </button>
                      )}

                      {onRemoveMember && !isCurrentUser && (
                        <button
                          style={styles.removeBtn}
                          type="button"
                          title={`Remove ${member.name} from group`}
                          aria-label={`Remove ${member.name}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setMemberToRemove(member);
                          }}
                        >
                          <UserMinus size={16} color="#EA4335" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Group Settings Section (Admin Only) */}
          {isAdmin && (
            <div style={styles.sectionCard}>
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

          {/* Danger Actions Section */}
          <div style={styles.sectionCard}>
            {onClearChat && (
              <div
                style={styles.dangerRow}
                onClick={() => setIsClearChatModalOpen(true)}
              >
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
              <div
                style={styles.dangerRow}
                onClick={() => setIsDeleteGroupModalOpen(true)}
              >
                <Trash2 size={18} color="#EA4335" />
                <span style={{ ...styles.dangerText, fontWeight: 700 }}>Delete group</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Group Settings Modal (Apple HIG Cupertino Switch Sheet) */}
      {isSettingsModalOpen && (
        <div style={styles.modalBackdrop} onClick={() => !isSavingSettings && setIsSettingsModalOpen(false)}>
          <div style={styles.settingsModalContent} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #E2E8F0', paddingBottom: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Settings size={20} color="#008069" />
                <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: '#111B21' }}>Group Permissions</h4>
              </div>
              <button
                type="button"
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}
                onClick={() => setIsSettingsModalOpen(false)}
              >
                <X size={18} color="#64748B" />
              </button>
            </div>

            <div>
              {GROUP_PERMISSION_TOGGLES.map((item, idx) => {
                const enabled = Boolean(settingsDraft[item.key]);
                return (
                  <div
                    key={item.key}
                    style={{
                      ...styles.settingToggleItem,
                      borderBottom: idx === GROUP_PERMISSION_TOGGLES.length - 1 ? 'none' : styles.settingToggleItem.borderBottom,
                    }}
                  >
                    <div>
                      <div style={styles.settingToggleLabel}>{item.label}</div>
                      <div style={styles.settingToggleSublabel}>{item.sublabel}</div>
                    </div>
                    <button
                      type="button"
                      aria-label={item.label}
                      style={{
                        ...styles.toggleSwitch,
                        backgroundColor: enabled ? '#008069' : '#CBD5E1',
                        justifyContent: enabled ? 'flex-end' : 'flex-start',
                      }}
                      onClick={() => setSettingsDraft((prev) => ({ ...prev, [item.key]: !prev[item.key] }))}
                    >
                      <div style={styles.toggleThumb} />
                    </button>
                  </div>
                );
              })}
            </div>

            <div style={styles.confirmActionRow}>
              <button
                type="button"
                style={styles.cancelBtn}
                disabled={isSavingSettings}
                onClick={() => setIsSettingsModalOpen(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                style={styles.primarySubmitBtn}
                disabled={isSavingSettings}
                onClick={async () => {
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
              >
                {isSavingSettings ? 'Saving...' : 'Save Permissions'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Group Modal */}
      {isDeleteGroupModalOpen && (
        <div style={styles.modalBackdrop} onClick={() => !isDeletingGroup && setIsDeleteGroupModalOpen(false)}>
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
                onClick={() => setIsDeleteGroupModalOpen(false)}
              >
                Cancel
              </button>
              <button
                style={styles.confirmDeleteBtn}
                type="button"
                disabled={isDeletingGroup}
                onClick={async () => {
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
              >
                {isDeletingGroup ? 'Deleting...' : 'Delete Group'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Clear Chat Modal */}
      {isClearChatModalOpen && (
        <div style={styles.modalBackdrop} onClick={() => !isClearingChat && setIsClearChatModalOpen(false)}>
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
                onClick={() => setIsClearChatModalOpen(false)}
              >
                Cancel
              </button>
              <button
                style={styles.confirmDeleteBtn}
                type="button"
                disabled={isClearingChat}
                onClick={async () => {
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
              >
                {isClearingChat ? 'Clearing...' : 'Clear Chat'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Confirmation Modal for Removing Participant (Zero native confirm) */}
      {memberToRemove && (
        <div style={styles.modalBackdrop} onClick={() => !isSubmittingRemove && setMemberToRemove(null)}>
          <div style={styles.confirmModalContent} onClick={(e) => e.stopPropagation()}>
            <div style={styles.dangerIconCircle}>
              <UserMinus size={24} color="#EA4335" />
            </div>
            <h4 style={styles.confirmTitle}>Remove participant?</h4>
            <p style={styles.confirmDesc}>
              Remove <strong>{memberToRemove.name}</strong> from <strong>{groupTitle}</strong>? They will no longer receive group messages.
            </p>
            <div style={styles.confirmActionRow}>
              <button
                style={styles.cancelBtn}
                type="button"
                disabled={isSubmittingRemove}
                onClick={() => setMemberToRemove(null)}
              >
                Cancel
              </button>
              <button
                style={styles.confirmDeleteBtn}
                type="button"
                disabled={isSubmittingRemove}
                onClick={handleConfirmRemoveParticipant}
              >
                {isSubmittingRemove ? 'Removing...' : 'Remove'}
              </button>
            </div>
          </div>
        </div>
      )}

      {isIconPickerOpen && onUpdateGroupInfo && (
        <WhatsAppGroupIconPickerModal
          key={`${groupId}-icon-${groupAvatarText}-${groupAvatarBg}`}
          initialIcon={groupAvatarText}
          initialColor={groupAvatarBg}
          variant="desktop"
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
