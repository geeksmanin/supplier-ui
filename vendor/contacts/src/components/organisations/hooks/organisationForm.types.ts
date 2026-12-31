import { BankAccountItem } from '../../common/BankAccount.types';
import { LinkedContactItem } from '../OrganisationFormPage.desktop';

export interface OrganisationAddressItem {
  id?: string;
  type: string;
  line1: string;
  line2?: string;
  district?: string;
  city: string;
  state: string;
  pinCode: string;
  isPrimary?: boolean;
}

export interface OrganisationDocItem {
  id?: string;
  name: string;
  docType: string;
  fileSize?: string;
  number?: string;
  fileUrl?: string;
  uploadedAt: string;
}

export interface OrganisationFormState {
  code: string;
  autoGenerateCode: boolean;
  name: string;
  logo?: string;
  constitutionType: string;
  organisationGroup: string;
  parentCompany: string;
  industry: string;
  organisationCategories: string[];
  organisationType: string;
  businessCategory: string;
  businessCategories: string[];
  renewAmount: string;
  status: string;
  remarks: string;
  mailingName: string;
  isMailingNameUserEdited: boolean;
  contactPerson: string;
  contactPersonDesignation: string;
  mobileNo: string;
  email: string;
  address: string;
  gstin: string;
  regType: string;
  pan: string;
  isPanUserEdited: boolean;
  placeOfSupply: string;
  additionalAddresses: OrganisationAddressItem[];
  documentAttachments: OrganisationDocItem[];
  bankAccounts: BankAccountItem[];
  linkedContacts: LinkedContactItem[];
}

export interface UseOrganisationFormOptions {
  id?: string;
  initialData?: Partial<OrganisationFormState>;
  fixedType?: string;
  parentFilterMode?: 'exclude_branches' | 'branches_only' | 'all';
  formKey?: string;
  isEdit?: boolean;
  onSuccess?: (data: any) => void;
  onSave?: (payload: any) => Promise<any>;
}
