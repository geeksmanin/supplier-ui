import type { SelectOption } from '@geeksman/core-ui';
import type { LocationType, LocationTypeFormData } from '../hooks/useLocationTypes';

export interface LocationTypeModalProps {
  isOpen: boolean;
  editItem: LocationType | null;
  formData: LocationTypeFormData;
  setFormData: (val: LocationTypeFormData) => void;
  listData: LocationType[];
  parentOptions: SelectOption[];
  roleOptions: SelectOption[];
  submitting: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}
