export interface BusinessOverviewData {
  id: string;
  code?: string;
  name: string;
  trade_name?: string;
  constitution?: string;
  constitution_type_id?: string;
  constitution_name?: string;
  logo?: string;
  logo_url?: string;
  status?: string;
  gstin?: string;
  pan?: string;
  assigned_branch_code?: string;
  is_primary?: boolean;
  is_active?: boolean;
  created_at?: string;
  reg_type?: string;
  primary_contact_id?: string;
  primary_contact_name?: string;
  primary_contact_designation?: string;
  primary_contact_phone?: string;
  primary_contact_email?: string;
  short_address?: string;
  organisation_type?: string;
  organisation_group_id?: string;
  organisation_group_name?: string;
  parent_organisation_id?: string;
  parent_organisation_name?: string;
  parent_company?: string;
  addresses?: AddressItemData[];
  contacts?: ContactPersonItemData[];
  bank_accounts?: BankAccountItemData[];
  documents?: DocumentItemData[];
}

export interface DocumentItemData {
  id?: string;
  organisation_id?: string;
  name: string;
  document_type: string;
  file_url?: string;
  file_id?: string;
  number?: string;
  reference_number?: string;
  file_size?: number;
}

export interface StatutoryLicenseData {
  organisation_id?: string;
  gstin?: string;
  pan?: string;
  drug_license_no?: string;
  drug_license_valid_upto?: string;
  fssai_no?: string;
  fssai_valid_upto?: string;
  msme_no?: string;
  cin_llpin?: string;
  documents?: Array<{
    id?: string;
    document_type: string;
    document_number?: string;
    file_name: string;
    file_url?: string;
    file_size?: number;
    mime_type?: string;
    uploaded_at?: string;
  }>;
}

export interface AddressItemData {
  id?: string;
  organisation_id?: string;
  type: 'BILLING' | 'SHIPPING' | 'REGISTERED' | string;
  is_default?: boolean;
  address_line1: string;
  address_line2?: string;
  city: string;
  district?: string;
  state: string;
  postal_code: string;
  country?: string;
  phone?: string;
  gstin?: string;
}

export interface ContactPersonItemData {
  id?: string;
  organisation_id?: string;
  first_name: string;
  last_name?: string;
  designation?: string;
  department?: string;
  phone_number: string;
  email?: string;
  is_primary?: boolean;
  is_poc?: boolean;
}

export interface BankAccountItemData {
  id?: string;
  organisation_id?: string;
  bank_name: string;
  account_number: string;
  ifsc_code: string;
  account_holder_name?: string;
  branch_name?: string;
  account_type?: 'CURRENT' | 'SAVINGS' | string;
  is_primary?: boolean;
}

export interface GstTaxpayerDetailsResponse {
  gstin: string;
  legal_name: string;
  trade_name?: string;
  constitution_of_business?: string;
  taxpayer_type?: string;
  status?: string;
  registration_date?: string;
  principal_address?: {
    address_line1?: string;
    address_line2?: string;
    city?: string;
    district?: string;
    state?: string;
    pincode?: string;
  };
}

export interface BusinessOverviewCardProps {
  data: BusinessOverviewData;
  onUpdate?: (updated: BusinessOverviewData) => void;
  onSetPrimary?: () => void;
}

export interface BusinessProfileApiAdapter {
  readonly scope: 'customer' | 'staff';
  createProfile: (payload: Record<string, any>) => Promise<any>;
  updateProfile: (id: string, payload: Record<string, any>) => Promise<any>;
}

export interface QuickGstOnboardingCardProps {
  initialData?: BusinessOverviewData | any;
  isEdit?: boolean;
  profileApi?: BusinessProfileApiAdapter;
  onProfileCreated?: (created: any) => void;
  onSuccess?: (newOrgId?: string) => void;
  onDismiss?: () => void;
}

export interface StatutoryLicenseCardProps {
  organisationId: string;
  data?: Partial<StatutoryLicenseData>;
  initialData?: Partial<StatutoryLicenseData>;
  onUpdate?: (updated: StatutoryLicenseData) => void;
}

export interface AddressListCardProps {
  organisationId: string;
  addresses?: AddressItemData[];
  onAddressSaved?: (newAddr: AddressItemData) => void;
}

export interface ContactPersonsCardProps {
  organisationId: string;
  persons?: ContactPersonItemData[];
  primaryContactId?: string;
  canManage?: boolean;
  onPersonSaved?: (newPerson: ContactPersonItemData) => void;
}

export interface BankAccountsCardProps {
  organisationId: string;
  accounts?: BankAccountItemData[];
  onAccountSaved?: (newAcc: BankAccountItemData) => void;
}
