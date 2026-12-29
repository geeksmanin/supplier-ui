import React from 'react';
import { useIsMobile } from '@geeksman/core-ui';
import type { DatePreset } from '../hooks/useMaxxTicketSync';
import { MaxxTicketSyncModalDesktop } from './MaxxTicketSyncModal.desktop';
import { MaxxTicketSyncModalMobile } from './MaxxTicketSyncModal.mobile';

export interface MaxxTicketSyncModalProps {
  showModal: boolean;
  setShowModal: (v: boolean) => void;
  isEnquiry: boolean;
  activeTab: 'all_tickets' | 'account_tickets' | 'single_voucher';
  setActiveTab: (tab: 'all_tickets' | 'account_tickets' | 'single_voucher') => void;
  datePreset: DatePreset;
  setDatePreset: (p: DatePreset) => void;
  customFromDate: string;
  setCustomFromDate: (v: string) => void;
  customToDate: string;
  setCustomToDate: (v: string) => void;
  previewFrom: string;
  previewTo: string;
  orgSelectOptions: { value: string; label: string; meta?: any }[];
  orgList: any[];
  selectedOrgId: string;
  setSelectedOrgId: (v: string) => void;
  customAccountId: string;
  setCustomAccountId: (v: string) => void;
  customVouId: string;
  setCustomVouId: (v: string) => void;
  forceUpdate: boolean;
  setForceUpdate: (v: boolean) => void;
  isSyncing: boolean;
  accountId?: number | string;
  handleSelectOrganisation: (val: string | string[]) => void;
  handleSyncAllTickets: () => void;
  handleSyncAccountTickets: () => void;
  handleSyncSingleVoucher: () => void;
}

export const MaxxTicketSyncModal: React.FC<MaxxTicketSyncModalProps> = (props) => {
  const isMobile = useIsMobile();
  if (!props.showModal) return null;
  return isMobile ? <MaxxTicketSyncModalMobile {...props} /> : <MaxxTicketSyncModalDesktop {...props} />;
};
