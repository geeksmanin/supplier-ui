import type { VoucherLineItem, VoucherPartyOption, VoucherSummary } from '@geeksman/core-ui';

export interface GrnFastFormPageViewProps {
  onSwitchToClassic?: () => void;
  selectedSupplier: VoucherPartyOption | null;
  setSelectedSupplier: (party: VoucherPartyOption | null) => void;
  supplierOptions: VoucherPartyOption[];
  items: VoucherLineItem[];
  voucherDate: string;
  setVoucherDate: (date: string) => void;
  grnNumber: string;
  sourceDocNumber: string;
  setSourceDocNumber: (val: string) => void;
  vehicleNumber: string;
  setVehicleNumber: (val: string) => void;
  transporterName: string;
  setTransporterName: (val: string) => void;
  challanNumber: string;
  setChallanNumber: (val: string) => void;
  challanDate: string;
  setChallanDate: (val: string) => void;
  remarks: string;
  setRemarks: (val: string) => void;
  isSaving: boolean;
  isDirty: boolean;
  summary: VoucherSummary;
  handleAddItem: (item: VoucherLineItem) => void;
  handleUpdateItem: (index: number, item: VoucherLineItem) => void;
  handleRemoveItem: (index: number) => void;
  handleClearForm: () => void;
  handleSaveVoucher: () => void;
  handleRestoreDraft: (draft: any) => void;
  onCancel: () => void;
}
