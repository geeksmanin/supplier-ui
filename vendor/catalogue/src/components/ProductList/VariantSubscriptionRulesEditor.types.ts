import { ResourceRuleConfig, SubscriptionRuleConfig } from './ProductFormPage';

export interface VariantSubscriptionRulesEditorProps {
  variantName: string;
  rule: SubscriptionRuleConfig;
  onChange: (rule: SubscriptionRuleConfig) => void;
  isMobile?: boolean;
}

export interface VariantSubscriptionRulesEditorViewProps {
  variantName: string;
  rule: SubscriptionRuleConfig;
  resourceRules: ResourceRuleConfig[];
  onUpdateBaseRenewal: (val: number) => void;
  onUpdateInterval: (val: 'ANNUAL' | 'MONTHLY') => void;
  onUpdateResourceRule: (idx: number, patch: Partial<ResourceRuleConfig>) => void;
  onAddResourceRule: () => void;
  onRemoveResourceRule: (idx: number) => void;
  onApplyMargPreset: () => void;
}
