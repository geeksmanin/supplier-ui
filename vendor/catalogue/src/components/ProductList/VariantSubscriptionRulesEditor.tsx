import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { ResourceRuleConfig } from './ProductFormPage';
import { VariantSubscriptionRulesEditorProps } from './VariantSubscriptionRulesEditor.types';
import { VariantSubscriptionRulesEditorDesktop } from './VariantSubscriptionRulesEditor.desktop';
import { VariantSubscriptionRulesEditorMobile } from './VariantSubscriptionRulesEditor.mobile';

const DEFAULT_NAMES: Record<string, string> = { USER: 'Users', COMPANY: 'Companies', BRANCH: 'Branches' };

export const VariantSubscriptionRulesEditor: React.FC<VariantSubscriptionRulesEditorProps> = ({
  variantName,
  rule,
  onChange,
  isMobile: isMobileProp,
}) => {
  const isDesktopQuery = useMediaQuery('(min-width: 768px)');
  const isMobile = isMobileProp ?? !isDesktopQuery;
  const resourceRules = rule.resourceRules || (rule as any).resource_rules || [];

  const handleUpdateResourceRule = (idx: number, patch: Partial<ResourceRuleConfig>) => {
    const updated = [...resourceRules];
    updated[idx] = { ...updated[idx], ...patch };
    onChange({ ...rule, resourceRules: updated });
  };

  const handleAddResourceRule = () => {
    const usedTypes = new Set(resourceRules.map((r) => r.resource_type));
    const nextType = (['USER', 'COMPANY', 'BRANCH'] as const).find((t) => !usedTypes.has(t)) || 'USER';
    const newRule: ResourceRuleConfig = {
      resource_type: nextType, display_name: DEFAULT_NAMES[nextType] || nextType,
      included_quantity: 1, max_allowed: 25, can_extend: true, addon_purchase_rate: 3000, addon_renewal_rate: 1000,
    };
    onChange({ ...rule, resourceRules: [...resourceRules, newRule] });
  };

  const handleApplyMargPreset = () => {
    onChange({
      billing_interval: 'ANNUAL',
      base_renewal_price: rule.base_renewal_price || 5000,
      resourceRules: [
        { resource_type: 'USER', display_name: 'Users', included_quantity: 2, max_allowed: 25, can_extend: true, addon_purchase_rate: 3000, addon_renewal_rate: 1000 },
        { resource_type: 'COMPANY', display_name: 'Companies', included_quantity: 2, max_allowed: 25, can_extend: true, addon_purchase_rate: 3000, addon_renewal_rate: 1000 },
      ],
    });
  };

  const viewProps = {
    variantName, rule, resourceRules,
    onUpdateBaseRenewal: (val: number) => onChange({ ...rule, base_renewal_price: val }),
    onUpdateInterval: (val: 'ANNUAL' | 'MONTHLY') => onChange({ ...rule, billing_interval: val }),
    onUpdateResourceRule: handleUpdateResourceRule,
    onAddResourceRule: handleAddResourceRule,
    onRemoveResourceRule: (idx: number) => onChange({ ...rule, resourceRules: resourceRules.filter((_, i) => i !== idx) }),
    onApplyMargPreset: handleApplyMargPreset,
  };

  return isMobile ? <VariantSubscriptionRulesEditorMobile {...viewProps} /> : <VariantSubscriptionRulesEditorDesktop {...viewProps} />;
};
