import { SelectOption } from '@geeksman/core-ui';
import { ItemSlottingRecord } from '../../hooks/useItemSlotting';
import { useItemSlottingForm } from '../../hooks/useItemSlottingForm';

export interface ItemSlottingModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: 'create' | 'edit';
  initialRecord?: ItemSlottingRecord | null;
  roomOptions: SelectOption[];
  onSave: (
    variantId: string,
    locationId: string,
    slotType: string,
    isDefault: boolean,
    remarks?: string
  ) => Promise<boolean>;
}

export type ItemSlottingFormState = ReturnType<typeof useItemSlottingForm>;

export const SLOT_TYPE_OPTIONS: SelectOption[] = [
  { value: 'PRIMARY', label: 'PRIMARY (Main Storage)' },
  { value: 'OVERFLOW', label: 'OVERFLOW (Surplus Reserve)' },
  { value: 'PICK_FACE', label: 'PICK_FACE (Fast Picking)' },
  { value: 'STAGING', label: 'STAGING (Temporary Bay)' },
];
