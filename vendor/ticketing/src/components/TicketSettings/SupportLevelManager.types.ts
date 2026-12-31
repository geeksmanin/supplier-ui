import React from 'react';
import type { SupportLevel } from '../../types/ticket';

export interface SupportLevelManagerProps {
  levels: SupportLevel[];
  loading: boolean;
  searchVal: string;
  setSearchVal: (val: string) => void;
  showModal: boolean;
  setShowModal: (val: boolean) => void;
  editingLevel: SupportLevel | null;
  name: string;
  setName: (val: string) => void;
  code: string;
  setCode: (val: string) => void;
  description: string;
  setDescription: (val: string) => void;
  color: string;
  setColor: (val: string) => void;
  sortOrder: number;
  setSortOrder: (val: number) => void;
  isActive: boolean;
  setIsActive: (val: boolean) => void;
  saving: boolean;
  deleteId: string | null;
  setDeleteId: (id: string | null) => void;
  handleOpenCreate: () => void;
  handleOpenEdit: (lvl: SupportLevel) => void;
  handleSave: (e: React.FormEvent) => Promise<void>;
  handleDelete: (id: string) => Promise<void>;
  COLOR_PRESETS: Array<{ label: string; value: string }>;
}
