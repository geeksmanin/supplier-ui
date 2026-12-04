import React from 'react';
import { CustomerAddress } from '../../../hooks/useCustomerContacts';
import { SelfAddressFormState } from './CustomerSelfProfileAgent.types';

export interface AddressFieldDescriptor {
  id: string;
  key: Exclude<keyof SelfAddressFormState, 'type' | 'is_default' | 'attention' | 'district'>;
  label: string;
  placeholder: string;
  required?: boolean;
}

export const SELF_ADDRESS_TEXT_FIELDS: AddressFieldDescriptor[] = [
  { id: 'addr-label', key: 'label', label: 'Label', placeholder: 'e.g. Home, Main Clinic' },
  { id: 'addr-line1', key: 'address_line1', label: 'Address Line 1 *', placeholder: 'Street, building, suite', required: true },
  { id: 'addr-line2', key: 'address_line2', label: 'Address Line 2', placeholder: 'Area, landmark' },
  { id: 'addr-city', key: 'city', label: 'City *', placeholder: 'City', required: true },
  { id: 'addr-state', key: 'state', label: 'State', placeholder: 'State' },
  { id: 'addr-postal', key: 'postal_code', label: 'Postal / PIN Code', placeholder: 'PIN code' },
  { id: 'addr-country', key: 'country', label: 'Country', placeholder: 'Country' },
];

export interface CustomerSelfAddressesTabViewProps {
  addresses: CustomerAddress[];
  editingAddressId: string | null;
  addressForm: SelfAddressFormState;
  savingAddress: boolean;
  deleteAddressId: string | null;
  setDeleteAddressId: (id: string | null) => void;
  addressDraft: {
    hasDraft: boolean;
    draftTime: string | null;
    handleRestoreDraft: () => void;
    handleDismissDraft: () => void;
  };
  handleAddressFieldChange: <K extends keyof SelfAddressFormState>(
    field: K,
    value: SelfAddressFormState[K]
  ) => void;
  handleEditAddress: (addr: CustomerAddress) => void;
  handleCancelAddressEdit: () => void;
  handleSaveAddress: (e: React.FormEvent) => void | Promise<void>;
  handleConfirmDeleteAddress: () => void | Promise<void>;
}
