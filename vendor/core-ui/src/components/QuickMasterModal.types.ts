import React, { RefObject } from 'react';

export interface QuickMasterModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  endpoint: string;
  initialName?: string;
  masterTabUrl?: string;
  extraPayload?: Record<string, any>;
  onValidateCode?: (code: string) => Promise<boolean>;
  onSuccess: (newItem: { id: string; name: string; code: string }) => void;
}

export interface QuickMasterModalViewProps {
  title: string;
  masterTabUrl?: string;
  onClose: () => void;
  nameInputRef: RefObject<HTMLInputElement | null>;
  name: string;
  setName: (val: string) => void;
  description: string;
  setDescription: (val: string) => void;
  autoGenerateCode: boolean;
  onToggleAutoGenerate: (checked: boolean) => void;
  code: string;
  setCode: (val: string) => void;
  saving: boolean;
  validatingCode: boolean;
  codeExists: boolean;
  hasValidatedCode: boolean;
  handleSave: (e?: React.FormEvent) => void;
}
