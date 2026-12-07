import React, { useState, useEffect } from 'react';
import { X, ArrowRightLeft, Search, Check, Building2 } from 'lucide-react';
import { apiClient } from '@geeksman/core-ui';
import { WhatsAppTicketTransferProps, TransferBranchItem } from './WhatsAppTicketTransferModal.types';

const REASON_PRESETS = [
  'Order packing escalation',
  'Customer address update',
  'Stock availability query',
  'Billing & payment verification',
  'Shift handoff'
];

export const WhatsAppTicketTransferModalMobile: React.FC<WhatsAppTicketTransferProps> = ({
  isOpen,
  onClose,
  ticketId,
  ticketTitle,
  currentAssigneeName = 'Unassigned',
  currentBranchCode,
  currentBranchName,
  branches,
  staffList = [],
  onTransfer
}) => {
  const [selectedStaffId, setSelectedStaffId] = useState<string>('');
  const [selectedBranchCode, setSelectedBranchCode] = useState<string>(currentBranchCode || '');
  const [availableBranches, setAvailableBranches] = useState<TransferBranchItem[]>(branches || []);
  const [selectedReason, setSelectedReason] = useState<string>(REASON_PRESETS[0]);
  const [customNote, setCustomNote] = useState<string>('');
  const [searchStaff, setSearchStaff] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  useEffect(() => {
    if (branches && branches.length > 0) {
      setAvailableBranches(branches);
      return;
    }
    // Auto-fetch branches from /hr/branches if not explicitly provided
    apiClient.get('/hr/branches')
      .then((res) => {
        const list = res.data?.data || [];
        if (Array.isArray(list) && list.length > 0) {
          setAvailableBranches(
            list.map((b: any) => ({
              id: b.id || b.ID,
              code: b.code || b.branch_code,
              name: b.name || b.branch_name || b.code
            }))
          );
        }
      })
      .catch((err) => {
        console.warn('Could not load branches for ticket transfer modal:', err);
      });
  }, [branches]);

  if (!isOpen) return null;

  const filteredStaff = staffList.filter((s) => {
    // 1. Branch scoping filter
    if (selectedBranchCode && selectedBranchCode !== 'ALL') {
      const sBranch = (s.branchCode || s.branch || '').toLowerCase();
      const targetB = selectedBranchCode.toLowerCase();
      if (!sBranch.includes(targetB) && targetB !== sBranch) {
        return false;
      }
    }
    // 2. Search keyword filter
    const q = searchStaff.toLowerCase();
    if (!q) return true;
    return (
      s.name.toLowerCase().includes(q) ||
      (s.role && s.role.toLowerCase().includes(q)) ||
      (s.branch && s.branch.toLowerCase().includes(q))
    );
  });

  const selectedStaff = staffList.find((s) => s.id === selectedStaffId);
  const selectedBranchObj = availableBranches.find((b) => b.code === selectedBranchCode);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStaffId && !selectedBranchCode) {
      alert('Please select a target branch or a colleague to transfer this ticket to.');
      return;
    }
    const finalReason = customNote.trim() ? `${selectedReason}: ${customNote.trim()}` : selectedReason;
    setIsSubmitting(true);
    try {
      await onTransfer(selectedStaffId, finalReason, selectedBranchCode || undefined);
      onClose();
    } catch (err) {
      console.error('Failed to transfer ticket:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={styles.overlay} onClick={onClose} id="ticket-transfer-drawer">
      <div style={styles.sheet} onClick={(e) => e.stopPropagation()}>
        {/* Drag Handle */}
        <div style={styles.dragHandle} />

        {/* Header */}
        <div style={styles.header}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={styles.headerIcon}>
              <ArrowRightLeft size={18} color="#008069" />
            </div>
            <div>
              <h2 style={styles.title}>Transfer Ticket</h2>
              <div style={styles.subtitle}>
                {ticketTitle || `Ticket #${ticketId}`} • Current: <span style={{ color: '#008069', fontWeight: 600 }}>{currentAssigneeName}</span>
                {currentBranchName || currentBranchCode ? ` (${currentBranchName || currentBranchCode})` : ''}
              </div>
            </div>
          </div>
          <button style={styles.closeBtn} onClick={onClose} type="button" aria-label="Close">
            <X size={20} color="#54656F" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} style={styles.form}>
          {/* Step 1: Select Target Branch */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
            <div style={styles.sectionTitle}>1. Target Branch</div>
            {selectedBranchCode && (
              <button
                type="button"
                onClick={() => setSelectedBranchCode('')}
                style={{ border: 'none', background: 'transparent', color: '#008069', fontSize: '11.5px', cursor: 'pointer', fontWeight: 600 }}
              >
                Clear Branch Filter
              </button>
            )}
          </div>
          <div style={styles.branchScrollContainer}>
            <button
              type="button"
              onClick={() => setSelectedBranchCode('')}
              style={{
                ...styles.branchPill,
                backgroundColor: !selectedBranchCode ? '#E7FCE3' : '#F0F2F5',
                borderColor: !selectedBranchCode ? '#25D366' : 'transparent',
                color: !selectedBranchCode ? '#008069' : '#54656F',
                fontWeight: !selectedBranchCode ? 700 : 500
              }}
            >
              <Building2 size={13} color={!selectedBranchCode ? '#008069' : '#667781'} />
              All Branches
            </button>
            {availableBranches.map((b) => {
              const isSelected = selectedBranchCode === b.code;
              return (
                <button
                  key={b.code}
                  type="button"
                  onClick={() => setSelectedBranchCode(isSelected ? '' : b.code)}
                  style={{
                    ...styles.branchPill,
                    backgroundColor: isSelected ? '#E7FCE3' : '#F0F2F5',
                    borderColor: isSelected ? '#25D366' : 'transparent',
                    color: isSelected ? '#008069' : '#111B21',
                    fontWeight: isSelected ? 700 : 500
                  }}
                >
                  <Building2 size={13} color={isSelected ? '#008069' : '#667781'} />
                  {b.name || b.code}
                </button>
              );
            })}
          </div>

          {/* Step 2: Select Staff */}
          <div style={{ ...styles.sectionTitle, marginTop: '8px' }}>2. Transfer to Colleague</div>
          <div style={styles.searchBox} className="searchBox wa-bounding-box" data-wa-bounding-box="true">
            <Search size={16} color="#667781" />
            <input
              type="text"
              placeholder={selectedBranchObj ? `Search staff in ${selectedBranchObj.name}...` : 'Search staff by name or role...'}
              value={searchStaff}
              onChange={(e) => setSearchStaff(e.target.value)}
              style={styles.searchInput}
              className="bare-input"
              data-bare-input="true"
            />
          </div>

          <div style={styles.staffListContainer}>
            {/* Optional Direct Branch Queue Option if a Branch is picked */}
            {selectedBranchCode && (
              <div
                onClick={() => setSelectedStaffId('')}
                style={{
                  ...styles.staffRow,
                  backgroundColor: !selectedStaffId ? '#E7FCE3' : '#FFFFFF',
                  borderColor: !selectedStaffId ? '#25D366' : '#F0F2F5',
                  marginBottom: '4px'
                }}
              >
                <div style={{ ...styles.staffAvatar, backgroundColor: '#EFF6FF', color: '#2563EB' }}>
                  <Building2 size={16} color="#2563EB" />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={styles.staffName}>
                    {selectedBranchObj?.name || selectedBranchCode} Branch Queue
                  </div>
                  <div style={styles.staffRole}>Transfer directly to branch pool (Unassigned)</div>
                </div>
                {!selectedStaffId && (
                  <div style={styles.checkIcon}>
                    <Check size={16} color="#008069" strokeWidth={3} />
                  </div>
                )}
              </div>
            )}

            {filteredStaff.length === 0 ? (
              <div style={styles.emptyList}>No staff members found in this branch</div>
            ) : (
              filteredStaff.map((staff) => {
                const isSelected = selectedStaffId === staff.id;
                return (
                  <div
                    key={staff.id}
                    onClick={() => setSelectedStaffId(staff.id)}
                    style={{
                      ...styles.staffRow,
                      backgroundColor: isSelected ? '#E7FCE3' : '#FFFFFF',
                      borderColor: isSelected ? '#25D366' : '#F0F2F5'
                    }}
                  >
                    <div style={{ ...styles.staffAvatar, backgroundColor: staff.avatarBg || '#DCFCE7' }}>
                      {staff.avatarText || staff.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={styles.staffName}>{staff.name}</div>
                      <div style={styles.staffRole}>{staff.role || 'Staff'} {staff.branch ? `• ${staff.branch}` : ''}</div>
                    </div>
                    {isSelected && (
                      <div style={styles.checkIcon}>
                        <Check size={16} color="#008069" strokeWidth={3} />
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Step 3: Reason Preset Chips */}
          <div style={{ ...styles.sectionTitle, marginTop: '16px' }}>3. Transfer Reason</div>
          <div style={styles.presetChips}>
            {REASON_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setSelectedReason(preset)}
                style={{
                  ...styles.chip,
                  backgroundColor: selectedReason === preset ? '#008069' : '#F0F2F5',
                  color: selectedReason === preset ? '#FFFFFF' : '#111B21'
                }}
              >
                {preset}
              </button>
            ))}
          </div>

          {/* Step 4: Optional Note */}
          <div style={{ marginTop: '12px' }}>
            <textarea
              placeholder="Optional transfer note / handoff context..."
              value={customNote}
              onChange={(e) => setCustomNote(e.target.value)}
              rows={2}
              style={styles.textarea}
            />
          </div>

          {/* Action Buttons */}
          <div style={styles.actionRow}>
            <button type="button" onClick={onClose} style={styles.cancelBtn} disabled={isSubmitting}>
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || (!selectedStaffId && !selectedBranchCode)}
              style={{
                ...styles.confirmBtn,
                opacity: (!selectedStaffId && !selectedBranchCode || isSubmitting) ? 0.6 : 1
              }}
            >
              {isSubmitting
                ? 'Transferring...'
                : selectedStaff
                ? `Transfer to ${selectedStaff.name}`
                : selectedBranchObj
                ? `Transfer to ${selectedBranchObj.name}`
                : 'Confirm Transfer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  branchScrollContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    overflowX: 'auto',
    paddingBottom: '4px',
    marginBottom: '10px'
  },
  branchPill: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '6px 12px',
    borderRadius: '20px',
    fontSize: '12px',
    border: '1px solid',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    flexShrink: 0,
    transition: 'all 0.15s ease'
  },
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(17, 27, 33, 0.6)',
    zIndex: 9999,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'flex-end',
    backdropFilter: 'blur(3px)'
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: '20px',
    borderTopRightRadius: '20px',
    padding: '12px 16px 24px',
    maxHeight: '90dvh',
    display: 'flex',
    flexDirection: 'column',
    boxShadow: '0 -4px 20px rgba(0,0,0,0.15)',
    animation: 'slideUp 0.25s cubic-bezier(0.16, 1, 0.3, 1)'
  },
  dragHandle: {
    width: '40px',
    height: '4px',
    backgroundColor: '#CBD5E1',
    borderRadius: '2px',
    margin: '0 auto 12px auto'
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: '12px',
    borderBottom: '1px solid #F1F5F9'
  },
  headerIcon: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    backgroundColor: '#DCFCE7',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  title: {
    margin: 0,
    fontSize: '16px',
    fontWeight: 700,
    color: '#111B21'
  },
  subtitle: {
    fontSize: '12px',
    color: '#667781',
    marginTop: '2px'
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    padding: '8px',
    cursor: 'pointer',
    borderRadius: '50%'
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    marginTop: '12px',
    overflowY: 'auto'
  },
  sectionTitle: {
    fontSize: '13px',
    fontWeight: 700,
    color: '#334155',
    marginBottom: '8px',
    textTransform: 'uppercase',
    letterSpacing: '0.3px'
  },
  searchBox: {
    display: 'flex',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    border: '1px solid #E2E8F0',
    borderRadius: '10px',
    padding: '8px 12px',
    gap: '8px',
    marginBottom: '8px',
    transition: 'border-color 0.15s ease, box-shadow 0.15s ease'
  },
  searchInput: {
    border: 'none',
    background: 'transparent',
    outline: 'none',
    width: '100%',
    fontSize: '14px',
    color: '#111B21'
  },
  staffListContainer: {
    maxHeight: '180px',
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    border: '1px solid #F1F5F9',
    borderRadius: '10px',
    padding: '4px'
  },
  emptyList: {
    textAlign: 'center',
    padding: '16px',
    fontSize: '13px',
    color: '#94A3B8'
  },
  staffRow: {
    display: 'flex',
    alignItems: 'center',
    padding: '8px 10px',
    borderRadius: '8px',
    border: '1px solid #F0F2F5',
    cursor: 'pointer',
    gap: '10px'
  },
  staffAvatar: {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 700,
    fontSize: '12px',
    color: '#166534'
  },
  staffName: {
    fontSize: '14px',
    fontWeight: 600,
    color: '#111B21'
  },
  staffRole: {
    fontSize: '11px',
    color: '#667781'
  },
  checkIcon: {
    width: '24px',
    height: '24px',
    borderRadius: '50%',
    backgroundColor: '#DCFCE7',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  presetChips: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '6px'
  },
  chip: {
    border: 'none',
    padding: '6px 12px',
    borderRadius: '16px',
    fontSize: '12px',
    fontWeight: 600,
    cursor: 'pointer'
  },
  textarea: {
    width: '100%',
    boxSizing: 'border-box',
    border: '1px solid #E2E8F0',
    borderRadius: '8px',
    padding: '8px 12px',
    fontSize: '13px',
    color: '#111B21',
    outline: 'none',
    resize: 'none',
    fontFamily: 'inherit'
  },
  actionRow: {
    display: 'flex',
    gap: '10px',
    marginTop: '16px'
  },
  cancelBtn: {
    flex: 1,
    padding: '12px',
    backgroundColor: '#F1F5F9',
    color: '#475569',
    border: 'none',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer'
  },
  confirmBtn: {
    flex: 2,
    padding: '12px',
    backgroundColor: '#008069',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: 700,
    cursor: 'pointer'
  }
};
