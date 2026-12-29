import React from 'react';

export interface CategoryItem {
  id: number;
  name: string;
  description: string;
  parent_id: number | null;
  image_path?: string;
  media_path?: string;
}

export interface CategoryListProps {
  categories: CategoryItem[];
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
  onExportAll?: () => Promise<CategoryItem[]>;
  handleOpenCreate: () => void;
  handleOpenEdit: (cat: CategoryItem) => void;
  handleDelete: (id: number) => void;
  isModalOpen: boolean;
  setIsModalOpen: (open: boolean) => void;
  editingCategory: CategoryItem | null;
  formData: { name: string; description: string; parent_id: string };
  setFormData: React.Dispatch<React.SetStateAction<{ name: string; description: string; parent_id: string }>>;
  handleSubmit: (e: React.FormEvent) => void;
  deleteModalOpen: boolean;
  confirmDelete: () => void;
  setDeleteModalOpen: (open: boolean) => void;
  setCategoryToDelete: (id: number | null) => void;
}
