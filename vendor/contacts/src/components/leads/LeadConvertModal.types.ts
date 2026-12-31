import type React from 'react';

export interface LeadToConvert {
  id: string;
  title: string;
  description: string;
  email: string | null;
  phone: string | null;
  company: { String: string; Valid: boolean } | null;
  value: number;
}

export interface LeadConvertEnquiryItem {
  id?: string;
  product_id: string;
  quantity: number;
  uom: string;
}

export interface LeadConvertModalProps {
  isOpen: boolean;
  onClose: () => void;
  lead: LeadToConvert | null;
  onSuccess: () => void;
}

export interface LeadConvertModalViewProps {
  onClose: () => void;
  displayName: string;
  setDisplayName: (val: string) => void;
  legalName: string;
  setLegalName: (val: string) => void;
  email: string;
  setEmail: (val: string) => void;
  phone: string;
  setPhone: (val: string) => void;
  orgName: string;
  setOrgName: (val: string) => void;
  createEnquiry: boolean;
  setCreateEnquiry: (val: boolean) => void;
  enquiryItems: LeadConvertEnquiryItem[];
  submitting: boolean;
  error: string | null;
  onAddItem: () => void;
  onRemoveItem: (idx: number) => void;
  onItemChange: (idx: number, field: string, value: any) => void;
  onSubmit: (e: React.FormEvent) => void;
}
