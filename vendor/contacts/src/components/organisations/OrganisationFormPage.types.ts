import React from 'react';
import { BankAccountItem } from '../common/BankAccountSection';

export interface LinkedContactItem {
  id?: string;
  name: string;
  designation: string;
  department?: string;
  phone: string;
  email: string;
  is_primary?: boolean;
  create_new_contact?: boolean;
  auto_linked?: boolean;
}

export interface OrganisationFormPageProps {
  isEdit: boolean;
  saving: boolean;
  code: string;
  setCode: (v: string) => void;
  autoGenerateCode: boolean;
  setAutoGenerateCode: (v: boolean) => void;
  name: string;
  setName: (v: string) => void;
  tradeName?: string;
  setTradeName?: (v: string) => void;
  additionalTradeNames?: string[];
  sharedStatutoryMatches?: Array<{ organisation_id: string; code: string; name: string; trade_name: string; gst: string; pan: string; is_primary: boolean }>;
  logo?: string;
  setLogo?: (v: string) => void;
  constitutionType: string;
  setConstitutionType: (v: string) => void;
  constitutionOptions: Array<{ value: string; label: string }>;
  setConstitutionOptions?: React.Dispatch<React.SetStateAction<Array<{ value: string; label: string }>>>;
  organisationGroup: string;
  setOrganisationGroup: (v: string) => void;
  groupOptions: Array<{ value: string; label: string }>;
  setGroupOptions?: React.Dispatch<React.SetStateAction<Array<{ value: string; label: string }>>>;
  parentCompany: string;
  setParentCompany: (v: string) => void;
  parentCompanyOptions: Array<{ value: string; label: string }>;
  asyncParentConfig: any;
  industry: string;
  setIndustry: (v: string) => void;
  industryOptions: Array<{ value: string; label: string }>;
  setIndustryOptions?: React.Dispatch<React.SetStateAction<Array<{ value: string; label: string }>>>;
  organisationCategories: string[];
  setOrganisationCategories?: (v: string[] | ((prev: string[]) => string[])) => void;
  categoryOptions: Array<{ value: string; label: string }>;
  setCategoryOptions?: React.Dispatch<React.SetStateAction<Array<{ value: string; label: string }>>>;
  organisationType: string;
  setOrganisationType: (v: string) => void;
  typeOptions: Array<{ value: string; label: string }>;
  setTypeOptions?: React.Dispatch<React.SetStateAction<Array<{ value: string; label: string }>>>;
  businessCategory: string;
  setBusinessCategory: (v: string) => void;
  businessCategories: string[];
  setBusinessCategories?: (v: string[] | ((prev: string[]) => string[])) => void;
  businessCategoryOptions: Array<{ value: string; label: string }>;
  setBusinessCategoryOptions?: React.Dispatch<React.SetStateAction<Array<{ value: string; label: string }>>>;
  onRefreshMasters?: () => void;
  status: string;
  setStatus: (v: string) => void;
  mailingName: string;
  setMailingName: (v: string) => void;
  contactPerson: string;
  setContactPerson: (v: string) => void;
  contactPersonDesignation: string;
  setContactPersonDesignation: (v: string) => void;
  mobileNo: string;
  setMobileNo: (v: string) => void;
  email: string;
  setEmail: (v: string) => void;
  address: string;
  setAddress: (v: string) => void;
  gstin: string;
  setGstin: (v: string) => void;
  handleGstinChange: (val: string) => void;
  fetchingGstDetails?: boolean;
  gstVerifiedDetails?: any;
  setShowCaptchaModal?: (v: boolean) => void;
  regType: string;
  setRegType: (v: string) => void;
  pan: string;
  setPan: (v: string) => void;
  handlePanChange: (val: string) => void;
  placeOfSupply: string;
  setPlaceOfSupply: (v: string) => void;
  stateOptions: Array<{ value: string; label: string }>;
  remarks: string;
  setRemarks: (v: string) => void;
  
  // Linked Contacts Mapping Array Props
  linkedContacts: LinkedContactItem[];
  setLinkedContacts: React.Dispatch<React.SetStateAction<LinkedContactItem[]>>;
  existingContactsOptions: Array<{ value: string; label: string; phone?: string; email?: string }>;
  handleContactSearchBackend?: (query: string) => void;
  searchContactsByPhone?: (phone: string) => Promise<any[]>;
  searchContacts?: (query: string, limit?: number) => Promise<any[]>;
  matchedPhoneContactsCount?: number;
  isPhoneSearching?: boolean;
  updateLinkedContactRow?: (index: number, field: string, value: any) => void;
  setPrimaryLinkedContact?: (index: number) => void;
  // Multiple Addresses & Document Attachments Props
  additionalAddresses?: Array<{ id?: string; type: string; line1: string; line2?: string; district?: string; city: string; state: string; pinCode: string; isPrimary?: boolean }>;
  setAdditionalAddresses?: React.Dispatch<React.SetStateAction<Array<{ id?: string; type: string; line1: string; line2?: string; district?: string; city: string; state: string; pinCode: string; isPrimary?: boolean }>>>;
  addressTypeOptions?: Array<{ value: string; label: string }>;
  setAddressTypeOptions?: React.Dispatch<React.SetStateAction<Array<{ value: string; label: string }>>>;
  documentAttachments?: Array<{ id?: string; name: string; docType: string; fileSize?: string; number?: string; fileUrl?: string; uploadedAt: string }>;
  setDocumentAttachments?: React.Dispatch<React.SetStateAction<Array<{ id?: string; name: string; docType: string; fileSize?: string; number?: string; fileUrl?: string; uploadedAt: string }>>>;
  documentTypeOptions?: Array<{ value: string; label: string }>;
  setDocumentTypeOptions?: React.Dispatch<React.SetStateAction<Array<{ value: string; label: string }>>>;
  bankAccounts?: BankAccountItem[];
  setBankAccounts?: React.Dispatch<React.SetStateAction<BankAccountItem[]>>;

  handleSave: () => void;
  handleFormKeyDown: (e: React.KeyboardEvent<HTMLDivElement>) => void;
  onCancel: () => void;

  masterCreateConfig: any;
  setMasterCreateConfig: (v: any) => void;
  masterCodeExists: boolean;
  setMasterCodeExists: (v: boolean) => void;
  isMasterValidatingCode: boolean;
  setIsMasterValidatingCode: (v: boolean) => void;
  hasMasterValidatedCode: boolean;
  setHasMasterValidatedCode: (v: boolean) => void;
  triggerCreateMaster: (type: string, label: string, onSuccess: (newName: string) => void) => void;
  handleCreateMaster: (type: string, payload: any) => Promise<string | null>;
  handleMasterCreateSubmit?: (e: React.FormEvent) => void;

  hasDraft?: boolean;
  handleRestoreDraft?: () => void;
  draftRestored?: boolean;
  draftTime?: string | null;
  discardDraft?: () => void;
  handleClearForm?: () => void;
  organisationsList?: any[];
  captchaBase64?: string;
  captchaInput?: string;
  setCaptchaInput?: (v: string) => void;
  loadingCaptcha?: boolean;
  submittingGstDetails?: boolean;
  gstErrorMsg?: string;
  loadCaptcha?: () => void;
  handleVerifyGstWithCaptcha?: () => void;

  // Optional Custom Tabs Extension
  customTabs?: Array<{ id: string; label: string; icon?: React.ReactNode }>;
  activeTab?: string;
  onTabChange?: (tabId: string) => void;
  tabContent?: { [tabId: string]: React.ReactNode };
  saveButtonText?: string;
  desktopDrafts?: any;
}

export type OrganisationFormPageDesktopProps = OrganisationFormPageProps;
