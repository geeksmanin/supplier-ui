import React from 'react';
import type { DocumentSeries } from '../../services/documentSeriesService';
import { VoucherPartyConfig, VoucherPartyOption } from './FastVoucherEntryLayout.types';

export interface FastVoucherHeaderRibbonProps {
  documentTitle: string;
  hideDocumentTitle?: boolean;
  status: string;
  voucherNumber?: string;
  onVoucherNumberChange?: (val: string) => void;
  voucherNumberLabel?: string;
  voucherNumberPlaceholder?: string;
  showExpectedInvoiceAmount?: boolean;
  expectedInvoiceAmount?: string;
  onExpectedInvoiceAmountChange?: (val: string) => void;
  seriesList?: DocumentSeries[];
  selectedSeriesCode?: string;
  onSeriesChange?: (series: DocumentSeries) => void;
  onOpenSeriesPicker?: () => void;
  onCancel?: () => void;
  partyLayout?: 'side-by-side' | 'header';
  partyConfig: VoucherPartyConfig;
  selectedParty: VoucherPartyOption | null;
  onPartySelect?: (party: VoucherPartyOption) => void;
  renderPartySelect?: (props: any) => React.ReactNode;
  partyOptions: VoucherPartyOption[];
  isPartyDropdownOpen: boolean;
  setIsPartyDropdownOpen: (open: boolean) => void;
  partySearchQuery: string;
  setPartySearchQuery: (query: string) => void;
  partyLoading: boolean;
  partyInputRef: React.RefObject<HTMLInputElement | null>;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  voucherDate: string;
  onVoucherDateChange?: (date: string) => void;
  dueDate?: string;
  onDueDateChange?: (date: string) => void;
  entryDate?: string;
  onEntryDateChange?: (date: string) => void;
  autoConfirm?: boolean;
  onAutoConfirmChange?: (val: boolean) => void;
  autoConfirmLabel?: string;
  notes?: string;
  onNotesChange?: (notes: string) => void;
  hasMoreDetails?: boolean;
  isDrawerOpen: boolean;
  setIsDrawerOpen: (fn: (prev: boolean) => boolean) => void;
  moreDetailsBadgeCount: number;
  enableBillParking: boolean;
  handleParkBill: () => void;
  setIsParkedModalOpen: (open: boolean) => void;
  activeParkedCount: number;
  headerExtraActions?: React.ReactNode;
  renderSalesPersonSelect?: () => React.ReactNode;
  onDiscard?: () => void;
<<<<<<< HEAD
=======
  enableSequentialKeyboardFlow?: boolean;
  isEdit?: boolean;
>>>>>>> origin/dev
}
