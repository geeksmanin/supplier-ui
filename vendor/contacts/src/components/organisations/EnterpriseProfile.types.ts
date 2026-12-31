import type React from 'react';

export interface ProfileAddress {
  address_line1: string;
  address_line2: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
}

export interface ProfileDocument {
  id?: string;
  name: string;
  document_type: string;
  file_id: string;
  number: string;
  file_url?: string;
}

export interface EnterpriseProfileData {
  id: string;
  name: string;
  registration_number: string;
  tax_number: string;
  remark: string;
  logo: string;
  pan: string;
  gst: string;
  tan: string;
  billing_address: ProfileAddress;
  shipping_address: ProfileAddress;
  documents: ProfileDocument[];
}

export interface EnterpriseProfileViewProps {
  loading: boolean;
  saving: boolean;
  profile: EnterpriseProfileData;
  setProfile: React.Dispatch<React.SetStateAction<EnterpriseProfileData>>;
  handleSaveProfile: (updatedData: EnterpriseProfileData) => Promise<void>;
  refreshProfile: () => Promise<void>;
  name: string;
  setName: (val: string) => void;
  regNum: string;
  setRegNum: (val: string) => void;
  taxNum: string;
  setTaxNum: (val: string) => void;
  remark: string;
  setRemark: (val: string) => void;
  pan: string;
  setPan: (val: string) => void;
  gst: string;
  setGst: (val: string) => void;
  tan: string;
  setTan: (val: string) => void;
  billing: ProfileAddress;
  setBilling: React.Dispatch<React.SetStateAction<ProfileAddress>>;
  shipping: ProfileAddress;
  setShipping: React.Dispatch<React.SetStateAction<ProfileAddress>>;
  documents: ProfileDocument[];
  onSave: (e?: React.FormEvent) => void;
  copyBillingToShipping: () => void;
  addDocumentRow: () => void;
  removeDocumentRow: (index: number) => void;
  handleDocumentChange: (index: number, field: keyof ProfileDocument, value: string) => void;
  handleFileUpload: (index: number, e: React.ChangeEvent<HTMLInputElement>) => Promise<void>;
}
