import React from 'react';

export interface BrandItem {
  id: number;
  name: string;
  description: string;
}

export interface BrandListProps {
  brands: BrandItem[];
  loading: boolean;
  error: string;
  searchQuery: string;
  setSearchQuery: (val: string) => void;
  columnFilters: Record<string, string>;
  setColumnFilters: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  pageSize: number;
  setPageSize: (size: number) => void;
  currentPage: number;
  setCurrentPage: (page: number) => void;
  totalItems: number;
  onRefresh: () => void;
  onExportAll?: () => Promise<BrandItem[]>;
  handleOpenCreate: () => void;
  handleOpenEdit: (brand: BrandItem) => void;
  handleDelete: (id: number) => void;
  isModalOpen: boolean;
  setIsModalOpen: (open: boolean) => void;
  editingBrand: BrandItem | null;
  formData: { name: string; description: string };
  setFormData: React.Dispatch<React.SetStateAction<{ name: string; description: string }>>;
  handleSubmit: (e: React.FormEvent) => void;
  deleteModalOpen: boolean;
  confirmDelete: () => void;
  setDeleteModalOpen: (open: boolean) => void;
  setBrandToDelete: (id: number | null) => void;
}
