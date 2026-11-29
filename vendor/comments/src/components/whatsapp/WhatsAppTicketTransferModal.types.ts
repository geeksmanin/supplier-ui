export interface TransferStaffItem {
  id: string;
  name: string;
  role?: string;
  branch?: string;
  branchCode?: string;
  avatarText?: string;
  avatarBg?: string;
}

export interface TransferBranchItem {
  id?: string;
  code: string;
  name: string;
}

export interface WhatsAppTicketTransferProps {
  isOpen: boolean;
  onClose: () => void;
  ticketId: string;
  ticketTitle?: string;
  currentAssigneeName?: string;
  currentBranchCode?: string;
  currentBranchName?: string;
  branches?: TransferBranchItem[];
  staffList?: TransferStaffItem[];
  onTransfer: (newStaffId: string, reason: string, branchCode?: string) => Promise<void> | void;
}

