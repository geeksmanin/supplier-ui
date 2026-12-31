import React from 'react';
import { Select, HR3DIcon } from '@geeksman/core-ui';
import { X, UserCheck, Loader2 } from 'lucide-react';
import { SubscriptionAssignModalViewProps } from './SubscriptionAssignModal.types';

export const SubscriptionAssignModalMobile: React.FC<SubscriptionAssignModalViewProps> = ({
  isOpen,
  onClose,
  subscription,
  loading,
  selectedStaffId,
  setSelectedStaffId,
  selectedTeamId,
  setSelectedTeamId,
  remarks,
  setRemarks,
  onSubmit,
}) => {
  if (!isOpen || !subscription) return null;

  const staffOptions = [
    { value: '', label: 'Unassigned' },
    { value: 'staff-rahul', label: 'Rahul Sharma (Sales Lead)' },
    { value: 'staff-priya', label: 'Priya Patel (Enterprise Specialist)' },
    { value: 'staff-amit', label: 'Amit Kumar (Accounts Concierge)' },
  ];

  const teamOptions = [
    { value: '', label: 'No Specific Team' },
    { value: 'team-enterprise', label: 'Enterprise Accounts Team' },
    { value: 'team-smb', label: 'SMB Regional Accounts' },
  ];

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.45)',
        backdropFilter: 'blur(4px)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          backgroundColor: '#FFFFFF',
          borderTopLeftRadius: '20px',
          borderTopRightRadius: '20px',
          boxShadow: '0 -4px 24px rgba(0, 0, 0, 0.15)',
          padding: '20px 16px',
          fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          fontStyle: 'normal',
          maxHeight: '90vh',
          overflowY: 'auto',
          boxSizing: 'border-box',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <HR3DIcon size={18} />
            <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: '#0F172A' }}>Assign Staff</h3>
          </div>
          <button type="button" onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', color: '#64748B' }}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label className="sub-form-sublabel">Sales / Account Manager</label>
            <Select value={selectedStaffId} onChange={(val: any) => setSelectedStaffId(val)} options={staffOptions} />
          </div>

          <div>
            <label className="sub-form-sublabel">Account Team</label>
            <Select value={selectedTeamId} onChange={(val: any) => setSelectedTeamId(val)} options={teamOptions} />
          </div>

          <div>
            <label className="sub-form-sublabel">Assignment Remarks</label>
            <input
              type="text"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="e.g. Assigned to Enterprise Account Lead"
              className="sub-form-input"
            />
          </div>

          <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
            <button type="button" onClick={onClose} className="sub-form-btn-cancel" style={{ flex: 1, textAlign: 'center' }}>Cancel</button>
            <button type="submit" disabled={loading} className="sub-form-btn-submit" style={{ flex: 2, justifyContent: 'center' }}>
              {loading ? <Loader2 size={15} className="animate-spin" /> : <UserCheck size={15} />}
              <span>Save Assignment</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
