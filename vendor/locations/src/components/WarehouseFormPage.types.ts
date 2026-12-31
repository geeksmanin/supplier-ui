import type React from 'react';
import type { SelectOption } from '@geeksman/core-ui';

export interface WarehouseFormData {
  code: string;
  name: string;
  location_type_id: string;
  parent_id: string | null;
  is_active: boolean;
}

export interface WarehouseFormViewProps {
  id?: string;
  isEdit: boolean;
  loading: boolean;
  types: SelectOption[];
  allLocations: SelectOption[];
  formData: WarehouseFormData;
  hasDraft: boolean;
  draftTime: string | null;
  onRestoreDraft: () => void;
  onDismissDraft: () => void;
  onChange: (fields: Partial<WarehouseFormData>) => void;
  onCancel: () => void;
  onSubmit: (e: React.FormEvent) => void;
  onSave: () => void;
}
