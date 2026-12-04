import React from 'react';
import { CustomerProfileData } from '../../../hooks/useCustomerContacts';
import { SelfProfileFormState } from './CustomerSelfProfileAgent.types';

export interface ProfileFieldDescriptor {
  id: string;
  key: keyof SelfProfileFormState;
  label: string;
  type: 'text' | 'email' | 'tel' | 'url';
  placeholder: string;
  required?: boolean;
}

export const SELF_PROFILE_CONTACT_FIELDS: ProfileFieldDescriptor[] = [
  { id: 'self-display-name', key: 'display_name', label: 'Display Name *', type: 'text', placeholder: 'Enter your full name', required: true },
  { id: 'self-legal-name', key: 'legal_name', label: 'Full / Legal Name', type: 'text', placeholder: 'Optional legal name' },
  { id: 'self-first-name', key: 'first_name', label: 'First Name', type: 'text', placeholder: 'First name' },
  { id: 'self-last-name', key: 'last_name', label: 'Last Name', type: 'text', placeholder: 'Last name' },
  { id: 'self-email', key: 'email', label: 'Email Address', type: 'email', placeholder: 'name@company.com' },
  { id: 'self-mobile', key: 'mobile', label: 'Mobile Number', type: 'tel', placeholder: '+91 98765 43210' },
  { id: 'self-phone', key: 'phone', label: 'Alternate Phone', type: 'tel', placeholder: 'Landline or alternate phone' },
  { id: 'self-website', key: 'website', label: 'Website', type: 'url', placeholder: 'https://example.com' },
];

export interface CustomerSelfProfileTabViewProps {
  loading: boolean;
  profile: CustomerProfileData | null;
  formData: SelfProfileFormState;
  savingProfile: boolean;
  initials: string;
  handleFieldChange: (field: keyof SelfProfileFormState, value: string) => void;
  handleResetProfile: () => void;
  handleSaveProfile: (e: React.FormEvent) => void | Promise<void>;
  refreshProfile: () => void | Promise<void>;
}
