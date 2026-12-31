import type { VoucherReferenceEntriesResponse } from './partyLedger.types';

export interface VoucherEntriesDrawerProps {
  isOpen: boolean;
  voucherId?: number | null;
  reference?: string | null;
  onClose: () => void;
  onVoided?: () => void;
}

export interface VoucherEntriesDrawerViewProps {
  isOpen: boolean;
  titleText: string;
  loading: boolean;
  submitting: boolean;
  data: VoucherReferenceEntriesResponse | null;
  voidTargetId: number | null;
  setVoidTargetId: (id: number | null) => void;
  voidReason: string;
  setVoidReason: (reason: string) => void;
  onClose: () => void;
  onConfirmVoid: () => Promise<void>;
}
