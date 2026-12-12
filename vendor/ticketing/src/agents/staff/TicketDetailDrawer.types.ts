import React from 'react';
import { StaffTicketItem } from '../hooks/useStaffTicketing';

export interface TicketCallerInfo {
  id?: string;
  name?: string;
  phone?: string;
  email?: string;
  designation?: string;
  department?: string;
  avatarText?: string;
}

export interface TicketBusinessInfo {
  id?: string;
  legalName?: string;
  tradeName?: string;
  gstin?: string;
  branchCode?: string;
}

export interface TicketSubscriptionInfo {
  name?: string;
  license?: string;
  status?: string;
}

export interface TicketDetailDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  ticket: StaffTicketItem | null;
  callerInfo?: TicketCallerInfo;
  businessInfo?: TicketBusinessInfo;
  subscriptionInfo?: TicketSubscriptionInfo;
  onStatusChange?: (newStatus: string) => Promise<boolean | void> | void;
  onPriorityChange?: (newPriority: string) => Promise<boolean | void> | void;
  onLevelChange?: (newLevel: string) => Promise<boolean | void> | void;
  onTransferClick?: () => void;
  onPostInternalNote?: (note: string) => Promise<boolean | void> | void;
  onNavigateToEntity?: (referenceType: string, referenceId: string) => void;
  onViewBusinessProfile?: (ownerId: string) => void;
  drawerState?: TicketDetailDrawerViewState;
}

export interface TicketDetailDrawerViewState {
  internalNoteText: string;
  setInternalNoteText: (val: string) => void;
  isSubmittingNote: boolean;
  activeLevel: string;
  currentStatus: string;
  currentPriority: string;
  currentVisitRequired: boolean;
  handleStatusClick: (status: string) => void;
  handlePriorityClick: (priority: string) => void;
  handleLevelClick: (level: string) => void;
  handleNoteSubmit: (e: React.FormEvent) => void;
  createdDateStr: string;
  slaBadge: {
    label: string;
    bg: string;
    color: string;
    statusKind: 'met' | 'breached' | 'warning';
  };
  callerName: string;
  callerPhone: string;
  callerEmail: string;
  callerDesignation: string;
  callerDept: string;
  orgName: string;
  orgGstin: string;
  branchCode: string;
  subscriptionName: string;
  subscriptionLicense: string;
  subscriptionStatus: string;
  callerInitials: string;
}

