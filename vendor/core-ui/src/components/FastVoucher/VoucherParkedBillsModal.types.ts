import { ParkedBill } from './useVoucherParking';
import { RefObject } from 'react';

export interface VoucherParkedBillsModalProps {
  isOpen: boolean;
  onClose: () => void;
  parkedBills: ParkedBill[];
  onRecallBill: (id: string) => void;
  onDeleteBill: (id: string) => void;
  voucherTitle?: string;
}

export interface VoucherParkedBillsModalViewProps {
  onClose: () => void;
  voucherTitle: string;
  searchFilter: string;
  setSearchFilter: (val: string) => void;
  searchInputRef: RefObject<HTMLInputElement | null>;
  filteredBills: ParkedBill[];
  selectedIndex: number;
  setSelectedIndex: (idx: number) => void;
  onRecallBill: (id: string) => void;
  onDeleteBill: (id: string) => void;
}
