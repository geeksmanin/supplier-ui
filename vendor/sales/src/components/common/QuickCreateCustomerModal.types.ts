import React from 'react';

export interface QuickCreateCustomerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: (customer: any) => void;
}

export interface QuickCreateCustomerModalViewProps {
  isOpen: boolean;
  onClose: () => void;
  name: string;
  setName: (val: string) => void;
  gstin: string;
  setGstin: (val: string) => void;
  phone: string;
  setPhone: (val: string) => void;
  email: string;
  setEmail: (val: string) => void;
  saving: boolean;
  onSubmit: (e: React.FormEvent) => void;
}
