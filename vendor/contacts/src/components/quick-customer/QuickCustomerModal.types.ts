import React from 'react';
import { QuickCustomerPartyOption } from '../../hooks/useQuickCustomer';

export interface QuickCustomerFieldConfig {
  showName?: boolean;
  showPhone?: boolean;
  showAddress?: boolean;
  requirePhone?: boolean;
  allowGstCustomer?: boolean;
}

export interface QuickCustomerModalProps {
  isOpen: boolean;
  initialPhone?: string;
  fieldConfig?: QuickCustomerFieldConfig;
  onClose: () => void;
  onCustomerCreated: (party: QuickCustomerPartyOption) => void;
}

export interface QuickCustomerFieldsProps {
  fieldConfig?: QuickCustomerFieldConfig;
  phone: string;
  setPhone: (v: string) => void;
  name: string;
  setName: (v: string) => void;
  address: string;
  setAddress: (v: string) => void;
  gstRegistered: boolean;
  setGstRegistered: (v: boolean) => void;
  gstin: string;
  setGstin: (v: string) => void;
  legalName: string;
  setLegalName: (v: string) => void;
  stateName: string;
  setStateName: (v: string) => void;
  captchaModalOpen: boolean;
  setCaptchaModalOpen: (v: boolean) => void;
  handleGstDetailsSuccess: (details: any) => void;
  saving: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export interface QuickCustomerModalViewProps extends QuickCustomerFieldsProps {
  isOpen: boolean;
}
