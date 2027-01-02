import type { BankAccountItem } from '../../common/BankAccount.types';

export interface Address {
  id?: string;
  type: string;
  label?: string;
  attention?: string;
  address_line1: string;
  address_line2?: string;
  district?: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  is_default: boolean;
}

export interface Document {
  id?: string;
  name: string;
  document_type: string;
  file_id: string;
  number?: string;
  notes?: string;
  file_url?: string;
}

export interface DraftAddress {
  type: string;
  line: string;
  area: string;
  district: string;
  city: string;
  state: string;
  pincode: string;
}

export interface LinkedOrganisationItem {
  id?: string;
  client_key?: string;
  organisation_id: string;
  organisation_name?: string;
  designation: string;
  department?: string;
  is_primary: boolean;
  is_poc: boolean;
}

export interface ContactFormData {
  code: string;
  display_name: string;
  legal_name: string;
  email: string;
  phone: string;
  mobile: string;
  status: string;
  notes: string;
  photo: string;
  organisation_id: string;
  organisation: any;
  contact_type: string;
  addresses: Address[];
  documents: Document[];
  linked_organisations: LinkedOrganisationItem[];
  bank_accounts: BankAccountItem[];
  credit_limit: number;
  payment_terms: string;
  tax_exempt: boolean;
  lead_time_days: number;
  preferred_supplier: boolean;
  service_category: string;
  preferred_vendor: boolean;
  contract_start_date: string;
  contract_end_date: string;
  gender: string;
  date_of_birth: string;
  anniversary: string;
  religion: string;
  profession: string;
  phones: Array<{ phone: string; is_primary: boolean }>;
  emails: Array<{ email: string; is_primary: boolean }>;
  draft_address: DraftAddress;
}
