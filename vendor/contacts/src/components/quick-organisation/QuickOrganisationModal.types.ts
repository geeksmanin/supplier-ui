import React from 'react';
import { QuickModalBaseProps } from '@geeksman/core-ui';
import { Organisation } from '../organisations/types';

export interface QuickOrganisationFieldConfig {
  showGstin?: boolean;
  showOrgType?: boolean;
  showAddress?: boolean;
  showPhone?: boolean;
  showEmail?: boolean;
  requireGstin?: boolean;
  requirePhone?: boolean;
  requireEmail?: boolean;
  requireAddress?: boolean;
}

export interface QuickOrganisationInitialValues {
  name?: string;
  gstin?: string;
  organisation_type_id?: string;
  address?: string;
  phone?: string;
  email?: string;
}

export interface QuickOrganisationLockedContext {
  role?: 'customer' | 'supplier' | 'vendor' | string;
}

export interface QuickOrganisationModalProps
  extends QuickModalBaseProps<Organisation, QuickOrganisationFieldConfig> {
  initialValues?: QuickOrganisationInitialValues;
  lockedContext?: QuickOrganisationLockedContext;
  preset?: 'invoice-b2b' | 'minimal' | string;
}

export interface OrgTypeOption {
  id: string;
  name: string;
  code?: string;
}

export interface QuickOrganisationFieldsProps {
  fieldConfig: Required<QuickOrganisationFieldConfig>;
  roleLabel: string;
  name: string;
  setName: (v: string) => void;
  showGstinSection: boolean;
  onToggleGstinSection: () => void;
  gstin: string;
  setGstin: (v: string) => void;
  captchaBase64: string;
  captchaInput: string;
  setCaptchaInput: (v: string) => void;
  loadingCaptcha: boolean;
  verifyingGst: boolean;
  gstVerified: boolean;
  gstError: string;
  onRefreshCaptcha: () => void;
  onVerifyGst: () => void;
  organisationTypeId: string;
  setOrganisationTypeId: (v: string) => void;
  orgTypeOptions: OrgTypeOption[];
  loadingOrgTypes: boolean;
  address: string;
  setAddress: (v: string) => void;
  phone: string;
  setPhone: (v: string) => void;
  email: string;
  setEmail: (v: string) => void;
  saving: boolean;
  error: string | null;
  fullFormUrl: string;
  onOpenFullForm: () => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  onFormKeyDown: (e: React.KeyboardEvent<HTMLFormElement>) => void;
}

export interface QuickOrganisationModalViewProps extends QuickOrganisationFieldsProps {
  isOpen: boolean;
}
