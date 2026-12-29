import React from 'react';
import { ArrowLeft, Search, UserPlus, Check, X, RefreshCw } from 'lucide-react';
import { GroupMemberItem } from './WhatsAppGroupInfo.types';
import { styles } from './WhatsAppGroupInfoAddParticipants.mobile.styles';
import { TeamMembersPreview } from './TeamMembersPreview';

export interface WhatsAppGroupInfoAddParticipantsMobileProps {
  staffList: GroupMemberItem[];
  availableStaff: GroupMemberItem[];
  filteredAvailableStaff: GroupMemberItem[];
  selectedStaffIds: string[];
  addSearchQuery: string;
  isSubmittingAdd: boolean;
  isRefreshingStaff: boolean;
  areAllAvailableStaffSelected: boolean;
  onBack: () => void;
  onSearchChange: (value: string) => void;
  onClearSearch: () => void;
  onRefreshStaff?: () => void;
  onToggleSelectStaff: (id: string) => void;
  onToggleSelectAll: () => void;
  onConfirmAdd: () => void;
}

export const WhatsAppGroupInfoAddParticipantsMobile: React.FC<WhatsAppGroupInfoAddParticipantsMobileProps> = ({
  staffList,
  availableStaff,
  filteredAvailableStaff,
  selectedStaffIds,
  addSearchQuery,
  isSubmittingAdd,
  isRefreshingStaff,
  areAllAvailableStaffSelected,
  onBack,
  onSearchChange,
  onClearSearch,
  onRefreshStaff,
  onToggleSelectStaff,
  onToggleSelectAll,
  onConfirmAdd
}) => {
  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <div style={styles.headerLeft}>
          <button
            style={styles.iconBtn}
            onClick={onBack}
            type="button"
            aria-label="Back"
          >
            <ArrowLeft size={22} color="#ffffff" />
          </button>
          <div style={styles.headerTitleCol}>
            <span style={styles.headerTitle}>Add participants</span>
            <span style={styles.headerSubtitle}>
              {selectedStaffIds.length} of {availableStaff.length} selected
            </span>
          </div>
        </div>
      </header>

      <div style={styles.searchWrapper}>
        <div style={styles.searchRow}>
          <div style={styles.searchBar}>
            <Search size={16} color="#667781" />
            <input
              type="text"
              className="bare-input"
              data-bare-input="true"
              placeholder="Search staff to add..."
              value={addSearchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              style={styles.searchInput}
              autoFocus
            />
            {addSearchQuery && (
              <button
                type="button"
                onClick={onClearSearch}
                style={styles.clearSearchBtn}
                aria-label="Clear search"
              >
                <X size={16} color="#667781" />
              </button>
            )}
          </div>
          {onRefreshStaff && (
            <button
              type="button"
              onClick={onRefreshStaff}
              disabled={isRefreshingStaff}
              title="Refresh staff directory"
              style={styles.refreshBtn}
            >
              <RefreshCw size={16} color="#008069" className={isRefreshingStaff ? 'animate-spin' : ''} />
            </button>
          )}
        </div>
      </div>

      {selectedStaffIds.length > 0 && (
        <div style={styles.selectedChipsTray}>
          {selectedStaffIds.map((id) => {
            const staff = staffList.find((s) => s.id === id);
            if (!staff) return null;
            return (
              <div key={id} style={styles.selectedChip} onClick={() => onToggleSelectStaff(id)}>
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

      <div style={styles.selectionToolbar}>
        <span>{selectedStaffIds.length} of {availableStaff.length} selected</span>
        {filteredAvailableStaff.length > 0 && (
          <button
            type="button"
            onClick={onToggleSelectAll}
            data-testid="mobile-add-participants-select-all-btn"
            style={styles.selectAllBtn}
          >
            <div
              style={{
                ...styles.selectAllBox,
                border: areAllAvailableStaffSelected ? 'none' : '1.5px solid #008069',
                background: areAllAvailableStaffSelected ? '#008069' : 'transparent'
              }}
            >
              {areAllAvailableStaffSelected && <Check size={10} color="#FFFFFF" strokeWidth={3} />}
            </div>
            <span>{areAllAvailableStaffSelected ? 'Deselect All' : `Select All (${filteredAvailableStaff.length})`}</span>
          </button>
        )}
      </div>

      <div style={styles.listBody}>
        {filteredAvailableStaff.length === 0 ? (
          <div style={styles.emptyState}>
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
                style={{
                  ...styles.staffPickerItem,
                  backgroundColor: isSelected ? '#F0FDF4' : 'transparent',
                }}
                onClick={() => onToggleSelectStaff(staff.id)}
              >
                <div style={{ ...styles.memberAvatar, backgroundColor: staff.avatarBg || '#E0F2FE' }}>
                  <span style={styles.avatarInitials}>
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
                    <TeamMembersPreview names={staff.memberNames} previewCount={4} />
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
          style={{
            ...styles.primarySubmitBtn,
            opacity: selectedStaffIds.length === 0 || isSubmittingAdd ? 0.6 : 1,
            cursor: selectedStaffIds.length === 0 || isSubmittingAdd ? 'not-allowed' : 'pointer'
          }}
          disabled={selectedStaffIds.length === 0 || isSubmittingAdd}
          onClick={onConfirmAdd}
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
};
