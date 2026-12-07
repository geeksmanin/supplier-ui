import React from 'react';
import { PurchaseAgentSettings } from '../../../hooks/usePurchaseAgentSettings';

export interface PurchaseAgentSettingsDrawerViewProps {
  isOpen: boolean;
  onClose: () => void;
  activeBranch: string;
  onBranchChange: (branch: string) => void;
  branchOptions: Array<{ value: string; label: string }>;
  formData: PurchaseAgentSettings;
  setFormData: React.Dispatch<React.SetStateAction<PurchaseAgentSettings>>;
  saving: boolean;
  onSave: () => void;
}
