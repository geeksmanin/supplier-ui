import React, { useState } from 'react';
import { X, Check, Users, Search } from 'lucide-react';
import { Z_INDEX } from '@geeksman/core-ui';
import { WhatsAppCreateGroupModalProps } from './WhatsAppCreateGroupModal.types';

const PRESET_GROUP_ICONS = ['👥', '📦', '🚚', '🏢', '🛠️', '💼', '🛒', '⚡', '🎯', '💻', '💰', '🔒', '🏷️', '📋', '🌟', '🏭'];
const PRESET_GROUP_COLORS = ['#E8F5E9', '#E0F2FE', '#FEF3C7', '#F3E8FF', '#FCE7F3', '#FFEDD5', '#E2E8F0', '#CCFBF1'];

export const WhatsAppCreateGroupModalDesktop: React.FC<WhatsAppCreateGroupModalProps> = ({
  isOpen,
  onClose,
  staffList,
  onCreateGroup
}) => {
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([]);
  const [groupName, setGroupName] = useState('');
  const [groupDescription, setGroupDescription] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('👥');
  const [selectedColor, setSelectedColor] = useState('#E8F5E9');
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

  const handleCreate = () => {
    if (!groupName.trim()) {
      setValidationError('Please enter a group subject / name.');
      return;
    }
    if (selectedMemberIds.length === 0) {
      setValidationError('Please select at least 1 staff member.');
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
    setGroupName('');
    setGroupDescription('');
    setSelectedMemberIds([]);
    setSelectedIcon('👥');
    setSelectedColor('#E8F5E9');
    setShowIconPicker(false);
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
    <div style={{
      position: 'fixed',
      inset: 0,
      zIndex: 100,
      background: 'rgba(11, 20, 26, 0.45)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backdropFilter: 'blur(4px)'
    }}>
      <div style={{
        width: '640px',
        maxHeight: '90vh',
        background: '#FFFFFF',
        borderRadius: '12px',
        boxShadow: '0 12px 36px rgba(0,0,0,0.2)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden'
      }}>
        {/* Desktop Header */}
        <div style={{
          height: '60px',
          background: '#008069',
          color: '#FFFFFF',
          padding: '0 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Users size={22} />
            <span style={{ fontSize: '18px', fontWeight: 600 }}>Create Operational Group</span>
          </div>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: '#FFFFFF', cursor: 'pointer', padding: 0 }}
          >
            <X size={22} />
          </button>
        </div>

        {/* Body Content */}
        <div style={{ padding: '20px 24px', flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {validationError && (
            <div
              role="alert"
              style={{
                padding: '8px 12px',
                backgroundColor: '#FEF2F2',
                border: '1px solid #FCA5A5',
                borderRadius: '6px',
                color: '#B91C1C',
                fontSize: '13px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}
            >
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

          {/* Subject Inputs */}
          <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                onClick={() => setShowIconPicker(!showIconPicker)}
                title="Change group icon"
                style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '50%',
                  background: selectedColor,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '2px solid rgba(0, 128, 105, 0.25)',
                  cursor: 'pointer',
                  flexShrink: 0,
                  fontSize: '24px',
                  position: 'relative',
                  outline: 'none',
                  transition: 'all 0.2s cubic-bezier(0.25, 0.1, 0.25, 1)',
                  boxShadow: showIconPicker ? '0 0 0 3px rgba(0, 128, 105, 0.2)' : '0 1px 3px rgba(0,0,0,0.08)'
                }}
              >
                {selectedIcon}
                <div style={{
                  position: 'absolute',
                  bottom: '-2px',
                  right: '-2px',
                  width: '18px',
                  height: '18px',
                  borderRadius: '50%',
                  background: '#008069',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '2px solid #FFFFFF',
                  fontSize: '9px'
                }}>
                  ✏️
                </div>
              </button>

              {/* Icon Picker Popover */}
              {showIconPicker && (
                <>
                  <div
                    style={{ position: 'fixed', inset: 0, zIndex: Z_INDEX.DROPDOWN }}
                    onClick={() => setShowIconPicker(false)}
                  />
                  <div style={{
                    position: 'absolute',
                    top: '64px',
                    left: 0,
                    zIndex: Z_INDEX.DRAWER,
                    background: '#FFFFFF',
                    borderRadius: '12px',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.18)',
                    border: '1px solid #E2E8F0',
                    padding: '12px',
                    width: '240px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px'
                  }}>
                    <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      Select Group Icon
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px' }}>
                      {PRESET_GROUP_ICONS.map((icon) => (
                        <button
                          key={icon}
                          type="button"
                          onClick={() => {
                            setSelectedIcon(icon);
                          }}
                          style={{
                            background: selectedIcon === icon ? selectedColor : '#F8FAFC',
                            border: selectedIcon === icon ? '2px solid #008069' : '1px solid #E2E8F0',
                            borderRadius: '8px',
                            padding: '6px',
                            fontSize: '20px',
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
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px' }}>
                      {PRESET_GROUP_COLORS.map((color) => (
                        <button
                          key={color}
                          type="button"
                          onClick={() => setSelectedColor(color)}
                          style={{
                            width: '100%',
                            height: '24px',
                            borderRadius: '6px',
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
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <input
                type="text"
                placeholder="Group Subject (e.g. Packing Station B)"
                value={groupName}
                onChange={(e) => {
                  setGroupName(e.target.value);
                  if (validationError) setValidationError(null);
                }}
                style={{
                  width: '100%',
                  border: '1px solid #CBD5E1',
                  borderRadius: '8px',
                  padding: '10px 14px',
                  fontSize: '15px',
                  fontWeight: 600,
                  outline: 'none'
                }}
              />
              <input
                type="text"
                placeholder="Operational purpose or description (optional)"
                value={groupDescription}
                onChange={(e) => setGroupDescription(e.target.value)}
                style={{
                  width: '100%',
                  border: '1px solid #E2E8F0',
                  borderRadius: '8px',
                  padding: '8px 14px',
                  fontSize: '13px',
                  outline: 'none'
                }}
              />
            </div>
          </div>

          {/* Member Selection Section */}
          <div style={{ borderTop: '1px solid #F1F5F9', paddingTop: '14px', display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: '#475569' }}>
                Select Team Members ({selectedMemberIds.length} selected)
              </span>
              {filteredStaff.length > 0 && (
                <button
                  type="button"
                  onClick={toggleSelectAll}
                  data-testid="group-select-all-btn"
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#008069',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    padding: '2px 6px',
                    borderRadius: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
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

            {/* Selected Chips */}
            {selectedMembers.length > 0 && (
              <div style={{
                display: 'flex',
                gap: '6px',
                flexWrap: 'wrap',
                marginBottom: '10px',
                maxHeight: '64px',
                overflowY: 'auto',
                paddingRight: '4px'
              }}>
                {selectedMembers.map((m) => (
                  <span
                    key={m.id}
                    onClick={() => toggleMember(m.id)}
                    style={{
                      background: '#DCFCE7',
                      color: '#166534',
                      padding: '3px 8px',
                      borderRadius: '14px',
                      fontSize: '11.5px',
                      fontWeight: 600,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      cursor: 'pointer'
                    }}
                  >
                    {m.name}
                    <X size={11} />
                  </span>
                ))}
              </div>
            )}

            {/* Search */}
            <div style={{ display: 'flex', alignItems: 'center', background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '6px 12px', gap: '8px', marginBottom: '10px' }}>
              <Search size={16} color="#64748B" />
              <input
                type="text"
                placeholder="Filter staff by name or branch..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', fontSize: '13px' }}
              />
            </div>

            {/* Member List */}
            <div style={{
              height: '320px',
              maxHeight: '360px',
              overflowY: 'auto',
              border: '1px solid #F1F5F9',
              borderRadius: '8px',
              background: '#FFFFFF'
            }}>
              {filteredStaff.length === 0 ? (
                <div style={{ padding: '24px 16px', textAlign: 'center', color: '#94A3B8', fontSize: '13px' }}>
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
                        padding: '6px 12px',
                        gap: '10px',
                        cursor: 'pointer',
                        background: isSelected ? '#F0FDF4' : '#FFFFFF',
                        borderBottom: '1px solid #F1F5F9',
                        transition: 'background-color 0.1s ease',
                      }}
                    >
                      <div style={{
                        width: '28px',
                        height: '28px',
                        borderRadius: '50%',
                        background: staff.avatarBg || '#DCFCE7',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '11px',
                        fontWeight: 700,
                        color: '#166534',
                        flexShrink: 0
                      }}>
                        {staff.avatarText || staff.name.slice(0, 2).toUpperCase()}
                      </div>

                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{
                          fontSize: '13px',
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
        </div>

        {/* Footer Actions */}
        <div style={{
          padding: '16px 24px',
          background: '#F8FAFC',
          borderTop: '1px solid #E2E8F0',
          display: 'flex',
          justifyContent: 'flex-end',
          gap: '12px'
        }}>
          <button
            onClick={onClose}
            style={{
              padding: '9px 18px',
              borderRadius: '8px',
              border: '1px solid #CBD5E1',
              background: '#FFFFFF',
              color: '#475569',
              fontSize: '14px',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            Cancel
          </button>
          <button
            onClick={handleCreate}
            style={{
              padding: '9px 22px',
              borderRadius: '8px',
              border: 'none',
              background: '#008069',
              color: '#FFFFFF',
              fontSize: '14px',
              fontWeight: 600,
              cursor: 'pointer',
              boxShadow: '0 2px 6px rgba(0,128,105,0.25)'
            }}
          >
            Create Group
          </button>
        </div>
      </div>
    </div>
  );
};
