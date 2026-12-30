import React from 'react';
export interface HSNItem {
  id: number | string;
  code: string;
  description: string;
  tax_rules: string | any[];
}

export interface HSNReferenceItem {
  hsn: string;
  description: string;
  chapter: number;
  chapter_title: string;
  igst: number;
  bcd: number;
  sws: number;
  cess: number;
  is_overridden?: boolean;
  is_custom?: boolean;
}

export interface ChapterSummary {
  chapter: number;
  title: string;
  count: number;
}

export interface HSNFormData {
  code: string;
  description: string;
  gst_rate: number;
}

export interface HSNListViewProps {
  activeTab: 'national' | 'tenant';
  setActiveTab: (tab: 'national' | 'tenant') => void;
  directoryList: HSNReferenceItem[];
  directoryLoading: boolean;
  directorySearch: string;
  setDirectorySearch: (search: string) => void;
  selectedChapter: string;
  setSelectedChapter: (chapter: string) => void;
  chaptersList: ChapterSummary[];
  directoryPage: number;
  setDirectoryPage: (page: number) => void;
  directoryPageSize: number;
  setDirectoryPageSize: (size: number) => void;
  directoryTotal: number;
  directoryColumnFilters: Record<string, string>;
  setDirectoryColumnFilters: (filters: Record<string, string>) => void;
  fetchDirectory: () => void;
  exportAllDirectory?: () => Promise<HSNReferenceItem[]>;
  tenantHsnList: HSNItem[];
  tenantLoading: boolean;
  tenantSearch: string;
  setTenantSearch: (search: string) => void;
  tenantPage: number;
  setTenantPage: (page: number) => void;
  tenantPageSize: number;
  setTenantPageSize: (size: number) => void;
  tenantTotal: number;
  tenantColumnFilters: Record<string, string>;
  setTenantColumnFilters: (filters: Record<string, string>) => void;
  fetchTenantHSN: () => void;
  exportAllTenantHSN?: () => Promise<HSNItem[]>;
  handleOpenCreate: () => void;
  handleBookmarkFromDirectory: (refItem: HSNReferenceItem) => void;
  handleOpenEdit: (hsn: HSNItem) => void;
  handleDelete: (id: number | string) => void;
  isModalOpen: boolean;
  setIsModalOpen: (open: boolean) => void;
  editingHSN: HSNItem | null;
  formData: HSNFormData;
  setFormData: (data: HSNFormData) => void;
  handleSubmit: (e: React.FormEvent) => void;
  deleteModalOpen: boolean;
  confirmDelete: () => void;
  setDeleteModalOpen: (open: boolean) => void;
  setHsnToDelete: (id: number | string | null) => void;
}
