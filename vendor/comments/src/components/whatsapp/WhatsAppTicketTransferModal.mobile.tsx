import React, { useState, useMemo } from 'react';
import { X, ArrowRightLeft, Search, Check, Building2 } from 'lucide-react';
import { useBranch, dispatchGlobalToast } from '@geeksman/core-ui';
import { WhatsAppTicketTransferProps, TransferBranchItem } from './WhatsAppTicketTransferModal.types';
import { ticketTransferMobileStyles as styles } from './WhatsAppTicketTransferModal.styles';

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
  const { availableBranches: contextBranches } = useBranch();
  const availableBranches = useMemo<TransferBranchItem[]>(() => {
    if (branches && branches.length > 0) return branches;
    return contextBranches.map((b) => ({
      id: b.id || b.code,
      code: b.code,
      name: b.name || b.code
    }));
  }, [branches, contextBranches]);
  const [selectedReason, setSelectedReason] = useState<string>(REASON_PRESETS[0]);
  const [customNote, setCustomNote] = useState<string>('');
  const [searchStaff, setSearchStaff] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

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
      dispatchGlobalToast('Please select a target branch or a colleague to transfer this ticket to.', 'warning');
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
