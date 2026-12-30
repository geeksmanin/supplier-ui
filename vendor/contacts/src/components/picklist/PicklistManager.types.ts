import React, { RefObject } from 'react';
export interface MasterItem {
  id: string;
  code: string;
  name: string;
  description: string;
  status: string;
  sort_order: number;
}

export interface PicklistManagerProps {
  selectedType: { label: string; endpoint: string };
  MASTER_TYPES: Array<{ label: string; endpoint: string }>;
  setSelectedType: (type: { label: string; endpoint: string }) => void;
  data: MasterItem[];
  loading: boolean;
  showModal: boolean;
  setShowModal: (show: boolean) => void;
  selectedItem: MasterItem | null;
  formData: any;
  setFormData: (data: any) => void;
  handleOpenCreate: () => void;
  handleOpenEdit: (item: MasterItem) => void;
  handleOpenView?: (item: MasterItem) => void;
  handleDelete: (id: string) => void;
  handleSubmit: (e: React.FormEvent) => void;
  fetchData: () => void;
  codeExists?: boolean;
  isValidatingCode?: boolean;
  hasValidatedCode?: boolean;
  isViewOnly?: boolean;
  currentPage: number;
  setCurrentPage: (page: number) => void;
  pageSize: number;
  setPageSize: (size: number) => void;
  searchVal: string;
  setSearchVal: (val: string) => void;
  columnFilters: Record<string, string>;
  setColumnFilters: (filters: Record<string, string>) => void;
  total: number;
  onExportAll?: () => Promise<MasterItem[]>;
}

export interface PicklistManagerFormModalProps {
  selectedType: { label: string; endpoint: string };
  showModal: boolean;
  setShowModal: (show: boolean) => void;
  selectedItem: MasterItem | null;
  formData: any;
  setFormData: (data: any) => void;
  handleSubmit: (e: React.FormEvent) => void;
  codeExists?: boolean;
  isValidatingCode?: boolean;
  hasValidatedCode?: boolean;
  isViewOnly?: boolean;
  isIndustry: boolean;
  isOwnerSpecific: boolean;
  singularLabel: string;
  nameInputRef: RefObject<HTMLInputElement | null>;
}
