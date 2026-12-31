import React from 'react';

export interface AddressItemData {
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

export interface DocumentItemData {
  id?: string;
  organisation_id?: string;
  name: string;
  docType?: string;
  document_type?: string;
  fileSize?: string;
  file_size?: number;
  number?: string;
  reference_number?: string;
  fileUrl?: string;
  file_url?: string;
  file_id?: string;
  uploadedAt?: string;
}

export interface ContactPersonItemData {
  id?: string;
  name: string;
  designation?: string;
  department?: string;
  phone: string;
  email?: string;
  is_primary?: boolean;
}

export interface BankAccountItemData {
  id?: string;
  bank_name: string;
  account_number: string;
  ifsc_code: string;
  account_holder_name?: string;
  account_type?: string;
  is_primary?: boolean;
}

export interface CreateOrganisationCardProps {
  onSuccess: (newOrgId?: string) => void;
  onCancel: () => void;
  initialData?: any;
  mode?: 'create' | 'edit';
}

import type { UseOrganisationFormCardReturn } from '../hooks/useOrganisationFormCard';

export interface CreateOrganisationCardDesktopProps extends CreateOrganisationCardProps {
  form: UseOrganisationFormCardReturn;
}
export interface CreateOrganisationCardMobileProps extends CreateOrganisationCardProps {
  form: UseOrganisationFormCardReturn;
}

