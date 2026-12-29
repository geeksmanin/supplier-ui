import React from 'react';

export interface GroupItem {
  id: number;
  name: string;
  description: string;
  image_path?: string;
  media_path?: string;
}

export interface GroupListProps {
  groups: GroupItem[];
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
  onExportAll?: () => Promise<GroupItem[]>;
  handleOpenCreate: () => void;
  handleOpenEdit: (grp: GroupItem) => void;
  handleDelete: (id: number) => void;
  isModalOpen: boolean;
  setIsModalOpen: (open: boolean) => void;
  editingGroup: GroupItem | null;
  formData: { name: string; description: string };
  setFormData: React.Dispatch<React.SetStateAction<{ name: string; description: string }>>;
  handleSubmit: (e: React.FormEvent) => void;
  deleteModalOpen: boolean;
  confirmDelete: () => void;
  setDeleteModalOpen: (open: boolean) => void;
  setGroupToDelete: (id: number | null) => void;
}
