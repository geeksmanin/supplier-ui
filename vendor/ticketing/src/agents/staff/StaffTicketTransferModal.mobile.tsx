import React from 'react';
import { MobileBottomBanner, Select } from '@geeksman/core-ui';
import { StaffTicketTransferViewProps } from './StaffTicketTransferModal.types';
import { transferModalStyles as s } from './StaffTicketTransferModal.styles';

export const StaffTicketTransferModalMobile: React.FC<StaffTicketTransferViewProps> = ({
  ticketNumber,
  targetTeamId,
  targetStaffId,
  reason,
  submitting,
  loading,
  teamOptions,
  staffOptions,
  onTeamChange,
  onStaffChange,
  onReasonChange,
  onClose,
  onSubmit,
}) => (
  <MobileBottomBanner
    isOpen={true}
    onClose={onClose}
    title={`Transfer Ticket #${ticketNumber}`}
  >
    <div data-testid="staff-ticket-transfer-modal">
      <form onSubmit={onSubmit} style={{ ...s.form, padding: '8px 0 16px' }}>
        <div>
          <label style={s.label}>Target Team / Department</label>
          <div data-testid="transfer-team-select">
            <Select
              value={targetTeamId}
              onChange={(val) => onTeamChange(String(val || ''))}
              options={teamOptions}
              placeholder={loading ? 'Loading teams...' : 'Select Target Team'}
              disabled={loading || submitting}
            />
          </div>
        </div>

        <div>
          <label style={s.label}>Assignee Staff Member</label>
          <div data-testid="transfer-staff-select">
            <Select
              value={targetStaffId}
              onChange={(val) => onStaffChange(String(val || ''))}
              options={staffOptions}
              placeholder={loading ? 'Loading staff...' : targetTeamId ? 'Select Team Member' : 'Select Target Staff'}
              disabled={loading || submitting}
            />
          </div>
        </div>

        <div>
          <label style={s.label}>Transfer Reason & Notes</label>
          <textarea
            rows={2}
            value={reason}
            onChange={(e) => onReasonChange(e.target.value)}
            placeholder="Explain why this ticket is being transferred..."
            style={s.textarea}
          />
        </div>

        <div style={s.footer}>
          <button type="button" onClick={onClose} disabled={submitting} style={s.cancelBtn}>
            Cancel
          </button>
          <button type="submit" disabled={submitting || loading} style={s.submitBtn(submitting || loading)}>
            {submitting ? 'Transferring...' : 'Confirm Transfer'}
          </button>
        </div>
      </form>
    </div>
  </MobileBottomBanner>
);
