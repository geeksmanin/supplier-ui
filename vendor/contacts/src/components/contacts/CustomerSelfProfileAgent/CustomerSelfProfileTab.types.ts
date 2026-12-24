import React from 'react';
import { CustomerBankAccount, CustomerProfileData } from '../../../hooks/useCustomerContacts';
import {
  SelfAddressFormState,
  SelfDocumentDraftState,
  SelfProfileFormState,
} from './CustomerSelfProfileAgent.types';

export interface ProfileFieldDescriptor {
  id: string;
  testId?: string;
  key: keyof Pick<
    SelfProfileFormState,
    | 'display_name'
    | 'legal_name'
    | 'first_name'
    | 'last_name'
    | 'email'
    | 'mobile'
    | 'phone'
    | 'website'
  >;
  label: string;
  type: 'text' | 'email' | 'tel' | 'url';
  placeholder: string;
  required?: boolean;
}

export const SELF_PROFILE_ESSENTIAL_FIELDS: ProfileFieldDescriptor[] = [
  {
    id: 'self-display-name',
    testId: 'self-profile-name-input',
    key: 'display_name',
    label: 'Name *',
    type: 'text',
    placeholder: 'Enter your full name',
    required: true,
  },
  {
    id: 'self-mobile',
    testId: 'self-profile-mobile-input',
    key: 'mobile',
    label: 'Mobile Number *',
    type: 'tel',
    placeholder: '+91 98765 43210',
    required: true,
  },
  {
    id: 'self-email',
    testId: 'self-profile-email-input',
    key: 'email',
    label: 'Email ID *',
    type: 'email',
    placeholder: 'name@company.com',
    required: true,
  },
];

export const SELF_PROFILE_OPTIONAL_CONTACT_FIELDS: ProfileFieldDescriptor[] = [
  { id: 'self-legal-name', key: 'legal_name', label: 'Full / Legal Name', type: 'text', placeholder: 'Optional legal name' },
  { id: 'self-first-name', key: 'first_name', label: 'First Name', type: 'text', placeholder: 'First name' },
  { id: 'self-last-name', key: 'last_name', label: 'Last Name', type: 'text', placeholder: 'Last name' },
  { id: 'self-phone', key: 'phone', label: 'Primary / Alternate Phone', type: 'tel', placeholder: 'Landline or alternate phone' },
  { id: 'self-website', key: 'website', label: 'Website', type: 'url', placeholder: 'https://example.com' },
];

export const SELF_PROFILE_CONTACT_FIELDS: ProfileFieldDescriptor[] = [
  ...SELF_PROFILE_ESSENTIAL_FIELDS,
  ...SELF_PROFILE_OPTIONAL_CONTACT_FIELDS,
];

export interface PicklistOption {
  value: string;
  label: string;
}

export interface CustomerSelfProfileTabViewProps {
  loading: boolean;
  profile: CustomerProfileData | null;
  formData: SelfProfileFormState;
  savingProfile: boolean;
  initials: string;
  addressTypeOptions: PicklistOption[];
  documentTypeOptions: PicklistOption[];
  stateOptions: PicklistOption[];
  editingAddressKey: string | null;
  addressDraft: SelfAddressFormState;
  availableAreas: string[];
  availableDistricts: string[];
  loadingPostal: boolean;
  deleteAddressKey: string | null;
  setDeleteAddressKey: (key: string | null) => void;
  documentDraft: SelfDocumentDraftState;
  uploadingDocument: boolean;
  deleteDocumentKey: string | null;
  setDeleteDocumentKey: (key: string | null) => void;
  handleFieldChange: <K extends keyof SelfProfileFormState>(
    field: K,
    value: SelfProfileFormState[K]
  ) => void;
  handleAddPhone: () => void;
  handlePhoneChange: (clientKey: string, phoneVal: string) => void;
  handlePrimaryPhoneToggle: (clientKey: string, checked: boolean) => void;
  handleRemovePhone: (clientKey: string) => void;
  handleAddEmail: () => void;
  handleEmailChange: (clientKey: string, emailVal: string) => void;
  handlePrimaryEmailToggle: (clientKey: string, checked: boolean) => void;
  handleRemoveEmail: (clientKey: string) => void;
  handleAddressDraftChange: <K extends keyof SelfAddressFormState>(
    field: K,
    value: SelfAddressFormState[K]
  ) => void;
  handlePincodeChange: (pinValue: string) => Promise<void>;
  handleCommitAddress: () => void;
  handleEditAddress: (addr: SelfAddressFormState) => void;
  handleCancelAddressEdit: () => void;
  handleConfirmDeleteAddress: () => void;
  handleDocumentDraftChange: <K extends keyof SelfDocumentDraftState>(
    field: K,
    value: SelfDocumentDraftState[K]
  ) => void;
  handleAttachDocument: () => Promise<void>;
  handleConfirmDeleteDocument: () => void;
  handleBankAccountsChange: (accounts: CustomerBankAccount[]) => void;
  isEditing: boolean;
  handleStartEdit: () => void;
  handleCancelEdit: () => void;
  isMoreDetailsOpen: boolean;
  toggleMoreDetails: () => void;
  handleResetProfile: () => void;
  handleSaveProfile: (e?: React.FormEvent) => void | Promise<void>;
  refreshProfile: () => void | Promise<void>;
}
