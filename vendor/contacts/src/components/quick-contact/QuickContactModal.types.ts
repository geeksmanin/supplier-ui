import React from 'react';
import { QuickModalBaseProps } from '@geeksman/core-ui';

export interface QuickContactFieldConfig {
  showPhone?: boolean;
  showEmail?: boolean;
  requirePhone?: boolean;
  requireEmail?: boolean;
}

export interface QuickContactInitialValues {
  name?: string;
  phone?: string;
  email?: string;
  organisation_id?: string;
}

export interface QuickContactLockedContext {
  organisation_id?: string;
  contact_type?: string;
}

export interface QuickContactModalProps
  extends QuickModalBaseProps<any, QuickContactFieldConfig> {
  initialValues?: QuickContactInitialValues;
  lockedContext?: QuickContactLockedContext;
}

export interface QuickContactModalViewProps {
  isOpen: boolean;
  fieldConfig: Required<QuickContactFieldConfig>;
  name: string;
  setName: (v: string) => void;
  phone: string;
  setPhone: (v: string) => void;
  email: string;
  setEmail: (v: string) => void;
  saving: boolean;
  error: string | null;
  onOpenFullForm: () => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}
