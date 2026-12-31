import React from 'react';

export interface DirectReceiveItemLine {
  id: number;
  variant_id: string;
  variant_name?: string;
  ordered_qty: number;
  accepted_qty: number;
  rejected_qty: number;
  batch_code: string;
  mfg_date?: string;
  expiry_date?: string;
  mrp?: number;
  rejection_reason?: string;
}

export interface DirectReceiveModalProps {
  isOpen: boolean;
  onClose: () => void;
  poId: string | number;
  poNumber: string;
  supplierId?: string | number;
  supplierName?: string;
  items: DirectReceiveItemLine[];
  onSuccess: () => void;
}

export interface DirectReceiveModalViewProps extends DirectReceiveModalProps {
  lines: DirectReceiveItemLine[];
  locations: { label: string; value: string }[];
  selectedLocation: string;
  setSelectedLocation: (loc: string) => void;
  submitting: boolean;
  updateLine: (idx: number, field: keyof DirectReceiveItemLine, val: any) => void;
  handleReceiveSubmit: (e: React.FormEvent) => void;
}
