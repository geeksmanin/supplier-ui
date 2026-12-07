import React from 'react';
import { PurchaseAgentSettings } from '../../hooks/usePurchaseAgentSettings';

export interface PurchaseSettingsPageViewProps {
  activeBranch: string;
  onBranchChange: (branch: string) => void;
  branchOptions: Array<{ value: string; label: string }>;
  formData: PurchaseAgentSettings;
  setFormData: React.Dispatch<React.SetStateAction<PurchaseAgentSettings>>;
  saving: boolean;
  loading: boolean;
  onSave: () => void;
}
