import React from 'react';
import { X } from 'lucide-react';
import { Select } from '@geeksman/core-ui';
import { transferModalStyles as s } from './StaffTicketTransferModal.styles';
import { StaffTicketTransferViewProps } from './StaffTicketTransferModal.types';

export const StaffTicketTransferModalDesktop: React.FC<StaffTicketTransferViewProps> = ({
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
  <div data-testid="staff-ticket-transfer-modal" style={s.backdrop}>
    <div style={s.card}>
      <div style={s.header}>
        <div>
          <h3 style={s.title}>Transfer Ticket #{ticketNumber}</h3>
          <p style={s.subtitle}>Reassign this ticket and thread to a team or staff member.</p>
        </div>
        <button type="button" onClick={onClose} style={s.closeBtn}>
          <X size={18} />
        </button>
      </div>

      <form onSubmit={onSubmit} style={s.form}>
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
          <label style={s.label}>Transfer Reason & Notes for Assignee</label>
          <textarea
            rows={3}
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
  </div>
);
