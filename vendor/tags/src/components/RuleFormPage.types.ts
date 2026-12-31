import React from 'react';
import { RuleDefinition, CapabilityResponse } from '../types/rule';

export interface RuleFormProps {
  isEdit: boolean;
  formData: RuleDefinition;
  setFormData: React.Dispatch<React.SetStateAction<RuleDefinition>>;
  capabilities: CapabilityResponse;
  roles?: { id: string; name: string }[];
  teams?: { id: string; name: string }[];
  tagInput: string;
  setTagInput: (v: string) => void;
  onAddTag: () => void;
  onRemoveTag: (idx: number) => void;
  onAddConditionGroup: () => void;
  onRemoveConditionGroup: (gIdx: number) => void;
  onAddCondition: (gIdx: number) => void;
  onRemoveCondition: (gIdx: number, cIdx: number) => void;
  onConditionChange: (gIdx: number, cIdx: number, field: string, value: string) => void;
  onAddAction: () => void;
  onRemoveAction: (aIdx: number) => void;
  onActionChange: (aIdx: number, key: string, value: any) => void;
  onActionConfigChange: (aIdx: number, configKey: string, value: any) => void;
  onSave: () => void;
  onCancel: () => void;
  saving: boolean;
}
