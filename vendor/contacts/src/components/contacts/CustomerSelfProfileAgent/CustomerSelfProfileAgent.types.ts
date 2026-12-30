import {
  CustomerAddress,
  CustomerBankAccount,
  CustomerContactDocument,
  CustomerContactEmail,
  CustomerContactPhone,
  CustomerLinkedOrganisation,
  CustomerProfileData,
  CustomerProfileUpdatePayload,
} from '../../../hooks/useCustomerContacts';

let clientKeySeq = 0;

export function nextClientKey(prefix: string): string {
  clientKeySeq += 1;
  return `${prefix}-${clientKeySeq}`;
}

export interface SelfProfilePhoneRow {
  clientKey: string;
  id?: string;
  phone: string;
  is_primary: boolean;
}

export interface SelfProfileEmailRow {
  clientKey: string;
  id?: string;
  email: string;
  is_primary: boolean;
}

export interface SelfAddressFormState {
  clientKey?: string;
  id?: string;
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

export interface SelfDocumentFormState {
  clientKey: string;
  id?: string;
  name: string;
  document_type: string;
  file_id: string;
  file_url?: string;
  number: string;
  notes: string;
  uploadedAt?: string;
}

export interface SelfDocumentDraftState {
  document_type: string;
  name: string;
  number: string;
  notes: string;
  file: File | null;
}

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
  currency: string;
  photo: string;
  gender: string;
  date_of_birth: string;
  anniversary: string;
  religion: string;
  profession: string;
  notes: string;
  phones: SelfProfilePhoneRow[];
  emails: SelfProfileEmailRow[];
  addresses: SelfAddressFormState[];
  documents: SelfDocumentFormState[];
  bank_accounts: CustomerBankAccount[];
  linked_organisations: CustomerLinkedOrganisation[];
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

export const DEFAULT_SELF_DOCUMENT_DRAFT: SelfDocumentDraftState = {
  document_type: 'PAN',
  name: '',
  number: '',
  notes: '',
  file: null,
};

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
  currency: 'INR',
  photo: '',
  gender: '',
  date_of_birth: '',
  anniversary: '',
  religion: '',
  profession: '',
  notes: '',
  phones: [],
  emails: [],
  addresses: [],
  documents: [],
  bank_accounts: [],
  linked_organisations: [],
};

export function mapAddressToForm(addr?: CustomerAddress | null): SelfAddressFormState {
  if (!addr) {
    return { ...DEFAULT_SELF_ADDRESS_FORM, clientKey: nextClientKey('addr') };
  }
  return {
    clientKey: addr.id || nextClientKey('addr'),
    id: addr.id,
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
    id: form.id || undefined,
    type: form.type || 'SHIPPING',
    label: form.label.trim(),
    attention: form.attention.trim(),
    address_line1: form.address_line1.trim(),
    address_line2: form.address_line2.trim(),
    district: form.district.trim(),
    city: form.city.trim(),
    state: form.state.trim(),
    postal_code: form.postal_code.trim(),
    country: form.country.trim() || 'India',
    is_default: Boolean(form.is_default),
  };
}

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
    currency: profile.currency || 'INR',
    photo: profile.photo || '',
    gender: profile.gender || '',
    date_of_birth: profile.date_of_birth || '',
    anniversary: profile.anniversary || '',
    religion: profile.religion || '',
    profession: profile.profession || '',
    notes: profile.notes || '',
    phones: (profile.phones || []).map((p: CustomerContactPhone) => ({
      clientKey: p.id || nextClientKey('phone'),
      id: p.id,
      phone: p.phone || '',
      is_primary: Boolean(p.is_primary),
    })),
    emails: (profile.emails || []).map((e: CustomerContactEmail) => ({
      clientKey: e.id || nextClientKey('email'),
      id: e.id,
      email: e.email || '',
      is_primary: Boolean(e.is_primary),
    })),
    addresses: (profile.addresses || []).map((addr: CustomerAddress) => mapAddressToForm(addr)),
    documents: (profile.documents || []).map((doc: CustomerContactDocument) => ({
      clientKey: doc.id || nextClientKey('doc'),
      id: doc.id,
      name: doc.name || '',
      document_type: doc.document_type || 'OTHER',
      file_id: doc.file_id || '',
      file_url: doc.file_url || '',
      number: doc.number || '',
      notes: doc.notes || '',
      uploadedAt: doc.created_at ? String(doc.created_at).slice(0, 10) : '',
    })),
    bank_accounts: (profile.bank_accounts || []).map((acc: CustomerBankAccount) => ({
      ...acc,
      account_holder_name: acc.account_holder_name || acc.account_holder || '',
      ifsc_code: acc.ifsc_code || acc.ifsc || '',
    })),
    linked_organisations: (profile.organisation_contacts || []).map((oc) => ({ ...oc })),
  };
}

export function mapProfileFormToPayload(
  form: SelfProfileFormState,
  draftAddress?: SelfAddressFormState | null,
  editingAddressKey?: string | null,
  includeMoreDetails = true
): CustomerProfileUpdatePayload {
  const essentialPayload: CustomerProfileUpdatePayload = {
    display_name: form.display_name.trim(),
    mobile: form.mobile.trim(),
    email: form.email.trim(),
  };

  if (!includeMoreDetails) {
    return essentialPayload;
  }

  const addressList: SelfAddressFormState[] = [...(form.addresses || [])];
  if (
    draftAddress &&
    !editingAddressKey &&
    (draftAddress.address_line1.trim() || draftAddress.postal_code.trim())
  ) {
    addressList.push({
      ...draftAddress,
      is_default: addressList.length === 0 ? true : draftAddress.is_default,
    });
  }

  return {
    ...essentialPayload,
    legal_name: form.legal_name.trim(),
    first_name: form.first_name.trim(),
    last_name: form.last_name.trim(),
    phone: form.phone.trim(),
    website: form.website.trim(),
    language: form.language.trim(),
    currency: form.currency.trim(),
    photo: form.photo.trim(),
    gender: form.gender.trim(),
    date_of_birth: form.date_of_birth.trim(),
    anniversary: form.anniversary.trim(),
    religion: form.religion.trim(),
    profession: form.profession.trim(),
    notes: form.notes.trim(),
    phones: (form.phones || [])
      .filter((p) => p.phone.trim() !== '')
      .map((p) => ({
        phone: p.phone.trim(),
        is_primary: Boolean(p.is_primary),
      })),
    emails: (form.emails || [])
      .filter((e) => e.email.trim() !== '')
      .map((e) => ({
        email: e.email.trim(),
        is_primary: Boolean(e.is_primary),
      })),
    addresses: addressList.map((addr) => mapAddressFormToPayload(addr)),
    documents: (form.documents || []).map((doc) => ({
      id: doc.id || undefined,
      name: doc.name.trim(),
      document_type: doc.document_type || 'OTHER',
      file_id: doc.file_id.trim(),
      number: doc.number.trim(),
      notes: doc.notes.trim(),
    })),
    bank_accounts: (form.bank_accounts || []).map((acc) => ({
      id: acc.id || undefined,
      bank_name: (acc.bank_name || '').trim(),
      account_holder_name: (acc.account_holder_name || acc.account_holder || '').trim(),
      account_number: (acc.account_number || '').trim(),
      ifsc_code: (acc.ifsc_code || acc.ifsc || '').trim().toUpperCase(),
      branch_name: (acc.branch_name || '').trim(),
      account_type: acc.account_type || 'Current',
      upi_id: (acc.upi_id || '').trim(),
      is_primary: Boolean(acc.is_primary),
      is_active: acc.is_active !== false,
    })),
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
  { value: 'mr', label: 'Marathi' },
  { value: 'gu', label: 'Gujarati' },
  { value: 'ta', label: 'Tamil' },
  { value: 'te', label: 'Telugu' },
];

export const ADDRESS_TYPE_OPTIONS = [
  { value: 'SHIPPING', label: 'Shipping Address' },
  { value: 'BILLING', label: 'Billing Address' },
  { value: 'OFFICE', label: 'Office Address' },
  { value: 'WAREHOUSE', label: 'Warehouse Address' },
  { value: 'RETURN', label: 'Return Address' },
];

export const DOCUMENT_TYPE_OPTIONS = [
  { value: 'PAN', label: 'PAN Card' },
  { value: 'GST', label: 'GST Certificate' },
  { value: 'LICENSE', label: 'Identity / License' },
  { value: 'TRADE_LICENSE', label: 'Trade License' },
  { value: 'CONTRACT', label: 'Contract / Agreement' },
  { value: 'BANK_DOCUMENT', label: 'Bank Proof / Cancelled Cheque' },
  { value: 'TAX', label: 'Tax Document' },
  { value: 'OTHER', label: 'Other Document' },
];
