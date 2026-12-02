import React, { useState } from 'react';
import {
  ArrowLeft,
  MoreVertical,
  Search,
  UserPlus,
  UserMinus,
  LogOut,
  ShieldCheck,
  MessageSquare,
  Users,
  Check,
  X,
  RefreshCw,
  Settings,
  Trash2,
  AlertTriangle,
  ChevronRight,
  Pencil
} from 'lucide-react';
import { WhatsAppGroupInfoProps, GroupMemberItem, ThreadSettings } from './WhatsAppGroupInfo.types';
import { styles } from './WhatsAppGroupInfo.mobile.styles';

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
  const [selectedMemberModal, setSelectedMemberModal] = useState<GroupMemberItem | null>(null);

  // Group Settings state
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [settingsDraft, setSettingsDraft] = useState<ThreadSettings>({
    allow_member_message_delete: groupSettings?.allow_member_message_delete ?? false,
    allow_member_clear_chat: groupSettings?.allow_member_clear_chat ?? false,
    allow_member_info_edit: groupSettings?.allow_member_info_edit ?? false,
  });
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  // Delete Group & Clear Chat modals state
  const [isDeleteGroupModalOpen, setIsDeleteGroupModalOpen] = useState(false);
  const [isDeletingGroup, setIsDeletingGroup] = useState(false);
  const [isClearChatModalOpen, setIsClearChatModalOpen] = useState(false);
  const [isClearingChat, setIsClearingChat] = useState(false);

  // Add Participants state
  const [isAddingParticipants, setIsAddingParticipants] = useState(false);
  const [selectedStaffIds, setSelectedStaffIds] = useState<string[]>([]);
  const [addSearchQuery, setAddSearchQuery] = useState('');
  const [isSubmittingAdd, setIsSubmittingAdd] = useState(false);

  // Remove Participant confirmation state
  const [memberToRemove, setMemberToRemove] = useState<GroupMemberItem | null>(null);
  const [isSubmittingRemove, setIsSubmittingRemove] = useState(false);

  // Edit Title & Description state
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editedTitle, setEditedTitle] = useState(groupTitle);
  const [isSavingTitle, setIsSavingTitle] = useState(false);

  const [isEditingDescription, setIsEditingDescription] = useState(false);
  const [editedDescription, setEditedDescription] = useState(groupDescription || '');
  const [isSavingDescription, setIsSavingDescription] = useState(false);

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

  // Calculate available staff (not already in the group)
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

  // ── Render Add Participants View if active ──
  if (isAddingParticipants) {
    return (
      <div style={styles.container}>
        <header style={styles.header}>
          <div style={styles.headerLeft}>
            <button
              style={styles.iconBtn}
              onClick={() => {
                setIsAddingParticipants(false);
                setSelectedStaffIds([]);
                setAddSearchQuery('');
              }}
              type="button"
              aria-label="Back"
            >
              <ArrowLeft size={22} color="#ffffff" />
            </button>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={styles.headerTitle}>Add participants</span>
              <span style={{ fontSize: '0.75rem', color: '#DCFCE7' }}>
                {selectedStaffIds.length} of {availableStaff.length} selected
              </span>
            </div>
          </div>
        </header>

        {/* Search */}
        <div style={{ padding: '0.5rem 1rem', backgroundColor: '#ffffff', borderBottom: '1px solid #E2E8F0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ ...styles.searchBar, flex: 1, margin: 0 }}>
              <Search size={16} color="#667781" />
              <input
                type="text"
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
              {addSearchQuery && (
                <button
                  type="button"
                  onClick={() => setAddSearchQuery('')}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                >
                  <X size={16} color="#667781" />
                </button>
              )}
            </div>
            {onRefreshStaff && (
              <button
                type="button"
                onClick={() => onRefreshStaff()}
                disabled={isRefreshingStaff}
                title="Refresh staff directory"
                style={{
                  background: '#F0F2F5',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '6px 8px',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <RefreshCw size={16} color="#008069" className={isRefreshingStaff ? 'animate-spin' : ''} />
              </button>
            )}
          </div>
        </div>

        {/* Selected chips tray */}
        {selectedStaffIds.length > 0 && (
          <div style={styles.selectedChipsTray}>
            {selectedStaffIds.map((id) => {
              const staff = staffList.find((s) => s.id === id);
              if (!staff) return null;
              return (
                <div key={id} style={styles.selectedChip} onClick={() => toggleSelectStaff(id)}>
                  <div style={styles.chipAvatar}>
                    {staff.avatarText || staff.name.slice(0, 2).toUpperCase()}
                  </div>
                  <span style={styles.chipName}>{staff.name.split(' ')[0]}</span>
                  <X size={12} color="#54656F" />
                </div>
              );
            })}
          </div>
        )}

        {/* Toolbar with count and select all */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '6px 16px',
          backgroundColor: '#F8FAFC',
          borderBottom: '1px solid #E2E8F0',
          fontSize: '12px',
          color: '#64748B'
        }}>
          <span>{selectedStaffIds.length} of {availableStaff.length} selected</span>
          {filteredAvailableStaff.length > 0 && (
            <button
              type="button"
              onClick={toggleSelectAllStaff}
              data-testid="mobile-add-participants-select-all-btn"
              style={{
                background: 'transparent',
                border: 'none',
                color: '#008069',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                padding: '2px 4px'
              }}
            >
              <div style={{
                width: '14px',
                height: '14px',
                borderRadius: '3px',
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

        {/* Staff list */}
        <div style={{ ...styles.scrollBody, padding: '0.5rem 1rem', backgroundColor: '#ffffff' }}>
          {filteredAvailableStaff.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem 1rem', color: '#64748B' }}>
              {availableStaff.length === 0
                ? 'All available staff members are already in this group.'
                : 'No staff members match your search.'}
            </div>
          ) : (
            filteredAvailableStaff.map((staff) => {
              const isSelected = selectedStaffIds.includes(staff.id);
              return (
                <div
                  key={staff.id}
                  style={styles.staffPickerItem}
                  onClick={() => toggleSelectStaff(staff.id)}
                >
                  <div style={{ ...styles.memberAvatar, backgroundColor: staff.avatarBg || '#E0F2FE' }}>
                    <span style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0369A1' }}>
                      {staff.avatarText || staff.name.slice(0, 2).toUpperCase()}
                    </span>
                  </div>
                  <div style={styles.memberInfo}>
                    <div style={styles.memberName}>{staff.name}</div>
                    <div style={styles.memberRoleSubtitle}>
                      {staff.role || 'Staff Member'}
                    </div>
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

        {/* Sticky Bottom Action */}
        <div style={styles.footerActionContainer}>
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
            {isSubmittingAdd ? (
              'Adding participants...'
            ) : (
              <>
                <UserPlus size={18} color="#FFFFFF" />
                <span>
                  Add {selectedStaffIds.length > 0 ? `${selectedStaffIds.length} ` : ''}
                  {selectedStaffIds.length === 1 ? 'Participant' : 'Participants'}
                </span>
              </>
            )}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* 1. Emerald Top App Bar */}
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

      {/* 2. Scrollable Body */}
      <div style={styles.scrollBody}>
        {/* Profile Header Card */}
        <div style={styles.profileCard}>
          <div style={{ ...styles.avatarLarge, backgroundColor: groupAvatarBg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {groupAvatarIcon ? (
              groupAvatarIcon
            ) : (
              <span style={{ fontSize: '2.5rem', fontWeight: 700, color: '#334155' }}>
                {groupAvatarText}
              </span>
            )}
          </div>

            {isEditingTitle ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%', maxWidth: '280px', margin: '0.5rem auto' }}>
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
                    fontSize: '1rem',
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
                <h2 style={styles.groupTitleText}>{groupTitle}</h2>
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

          {/* Group Description Card */}
          <div style={styles.card}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
              <div style={styles.cardLabel}>Description</div>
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
                    fontSize: '0.85rem',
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
                      fontSize: '0.75rem',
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
                      fontSize: '0.75rem',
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

        {/* Media Glance Bar */}
        <div style={{ ...styles.card, cursor: 'pointer' }} onClick={onViewMedia}>
          <div style={styles.mediaRow}>
            <span style={{ fontSize: '0.9rem', fontWeight: 600, color: '#111B21' }}>
              Media, links, and docs
            </span>
            <span style={{ fontSize: '0.85rem', color: '#667781' }}>{mediaCount} ›</span>
          </div>
        </div>

        {/* Members / Participants Section */}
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
                  onClick={() => {
                    if (isCurrentUser) return;
                    if (onSelectMember) {
                      onSelectMember(member);
                    } else {
                      setSelectedMemberModal(member);
                    }
                  }}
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
                      {member.isAdmin && (
                        <span style={styles.adminBadge}>Group Admin</span>
                      )}
                    </div>

                    <div style={styles.memberRoleSubtitle}>
                      {member.isAdmin ? 'Group Admin' : (member.role || 'Member')}
                    </div>
                  </div>

                  {/* Remove Participant Button */}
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

        {/* Group Settings Card (Admin Only) */}
        {isAdmin && (
          <div style={styles.card}>
            <div
              style={styles.settingsRow}
              onClick={() => {
                setSettingsDraft({
                  allow_member_message_delete: groupSettings?.allow_member_message_delete ?? false,
                  allow_member_clear_chat: groupSettings?.allow_member_clear_chat ?? false,
                  allow_member_info_edit: groupSettings?.allow_member_info_edit ?? false,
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

        {/* Danger Actions Card */}
        <div style={styles.card}>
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

      {/* Group Settings Modal for Mobile */}
      {isSettingsModalOpen && (
        <div style={styles.modalBackdrop} onClick={() => !isSavingSettings && setIsSettingsModalOpen(false)}>
          <div style={styles.settingsModalContent} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #E2E8F0', paddingBottom: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Settings size={20} color="#008069" />
                <h4 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: '#111B21' }}>Group Permissions</h4>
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
              {/* Toggle 1: Delete Messages */}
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
                    justifyContent: settingsDraft.allow_member_message_delete ? 'flex-end' : 'flex-start',
                  }}
                  onClick={() => setSettingsDraft((prev) => ({ ...prev, allow_member_message_delete: !prev.allow_member_message_delete }))}
                >
                  <div style={styles.toggleThumb} />
                </button>
              </div>

              {/* Toggle 2: Clear Chat */}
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
                    justifyContent: settingsDraft.allow_member_clear_chat ? 'flex-end' : 'flex-start',
                  }}
                  onClick={() => setSettingsDraft((prev) => ({ ...prev, allow_member_clear_chat: !prev.allow_member_clear_chat }))}
                >
                  <div style={styles.toggleThumb} />
                </button>
              </div>

              {/* Toggle 3: Edit Group Info */}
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
                    justifyContent: settingsDraft.allow_member_info_edit ? 'flex-end' : 'flex-start',
                  }}
                  onClick={() => setSettingsDraft((prev) => ({ ...prev, allow_member_info_edit: !prev.allow_member_info_edit }))}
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

      {/* Delete Group Modal for Mobile */}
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

      {/* Clear Chat Modal for Mobile */}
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

      {/* Member Action Bottom Sheet */}
      {selectedMemberModal && (
        <div style={styles.modalBackdrop} onClick={() => setSelectedMemberModal(null)}>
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
              onClick={() => {
                const target = selectedMemberModal;
                setSelectedMemberModal(null);
                onClose();
                if (onSelectMember) onSelectMember(target);
              }}
            >
              <MessageSquare size={18} color="#008069" />
              <span>Message {selectedMemberModal.name}</span>
            </button>

            {onRemoveMember && !(selectedMemberModal.isSelf || (currentUserId && selectedMemberModal.id === currentUserId)) && (
              <button
                style={styles.modalDangerBtn}
                type="button"
                onClick={() => {
                  const target = selectedMemberModal;
                  setSelectedMemberModal(null);
                  setMemberToRemove(target);
                }}
              >
                <UserMinus size={18} color="#EA4335" />
                <span>Remove {selectedMemberModal.name} from group</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Custom Confirmation Modal for Removing Participant (Zero native confirm) */}
      {memberToRemove && (
        <div style={styles.modalBackdrop} onClick={() => !isSubmittingRemove && setMemberToRemove(null)}>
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
    </div>
  );
};
