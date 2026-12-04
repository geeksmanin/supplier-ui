import { CustomerAddress, CustomerProfileData, CustomerProfileUpdatePayload } from '../../../hooks/useCustomerContacts';

export interface SelfProfileFormState {
  display_name: string;
  legal_name: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  mobile: string;
  website: string;
  language: string;
  photo: string;
  gender: string;
  date_of_birth: string;
  anniversary: string;
  profession: string;
  notes: string;
}

export const DEFAULT_SELF_PROFILE_FORM: SelfProfileFormState = {
  display_name: '',
  legal_name: '',
  first_name: '',
  last_name: '',
  email: '',
  phone: '',
  mobile: '',
  website: '',
  language: '',
  photo: '',
  gender: '',
  date_of_birth: '',
  anniversary: '',
  profession: '',
  notes: '',
};

export function mapProfileToForm(profile?: CustomerProfileData | null): SelfProfileFormState {
  if (!profile) return { ...DEFAULT_SELF_PROFILE_FORM };
  return {
    display_name: profile.display_name || '',
    legal_name: profile.legal_name || '',
    first_name: profile.first_name || '',
    last_name: profile.last_name || '',
    email: profile.email || '',
    phone: profile.phone || '',
    mobile: profile.mobile || '',
    website: profile.website || '',
    language: profile.language || '',
    photo: profile.photo || '',
    gender: profile.gender || '',
    date_of_birth: profile.date_of_birth || '',
    anniversary: profile.anniversary || '',
    profession: profile.profession || '',
    notes: profile.notes || '',
  };
}

export function mapProfileFormToPayload(form: SelfProfileFormState): CustomerProfileUpdatePayload {
  return {
    display_name: form.display_name.trim(),
    legal_name: form.legal_name.trim(),
    first_name: form.first_name.trim(),
    last_name: form.last_name.trim(),
    email: form.email.trim(),
    phone: form.phone.trim(),
    mobile: form.mobile.trim(),
    website: form.website.trim(),
    language: form.language.trim(),
    photo: form.photo.trim(),
    gender: form.gender.trim(),
    date_of_birth: form.date_of_birth.trim(),
    anniversary: form.anniversary.trim(),
    profession: form.profession.trim(),
    notes: form.notes.trim(),
  };
}

export interface SelfAddressFormState {
  type: string;
  label: string;
  attention: string;
  address_line1: string;
  address_line2: string;
  district: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  is_default: boolean;
}

export const DEFAULT_SELF_ADDRESS_FORM: SelfAddressFormState = {
  type: 'SHIPPING',
  label: '',
  attention: '',
  address_line1: '',
  address_line2: '',
  district: '',
  city: '',
  state: '',
  postal_code: '',
  country: 'India',
  is_default: false,
};

export function mapAddressToForm(addr?: CustomerAddress | null): SelfAddressFormState {
  if (!addr) return { ...DEFAULT_SELF_ADDRESS_FORM };
  return {
    type: addr.type || 'SHIPPING',
    label: addr.label || '',
    attention: addr.attention || '',
    address_line1: addr.address_line1 || '',
    address_line2: addr.address_line2 || '',
    district: addr.district || '',
    city: addr.city || '',
    state: addr.state || '',
    postal_code: addr.postal_code || '',
    country: addr.country || 'India',
    is_default: Boolean(addr.is_default),
  };
}

export function mapAddressFormToPayload(form: SelfAddressFormState): Partial<CustomerAddress> {
  return {
    type: form.type || 'SHIPPING',
    label: form.label.trim(),
    attention: form.attention.trim(),
    address_line1: form.address_line1.trim(),
    address_line2: form.address_line2.trim(),
    district: form.district.trim(),
    city: form.city.trim(),
    state: form.state.trim(),
    postal_code: form.postal_code.trim(),
    country: form.country.trim(),
    is_default: form.is_default,
  };
}

export const GENDER_OPTIONS = [
  { value: 'Male', label: 'Male' },
  { value: 'Female', label: 'Female' },
  { value: 'Other', label: 'Other' },
  { value: 'Prefer not to say', label: 'Prefer not to say' },
];

export const LANGUAGE_OPTIONS = [
  { value: 'en', label: 'English' },
  { value: 'en-IN', label: 'English (India)' },
  { value: 'hi', label: 'Hindi' },
];

export const ADDRESS_TYPE_OPTIONS = [
  { value: 'SHIPPING', label: 'Shipping / Delivery' },
  { value: 'BILLING', label: 'Billing' },
  { value: 'OFFICE', label: 'Office' },
  { value: 'WAREHOUSE', label: 'Warehouse' },
  { value: 'RETURN', label: 'Return' },
];
