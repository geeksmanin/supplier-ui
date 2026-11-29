import React, { useState } from 'react';
import { X, Check, Users, ArrowRight, ArrowLeft } from 'lucide-react';
import { WhatsAppCreateGroupModalProps } from './WhatsAppCreateGroupModal.types';

const PRESET_GROUP_ICONS = ['👥', '📦', '🚚', '🏢', '🛠️', '💼', '🛒', '⚡', '🎯', '💻', '💰', '🔒', '🏷️', '📋', '🌟', '🏭'];
const PRESET_GROUP_COLORS = ['#DCFCE7', '#E0F2FE', '#FEF3C7', '#F3E8FF', '#FCE7F3', '#FFEDD5', '#E2E8F0', '#CCFBF1'];

const styles = {
  container: {
    position: 'fixed',
    inset: 0,
    zIndex: 100,
    background: '#FFFFFF',
    display: 'flex',
    flexDirection: 'column',
    paddingBottom: 'env(safe-area-inset-bottom, 0px)',
    boxSizing: 'border-box'
  } as React.CSSProperties,
  header: {
    minHeight: 'calc(56px + env(safe-area-inset-top, 0px))',
    background: '#008069',
    color: '#FFFFFF',
    display: 'flex',
    alignItems: 'center',
    padding: 'calc(0.5rem + env(safe-area-inset-top, 0px)) 16px 0.5rem 16px',
    gap: '16px',
    boxSizing: 'border-box',
    flexShrink: 0,
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
  } as React.CSSProperties,
  headerBtn: { background: 'none', border: 'none', color: '#FFFFFF', cursor: 'pointer', padding: 0 } as React.CSSProperties,
  headerTitle: { fontSize: '18px', fontWeight: 600 } as React.CSSProperties,
  headerSubtitle: { fontSize: '12px', opacity: 0.85 } as React.CSSProperties,
  nextBtn: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    background: '#25D366',
    border: 'none',
    color: '#FFFFFF',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer'
  } as React.CSSProperties,
  searchContainer: { padding: '8px 16px', borderBottom: '1px solid #F1F5F9', flexShrink: 0 } as React.CSSProperties,
  searchInput: {
    width: '100%',
    padding: '7px 12px',
    border: '1px solid #E2E8F0',
    borderRadius: '8px',
    fontSize: '13.5px',
    outline: 'none',
    boxSizing: 'border-box'
  } as React.CSSProperties,
  toolbar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '7px 16px',
    background: '#F8FAFC',
    borderBottom: '1px solid #F1F5F9',
    fontSize: '12px',
    color: '#64748B',
    flexShrink: 0
  } as React.CSSProperties,
  selectAllBtn: {
    background: 'transparent',
    border: 'none',
    color: '#008069',
    fontSize: '12px',
    fontWeight: 600,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '2px 4px'
  } as React.CSSProperties,
  listContainer: { flex: 1, overflowY: 'auto' } as React.CSSProperties,
  emptyState: { padding: '24px 16px', textAlign: 'center', color: '#94A3B8', fontSize: '13px' } as React.CSSProperties,
  createBtn: {
    marginTop: 'auto',
    background: '#008069',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '8px',
    padding: '14px',
    fontSize: '16px',
    fontWeight: 700,
    cursor: 'pointer',
    boxShadow: '0 3px 10px rgba(0,128,105,0.3)',
    marginBottom: 'calc(8px + env(safe-area-inset-bottom, 0px))'
  } as React.CSSProperties,
  errorBanner: {
    padding: '8px 16px',
    backgroundColor: '#FEF2F2',
    borderBottom: '1px solid #FCA5A5',
    color: '#B91C1C',
    fontSize: '13px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexShrink: 0
  } as React.CSSProperties,
};

export const WhatsAppCreateGroupModalMobile: React.FC<WhatsAppCreateGroupModalProps> = ({
  isOpen,
  onClose,
  staffList,
  onCreateGroup
}) => {
  const [step, setStep] = useState<'members' | 'details'>('members');
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([]);
  const [groupName, setGroupName] = useState('');
  const [groupDescription, setGroupDescription] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('👥');
  const [selectedColor, setSelectedColor] = useState('#DCFCE7');
  const [showIconPicker, setShowIconPicker] = useState(false);
  const [search, setSearch] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  if (!isOpen) return null;

  const toggleMember = (id: string) => {
    if (validationError) setValidationError(null);
    setSelectedMemberIds((prev) =>
      prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]
    );
  };

  const handleNext = () => {
    if (selectedMemberIds.length === 0) {
      setValidationError('Please select at least 1 team member.');
      return;
    }
    setValidationError(null);
    setStep('details');
  };

  const handleCreate = () => {
    if (!groupName.trim()) {
      setValidationError('Please enter a group subject / name.');
      return;
    }
    setValidationError(null);
    onCreateGroup({
      name: groupName.trim(),
      description: groupDescription.trim(),
      memberIds: selectedMemberIds,
      icon: selectedIcon,
      color: selectedColor
    });
    // Reset
    setGroupName('');
    setGroupDescription('');
    setSelectedMemberIds([]);
    setSelectedIcon('👥');
    setSelectedColor('#DCFCE7');
    setShowIconPicker(false);
    setStep('members');
    onClose();
  };

  const selectedMembers = staffList.filter((s) => selectedMemberIds.includes(s.id));
  const filteredStaff = staffList.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.role.toLowerCase().includes(search.toLowerCase()) ||
    s.branch.toLowerCase().includes(search.toLowerCase())
  );

  const areAllFilteredSelected =
    filteredStaff.length > 0 &&
    filteredStaff.every((s) => selectedMemberIds.includes(s.id));

  const toggleSelectAll = () => {
    if (validationError) setValidationError(null);
    if (areAllFilteredSelected) {
      const filteredIds = new Set(filteredStaff.map((s) => s.id));
      setSelectedMemberIds((prev) => prev.filter((id) => !filteredIds.has(id)));
    } else {
      const newIds = new Set([...selectedMemberIds, ...filteredStaff.map((s) => s.id)]);
      setSelectedMemberIds(Array.from(newIds));
    }
  };

  return (
    <div style={styles.container}>
      {/* Mobile Top Header with Safe Area Inset */}
      <div style={styles.header}>
        <button
          onClick={() => {
            if (step === 'details') setStep('members');
            else onClose();
          }}
          style={styles.headerBtn}
        >
          <ArrowLeft size={24} />
        </button>

        <div style={{ flex: 1 }}>
          <div style={styles.headerTitle}>
            {step === 'members' ? 'New Group' : 'New Group Details'}
          </div>
          <div style={styles.headerSubtitle}>
            {step === 'members'
              ? `${selectedMemberIds.length} of ${staffList.length} selected`
              : 'Provide group subject and team icon'}
          </div>
        </div>

        {step === 'members' && selectedMemberIds.length > 0 && (
          <button
            onClick={handleNext}
            style={styles.nextBtn}
          >
            <ArrowRight size={20} />
          </button>
        )}
      </div>

      {validationError && (
        <div role="alert" style={styles.errorBanner}>
          <span>{validationError}</span>
          <button
            type="button"
            onClick={() => setValidationError(null)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#B91C1C', padding: 0 }}
          >
            <X size={14} />
          </button>
        </div>
      )}

      {step === 'members' ? (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {/* Selected Member Chips Bar */}
          {selectedMembers.length > 0 && (
            <div style={{
              display: 'flex',
              gap: '8px',
              padding: '8px 16px',
              borderBottom: '1px solid #E2E8F0',
              overflowX: 'auto',
              background: '#F8FAFC',
              maxHeight: '76px',
              flexShrink: 0
            }}>
              {selectedMembers.map((m) => (
                <div
                  key={m.id}
                  onClick={() => toggleMember(m.id)}
                  style={{
                    position: 'relative',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    cursor: 'pointer',
                    width: '46px',
                    flexShrink: 0
                  }}
                >
                  <div style={{
                    width: '34px',
                    height: '34px',
                    borderRadius: '50%',
                    background: m.avatarBg || '#DCFCE7',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '12px',
                    fontWeight: 700,
                    color: '#166534'
                  }}>
                    {m.avatarText || m.name.slice(0, 2).toUpperCase()}
                  </div>
                  <span style={{ fontSize: '10px', color: '#111B21', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', width: '100%', textAlign: 'center', marginTop: '2px' }}>
                    {m.name.split(' ')[0]}
                  </span>
                  <div style={{
                    position: 'absolute',
                    top: '-2px',
                    right: '3px',
                    width: '15px',
                    height: '15px',
                    borderRadius: '50%',
                    background: '#64748B',
                    color: '#FFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <X size={10} />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Member Search Bar */}
          <div style={styles.searchContainer}>
            <input
              type="text"
              placeholder="Search contacts..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={styles.searchInput}
            />
          </div>

          {/* List Toolbar / Select All Option */}
          <div style={styles.toolbar}>
            <span style={{ fontWeight: 600 }}>
              Staff Contacts ({filteredStaff.length})
            </span>
            {filteredStaff.length > 0 && (
              <button
                type="button"
                onClick={toggleSelectAll}
                data-testid="mobile-select-all-members-btn"
                style={styles.selectAllBtn}
              >
                <div style={{
                  width: '15px',
                  height: '15px',
                  borderRadius: '3px',
                  border: areAllFilteredSelected ? 'none' : '1.5px solid #008069',
                  background: areAllFilteredSelected ? '#008069' : '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  {areAllFilteredSelected && <Check size={11} color="#FFFFFF" strokeWidth={3} />}
                </div>
                <span>{areAllFilteredSelected ? 'Deselect All' : `Select All (${filteredStaff.length})`}</span>
              </button>
            )}
          </div>

          {/* Member List with Compact Density */}
          <div style={styles.listContainer}>
            {filteredStaff.length === 0 ? (
              <div style={styles.emptyState}>
                No staff members found matching query
              </div>
            ) : (
              filteredStaff.map((staff) => {
                const isSelected = selectedMemberIds.includes(staff.id);
                return (
                  <div
                    key={staff.id}
                    onClick={() => toggleMember(staff.id)}
                    tabIndex={0}
                    role="button"
                    aria-pressed={isSelected}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        toggleMember(staff.id);
                      }
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      padding: '8px 16px',
                      gap: '10px',
                      cursor: 'pointer',
                      background: isSelected ? '#F0FDF4' : '#FFFFFF',
                      borderBottom: '1px solid #F8FAFC'
                    }}
                  >
                    <div style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      background: staff.avatarBg || '#DCFCE7',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '12px',
                      fontWeight: 700,
                      color: '#166534',
                      flexShrink: 0
                    }}>
                      {staff.avatarText || staff.name.slice(0, 2).toUpperCase()}
                    </div>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{
                        fontSize: '13.5px',
                        fontWeight: 600,
                        color: '#111B21',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        lineHeight: '1.25'
                      }}>
                        {staff.name}
                      </div>
                      <div style={{
                        fontSize: '11px',
                        color: '#667781',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        lineHeight: '1.2'
                      }}>
                        {staff.role || 'Staff'}{staff.branch ? ` • ${staff.branch}` : ''}
                      </div>
                    </div>

                    <div style={{
                      width: '18px',
                      height: '18px',
                      borderRadius: '4px',
                      border: isSelected ? 'none' : '1.5px solid #CBD5E1',
                      background: isSelected ? '#008069' : '#FFFFFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}>
                      {isSelected && <Check size={12} color="#FFF" strokeWidth={3} />}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      ) : (
        /* Details Step */
        <div style={{ flex: 1, padding: '24px 16px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                onClick={() => setShowIconPicker(!showIconPicker)}
                title="Change group icon"
                style={{
                  width: '60px',
                  height: '60px',
                  borderRadius: '50%',
                  background: selectedColor,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#008069',
                  border: '2px solid rgba(0, 128, 105, 0.3)',
                  cursor: 'pointer',
                  flexShrink: 0,
                  fontSize: '26px',
                  position: 'relative',
                  outline: 'none',
                  transition: 'all 0.2s cubic-bezier(0.25, 0.1, 0.25, 1)',
                  boxShadow: showIconPicker ? '0 0 0 3px rgba(0, 128, 105, 0.2)' : '0 1px 3px rgba(0,0,0,0.1)'
                }}
              >
                {selectedIcon}
                <div style={{
                  position: 'absolute',
                  bottom: '-2px',
                  right: '-2px',
                  width: '20px',
                  height: '20px',
                  borderRadius: '50%',
                  background: '#008069',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '2px solid #FFFFFF',
                  fontSize: '10px'
                }}>
                  ✏️
                </div>
              </button>

              {/* Mobile Icon Picker Sheet / Popover */}
              {showIconPicker && (
                <>
                  <div
                    style={{ position: 'fixed', inset: 0, zIndex: 110, backgroundColor: 'rgba(0,0,0,0.25)' }}
                    onClick={() => setShowIconPicker(false)}
                  />
                  <div style={{
                    position: 'absolute',
                    top: '68px',
                    left: 0,
                    zIndex: 115,
                    background: '#FFFFFF',
                    borderRadius: '16px',
                    boxShadow: '0 12px 32px rgba(0,0,0,0.22)',
                    border: '1px solid #E2E8F0',
                    padding: '14px',
                    width: '260px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                        Group Icon
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowIconPicker(false)}
                        style={{ background: 'none', border: 'none', padding: '2px', cursor: 'pointer', color: '#64748B' }}
                      >
                        <X size={16} />
                      </button>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
                      {PRESET_GROUP_ICONS.map((icon) => (
                        <button
                          key={icon}
                          type="button"
                          onClick={() => setSelectedIcon(icon)}
                          style={{
                            background: selectedIcon === icon ? selectedColor : '#F8FAFC',
                            border: selectedIcon === icon ? '2px solid #008069' : '1px solid #E2E8F0',
                            borderRadius: '10px',
                            padding: '8px',
                            fontSize: '22px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            transition: 'transform 0.1s ease',
                          }}
                        >
                          {icon}
                        </button>
                      ))}
                    </div>

                    <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em', marginTop: '4px' }}>
                      Theme Color
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
                      {PRESET_GROUP_COLORS.map((color) => (
                        <button
                          key={color}
                          type="button"
                          onClick={() => setSelectedColor(color)}
                          style={{
                            width: '100%',
                            height: '28px',
                            borderRadius: '8px',
                            background: color,
                            border: selectedColor === color ? '2px solid #008069' : '1px solid #CBD5E1',
                            cursor: 'pointer',
                          }}
                        />
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
            <div style={{ flex: 1 }}>
              <input
                type="text"
                placeholder="Type group subject here..."
                value={groupName}
                onChange={(e) => {
                  setGroupName(e.target.value);
                  if (validationError) setValidationError(null);
                }}
                autoFocus
                style={{
                  width: '100%',
                  border: 'none',
                  borderBottom: '2px solid #008069',
                  fontSize: '16px',
                  fontWeight: 600,
                  padding: '6px 0',
                  outline: 'none'
                }}
              />
            </div>
          </div>

          <div>
            <label style={{ fontSize: '13px', fontWeight: 600, color: '#475569', display: 'block', marginBottom: '6px' }}>
              Group Operational Description
            </label>
            <textarea
              placeholder="e.g. Primary team for Night Shift Picking, cold-pack insulin checking and staging..."
              value={groupDescription}
              onChange={(e) => setGroupDescription(e.target.value)}
              rows={3}
              style={{
                width: '100%',
                border: '1px solid #CBD5E1',
                borderRadius: '8px',
                padding: '10px',
                fontSize: '14px',
                outline: 'none',
                resize: 'none'
              }}
            />
          </div>

          <div style={{ fontSize: '13px', color: '#64748B' }}>
            Members: <strong>{selectedMemberIds.length} staff participants</strong>
          </div>

          <button
            onClick={handleCreate}
            style={styles.createBtn}
          >
            Create Group
          </button>
        </div>
      )}
    </div>
  );
};
