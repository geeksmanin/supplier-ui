import React from 'react';

export interface StaffTicketTransferViewProps {
  ticketNumber: string;
  targetTeamId: string;
  targetStaffId: string;
  reason: string;
  submitting: boolean;
  loading: boolean;
  teamOptions: { value: string; label: string }[];
  staffOptions: { value: string; label: string }[];
  onTeamChange: (teamId: string) => void;
  onStaffChange: (staffId: string) => void;
  onReasonChange: (reason: string) => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}
