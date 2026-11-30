import React from 'react';

export type SourceMode = 'document' | 'supplier';
export type SourceEntityType = 'purchase_order' | 'transfer_note';

export interface HeaderFormData {
  grn_number: string;
  source_mode: SourceMode;
  source_document: {
    entity_type: SourceEntityType;
    entity_id: string;
    display_entity_id: string;
  };
  supplier_name: string;
  supplier_id?: string;
  vehicle_number?: string;
  transporter_name?: string;
  challan_number?: string;
  challan_date?: string;
  remarks?: string;
}

export interface PurchaseOrderOption {
  id: string | number;
  purchase_order_number?: string;
  supplier_name?: string;
  supplier_id?: string | number;
  status?: string;
  total_amount?: number;
  lines?: any[];
}

export interface GRNCreateSubProps {
  headerForm: HeaderFormData;
  setHeaderForm: React.Dispatch<React.SetStateAction<HeaderFormData>>;
  updateField: <K extends keyof HeaderFormData>(field: K, value: HeaderFormData[K]) => void;
  saving: boolean;
  handleSave: (e?: React.FormEvent) => Promise<void>;
  handleCancel: () => void;
  handleClearForm: () => void;
  hasDraft: boolean;
  draftTime: string | null;
  handleRestoreDraft: () => void;
  handleDismissDraft: () => void;
  purchaseOrders: PurchaseOrderOption[];
  loadingPOs: boolean;
  handleRefreshPOs: () => Promise<void>;
  selectedPO: PurchaseOrderOption | null;
  handlePOSelect: (poId: string | string[]) => void;
  suppliers: any[];
  showNewSupplierForm: boolean;
  setShowNewSupplierForm: (v: boolean) => void;
  newSupplierName: string;
  setNewSupplierName: (v: string) => void;
  newSupplierCode: string;
  setNewSupplierCode: (v: string) => void;
  newSupplierPhone: string;
  setNewSupplierPhone: (v: string) => void;
  newSupplierEmail: string;
  setNewSupplierEmail: (v: string) => void;
  creatingSupplier: boolean;
  handleCreateSupplier: (e: React.MouseEvent) => Promise<void>;
  attachmentUrls: string[];
  handleAttachmentChange: (urls: string[]) => Promise<void>;
  syncingAttachments: boolean;
  onSwitchToFast?: () => void;
  requirePhotos?: boolean;
}
