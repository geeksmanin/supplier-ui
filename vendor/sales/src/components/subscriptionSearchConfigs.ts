import { SelectOption } from '@geeksman/core-ui';
import { formatSubscriptionPlanOption } from '../utils/subscriptionPlan';

export const SUBSCRIPTION_STATUS_OPTIONS: SelectOption[] = [
  { label: 'Active', value: 'ACTIVE' },
  { label: 'Pending Activation', value: 'PENDING' },
  { label: 'Expired', value: 'EXPIRED' },
  { label: 'Suspended', value: 'SUSPENDED' },
];

export const SUBSCRIPTION_BRAND_OPTIONS: SelectOption[] = [
  { label: 'MargERP', value: 'MargERP' },
  { label: 'Busy', value: 'Busy' },
  { label: 'Tally', value: 'Tally' },
  { label: 'Custom / In-house', value: 'Custom' },
];

export const createCustomerSearchConfig = (setOrganisations?: (fn: (prev: any[]) => any[]) => void) => ({
  url: '/contacts/organisations',
  searchParam: 'search',
  debounceMs: 300,
  minSearchLength: 0,
  transform: (res: any) => {
    const list = res?.data || res || [];
    const orgList = Array.isArray(list) ? list : [];
    if (setOrganisations) {
      setOrganisations(prev => {
        const next = [...prev];
        orgList.forEach((o: any) => {
          if (!next.some(x => String(x.id) === String(o.id))) next.push(o);
        });
        return next;
      });
    }
    return orgList.map((o: any) => ({
      value: String(o.id),
      label: o.name || o.display_name || `Organisation #${o.id}`,
      meta: o,
    }));
  },
});

export const createSalesPersonSearchConfig = () => ({
  url: '/contacts/contacts',
  searchParam: 'search',
  params: { role: 'EMPLOYEE' },
  debounceMs: 300,
  minSearchLength: 0,
  transform: (res: any) => {
    const list = res?.data || res || [];
    const sList = Array.isArray(list) ? list : [];
    return sList.map((c: any) => ({
      value: String(c.id),
      label: c.display_name || `${c.first_name || ''} ${c.last_name || ''}`.trim() || c.name || `Staff #${c.id}`,
      meta: c,
    }));
  },
});

export const createCompetitorSearchConfig = () => ({
  url: '/contacts/organisations',
  searchParam: 'search',
  debounceMs: 300,
  minSearchLength: 0,
  transform: (res: any) => {
    const list = res?.data || res || [];
    const orgList = Array.isArray(list) ? list : [];
    return orgList.map((o: any) => ({
      value: String(o.id),
      label: o.name || o.display_name || `Org #${o.id}`,
      meta: o,
    }));
  },
});

export const createSubscriptionProductConfig = (setVariants: (fn: (prev: any[]) => any[]) => void) => ({
  url: '/catalogue/products',
  searchParam: 'search',
  params: { product_type: 'subscription' },
  debounceMs: 300,
  transform: (res: any) => {
    const list = res?.data || res || [];
    const variantList: SelectOption[] = [];
    list.forEach((p: any) => {
      const variantsToUse = p.variants || p.Variants || [];
      if (variantsToUse.length > 0) {
        variantsToUse.forEach((v: any) => {
          const { displayName, displayLabel, editionName } = formatSubscriptionPlanOption(p, v);
          variantList.push({
            value: String(v.id),
            label: displayLabel,
            meta: {
              ...v,
              id: String(v.id),
              name: displayName,
              label: displayLabel,
              edition: editionName,
              productId: String(p.id),
              product_id: p.id,
              product_name: p.name,
              product_type: 'subscription',
              price: v.retail_price || v.selling_price || p.retail_price || 0,
              subscription_rule: v.subscription_rule || v.SubscriptionRule || p.subscription_rule || p.SubscriptionRule,
            },
          });
        });
      } else {
        const { displayName, displayLabel, editionName } = formatSubscriptionPlanOption(p);
        variantList.push({
          value: String(p.id),
          label: displayLabel,
          meta: {
            id: String(p.id),
            productId: String(p.id),
            product_id: p.id,
            name: displayName,
            label: displayLabel,
            edition: editionName,
            product_name: p.name,
            product_type: 'subscription',
            price: p.retail_price || p.selling_price || 0,
            subscription_rule: p.subscription_rule || p.SubscriptionRule,
          },
        });
      }
    });

    setVariants(prev => {
      const next = [...prev];
      variantList.forEach((item: any) => {
        if (!next.some(x => String(x.id) === String(item.value))) {
          next.push({ id: item.value, ...item.meta, label: item.label });
        }
      });
      return next;
    });

    return variantList;
  },
});

export const createAddonProductConfig = (setVariants: (fn: (prev: any[]) => any[]) => void) => ({
  url: '/catalogue/products',
  searchParam: 'search',
  params: { product_type: 'addon' },
  debounceMs: 300,
  transform: (res: any) => {
    const list = res?.data || res || [];
    const variantList: SelectOption[] = [];
    list.forEach((p: any) => {
      const variantsToUse = p.variants || p.Variants || [];
      if (variantsToUse.length > 0) {
        variantsToUse.forEach((v: any) => {
          const { displayName, displayLabel, editionName } = formatSubscriptionPlanOption(p, v);
          variantList.push({
            value: String(v.id),
            label: displayLabel,
            meta: {
              ...v,
              id: String(v.id),
              name: displayName,
              label: displayLabel,
              edition: editionName,
              productId: String(p.id),
              product_id: p.id,
              product_name: p.name,
              product_type: 'addon',
              price: v.retail_price || v.selling_price || p.retail_price || 0,
            },
          });
        });
      } else {
        const { displayName, displayLabel, editionName } = formatSubscriptionPlanOption(p);
        variantList.push({
          value: String(p.id),
          label: displayLabel,
          meta: {
            id: String(p.id),
            productId: String(p.id),
            product_id: p.id,
            name: displayName,
            label: displayLabel,
            edition: editionName,
            product_name: p.name,
            product_type: 'addon',
            price: p.retail_price || p.selling_price || 0,
          },
        });
      }
    });

    setVariants(prev => {
      const next = [...prev];
      variantList.forEach((item: any) => {
        if (!next.some(x => String(x.id) === String(item.value))) {
          next.push({ id: item.value, ...item.meta, label: item.label });
        }
      });
      return next;
    });

    return variantList;
  },
});
