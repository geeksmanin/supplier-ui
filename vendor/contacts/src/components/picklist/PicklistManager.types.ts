import type React from 'react';

export interface PicklistMasterItem {
  id: string;
  code: string;
  name: string;
  description: string;
  status: string;
  sort_order: number;
}

export type MasterItem = PicklistMasterItem;

export interface PicklistManagerMobileProps {
  selectedType: { label: string; endpoint: string };
  MASTER_TYPES: Array<{ label: string; endpoint: string }>;
  setSelectedType: (type: { label: string; endpoint: string }) => void;
  data: PicklistMasterItem[];
  loading: boolean;
  showModal: boolean;
  setShowModal: (show: boolean) => void;
  selectedItem: PicklistMasterItem | null;
  formData: any;
  setFormData: (data: any) => void;
  handleOpenCreate: () => void;
  handleOpenEdit: (item: PicklistMasterItem) => void;
  handleOpenView?: (item: PicklistMasterItem) => void;
  handleDelete: (id: string) => void;
  handleSubmit: (e: React.FormEvent) => void;
  fetchData: () => void;
  codeExists?: boolean;
  isValidatingCode?: boolean;
  hasValidatedCode?: boolean;
  isViewOnly?: boolean;
}

export interface PicklistManagerProps extends PicklistManagerMobileProps {
  onExportAll?: () => Promise<PicklistMasterItem[]>;
  currentPage: number;
  setCurrentPage: (page: number) => void;
  pageSize: number;
  setPageSize: (size: number) => void;
  searchVal: string;
  setSearchVal: (val: string) => void;
  columnFilters: Record<string, string>;
  setColumnFilters: (filters: Record<string, string>) => void;
  total: number;
}

export interface PicklistManagerFormModalProps {
  selectedType: { label: string; endpoint: string };
  showModal: boolean;
  setShowModal: (show: boolean) => void;
  selectedItem: PicklistMasterItem | null;
  formData: any;
  setFormData: (data: any) => void;
  handleSubmit: (e: React.FormEvent) => void;
  codeExists?: boolean;
  isValidatingCode?: boolean;
  hasValidatedCode?: boolean;
  isViewOnly: boolean;
  isIndustry: boolean;
  isOwnerSpecific: boolean;
  singularLabel: string;
  nameInputRef: React.RefObject<HTMLInputElement | null>;
}
