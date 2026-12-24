import React, { useState } from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { StaffTicketItem, TransferPayload } from '../hooks/useStaffTicketing';
import { useTransferOptions } from '../hooks/useTransferOptions';
import { StaffTicketTransferModalDesktop } from './StaffTicketTransferModal.desktop';
import { StaffTicketTransferModalMobile } from './StaffTicketTransferModal.mobile';

interface StaffTicketTransferModalProps {
  ticket: StaffTicketItem;
  isOpen: boolean;
  onClose: () => void;
  onTransfer: (ticketId: string, payload: TransferPayload) => Promise<void>;
}

export const StaffTicketTransferModal: React.FC<StaffTicketTransferModalProps> = ({
  ticket,
  isOpen,
  onClose,
  onTransfer,
}) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const [targetTeamId, setTargetTeamId] = useState<string>(ticket.team_id || '');
  const [targetStaffId, setTargetStaffId] = useState<string>(ticket.assigned_to_id || '');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { teams, staffList, teamOptions, staffOptions, loading } = useTransferOptions(isOpen, targetTeamId);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const selectedStaff = staffList.find((s) => s.id === targetStaffId);
      const selectedTeam = teams.find((t) => t.id === targetTeamId);
      await onTransfer(ticket.id, {
        newTeamId: targetTeamId,
        newTeamName: selectedTeam?.name || '',
        newStaffId: targetStaffId,
        newStaffName: selectedStaff?.display_name || selectedStaff?.name || '',
        reason: reason.trim() || 'Ticket transferred for specialist review',
      });
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  const viewProps = {
    ticketNumber: ticket.ticket_number,
    targetTeamId,
    targetStaffId,
    reason,
    submitting,
    loading,
    teamOptions,
    staffOptions,
    onTeamChange: (teamId: string) => {
      setTargetTeamId(teamId);
      setTargetStaffId('');
    },
    onStaffChange: setTargetStaffId,
    onReasonChange: setReason,
    onClose,
    onSubmit: handleSubmit,
  };

  return isDesktop ? (
    <StaffTicketTransferModalDesktop {...viewProps} />
  ) : (
    <StaffTicketTransferModalMobile {...viewProps} />
  );
};
