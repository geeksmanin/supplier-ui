import { SelectOption } from '@geeksman/core-ui';
import type { EditionVariant, ResourceRuleItem, SelectedResourceConfig } from './PlanEditionSelector';

export const buildSubscriptionVariantOptions = (subscriptionVariants: EditionVariant[]): SelectOption[] => {
  return subscriptionVariants.map(v => {
    if (v.label && !v.label.includes('[SKU:')) {
      return {
        label: v.label,
        value: String(v.id),
        meta: v as any,
      };
    }

    const parts: string[] = [];
    const prodName = (v.product_name || v.name || '').trim();
    if (prodName) parts.push(prodName);

    const varName = (v.variant_name || '').trim();
    if (varName && varName.toLowerCase() !== prodName.toLowerCase()) {
      parts.push(varName);
    }

    const brand = (v.brand_name || '').trim();
    if (brand && brand.toLowerCase() !== prodName.toLowerCase() && (!varName || brand.toLowerCase() !== varName.toLowerCase())) {
      parts.push(brand);
    }

    const priceVal = v.sale_price ?? v.price ?? 0;
    if (priceVal > 0) {
      parts.push(`₹${Number(priceVal).toLocaleString('en-IN')}/yr`);
    }

    const finalLabel = parts.length > 0 ? parts.join(' | ') : (v.name || 'Subscription Variant');
    return {
      label: finalLabel,
      value: String(v.id),
      meta: v as any,
    };
  });
};

export const calculatePlanPricing = (activeVariant: EditionVariant | undefined, resources: SelectedResourceConfig[]) => {
  if (!activeVariant) return null;

  const basePrice = Number(activeVariant.sale_price ?? activeVariant.price ?? 0);
  let addonSubtotal = 0;

  const breakdown = resources.map(r => {
    const extra = Math.max(0, (r.active_quantity || r.included_quantity) - (r.included_quantity || 0));
    const rate = Number(r.addon_purchase_rate || 0);
    const lineTotal = extra * rate;
    addonSubtotal += lineTotal;

    return {
      resource_type: r.resource_type,
      display_name: r.display_name,
      included_quantity: r.included_quantity,
      desired_quantity: r.active_quantity || r.included_quantity,
      newly_purchased_addons: extra,
      addon_purchase_rate: rate,
      addon_renewal_rate: Number(r.addon_renewal_rate || 0),
      line_total: lineTotal,
    };
  });

  const taxableAmount = basePrice + addonSubtotal;
  const taxRate = 18.0;
  const taxAmount = (taxableAmount * taxRate) / 100;
  const totalAmount = taxableAmount + taxAmount;

  return {
    is_renewal: false,
    base_amount: basePrice,
    addons_amount: addonSubtotal,
    taxable_amount: taxableAmount,
    tax_rate: taxRate,
    tax_amount: taxAmount,
    total_amount: totalAmount,
    breakdown,
  };
};

export const findResourceRule = (rules: ResourceRuleItem[] | undefined, resourceTypeOrCode: string) => {
  if (!rules || !Array.isArray(rules) || !resourceTypeOrCode) return undefined;
  const target = resourceTypeOrCode.trim().toUpperCase();
  return rules.find(r => {
    const code = (r.resource_code || r.resource_type || '').trim().toUpperCase();
    return code === target;
  });
};

export const getRuleMaxLimit = (rule: ResourceRuleItem | undefined): number => {
  if (!rule) return 999;
  const val = rule.max_allowed ?? rule.max_quantity ?? (rule as any).maxQuantity ?? (rule as any).max_limit ?? (rule as any).max;
  const num = Number(val);
  return (!isNaN(num) && num > 0) ? num : 999;
};
