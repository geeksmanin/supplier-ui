import { useState, useEffect, useCallback } from 'react';
import { apiClient, useToast } from '@geeksman/core-ui';
import { fetchVariantById, lookupHSNReference } from '@geeksman/catalogue';
import { renewSubscriptionApi } from './useSubscriptionManagement';
import type { RenewSubscriptionModalProps } from '../components/RenewSubscriptionModal.types';

export interface DesiredResourceItem {
  resource_code: string;
  display_name: string;
  included_qty: number;
  purchased_headroom: number;
  active_qty: number;
  desired_qty: number;
  extra_rate: number;
  renewal_rate: number;
}

export const useRenewSubscriptionModal = ({
  isOpen,
  onClose,
  subscription,
  onSuccess,
}: RenewSubscriptionModalProps) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [calculating, setCalculating] = useState(false);
  const [durationMonths, setDurationMonths] = useState(12);
  const [remarks] = useState('Annual Subscription Renewal');
  const [pricingResult, setPricingResult] = useState<any>(null);
  const [showPricingOverride, setShowPricingOverride] = useState(false);
  const [customBaseRenewalPrice, setCustomBaseRenewalPrice] = useState<number>(0);
  const [desiredResources, setDesiredResources] = useState<DesiredResourceItem[]>([]);
  const [catalogueVariant, setCatalogueVariant] = useState<any>(null);
  const [hsnRecord, setHsnRecord] = useState<any>(null);

  useEffect(() => {
    if (isOpen && subscription) {
      setCustomBaseRenewalPrice(Number(subscription.renewal_price || subscription.unit_price || 0));
    }
  }, [isOpen, subscription]);

  useEffect(() => {
    if (!isOpen || !subscription) return;
    const variantId = subscription.product_variant_id || subscription.productVariantId;
    if (!variantId) return;

    fetchVariantById(String(variantId))
      .then(res => {
        const v = res.data?.data;
        if (v) {
          setCatalogueVariant(v);
          if (v.hsn) {
            lookupHSNReference(String(v.hsn))
              .then(rec => {
                if (rec) setHsnRecord(rec);
              })
              .catch(() => {});
          }
        }
      })
      .catch(() => {});
  }, [isOpen, subscription]);

  useEffect(() => {
    if (!isOpen || !subscription) return;

    const subResources = subscription.resources || subscription.Resources || [];
    if (subResources.length > 0) {
      setDesiredResources(subResources.map((r: any) => ({
        resource_code: r.resource_type || r.resource_code || 'USER',
        display_name: r.display_name || r.resource_type || 'User Seats',
        included_qty: Number(r.included_quantity) || 0,
        purchased_headroom: Number(r.purchased_headroom) || 0,
        active_qty: Number(r.active_quantity) || 1,
        desired_qty: Number(r.active_quantity) || 1,
        extra_rate: Number(r.addon_purchase_rate) || 0,
        renewal_rate: Number(r.addon_renewal_rate) || 0,
      })));
    } else {
      const qty = Number(subscription.quantity) || 1;
      setDesiredResources([{
        resource_code: 'USER',
        display_name: 'User Seats',
        included_qty: 1,
        purchased_headroom: Math.max(0, qty - 1),
        active_qty: qty,
        desired_qty: qty,
        extra_rate: 3000,
        renewal_rate: 1000,
      }]);
    }
  }, [isOpen, subscription]);

  const calculatePricing = useCallback(async () => {
    if (!subscription || desiredResources.length === 0) return;

    setCalculating(true);
    const catalogBasePrice = Number(catalogueVariant?.price || catalogueVariant?.sale_price || 0);
    const catalogRenewalPrice = Number(catalogueVariant?.subscription_rule?.base_renewal_price || catalogBasePrice);
    const currentResourceRates = (catalogueVariant?.subscription_rule?.resource_rules || []).map((cr: any) => ({
      resource_type: (cr.resource_type || cr.resource_code || 'USER').trim().toUpperCase(),
      addon_purchase_rate: Number(cr.addon_purchase_rate ?? cr.extra_purchase_rate ?? 0),
      addon_renewal_rate: Number(cr.addon_renewal_rate ?? cr.renewal_rate ?? 0),
    }));

    try {
      const payload = {
        duration_months: durationMonths,
        current_base_price: catalogBasePrice,
        current_renewal_price: catalogRenewalPrice,
        current_resource_rates: currentResourceRates,
        renewal_price: customBaseRenewalPrice,
        resources: desiredResources.map(r => ({
          resource_code: r.resource_code,
          resource_type: r.resource_code,
          desired_qty: r.desired_qty,
          addon_renewal_rate: r.renewal_rate,
          addon_purchase_rate: r.extra_rate,
        })),
      };

      const res = await apiClient.post(`/sales/subscriptions/${subscription.id}/renewal-pricing`, payload);
      if (res.data?.data) {
        setPricingResult(res.data.data);
        return;
      }
    } catch (err) {
      console.warn('Backend renewal-pricing quote endpoint error, using local comparative calculation:', err);
    } finally {
      setCalculating(false);
    }

    const storedBase = customBaseRenewalPrice > 0
      ? customBaseRenewalPrice
      : Number(subscription.renewal_price || subscription.unit_price || 5000);
    const currentBase = catalogRenewalPrice > 0 ? catalogRenewalPrice : storedBase;
    let storedAddonSubtotal = 0;
    let currentAddonSubtotal = 0;

    const resList = desiredResources.map(r => {
      const extraNeeded = Math.max(0, r.desired_qty - r.included_qty);
      const prevHeadroom = r.purchased_headroom;
      const renewed = extraNeeded <= prevHeadroom ? extraNeeded : prevHeadroom;
      const newlyPurchased = extraNeeded <= prevHeadroom ? 0 : extraNeeded - prevHeadroom;

      const storedRenRate = Number(r.renewal_rate || 0);
      const storedPurRate = Number(r.extra_rate || 0);

      const matchedRule = (catalogueVariant?.subscription_rule?.resource_rules || []).find(
        (cr: any) => (cr.resource_type || cr.resource_code || '').trim().toUpperCase() === r.resource_code.trim().toUpperCase()
      );
      const currentRenRate = matchedRule ? Number(matchedRule.addon_renewal_rate ?? matchedRule.renewal_rate ?? storedRenRate) : storedRenRate;
      const currentPurRate = matchedRule ? Number(matchedRule.addon_purchase_rate ?? matchedRule.extra_purchase_rate ?? storedPurRate) : storedPurRate;

      const lineTotal = (renewed * storedRenRate) + (newlyPurchased * storedPurRate);
      const currentLineTotal = (renewed * currentRenRate) + (newlyPurchased * currentPurRate);

      storedAddonSubtotal += lineTotal;
      currentAddonSubtotal += currentLineTotal;

      return {
        resource_type: r.resource_code,
        display_name: r.display_name,
        included_quantity: r.included_qty,
        active_quantity: r.active_qty,
        desired_quantity: r.desired_qty,
        purchased_headroom: prevHeadroom,
        renewed_addons: renewed,
        newly_purchased_addons: newlyPurchased,
        current_purchase_rate: currentPurRate,
        current_renewal_rate: currentRenRate,
        stored_purchase_rate: storedPurRate,
        stored_renewal_rate: storedRenRate,
        applied_rate: storedRenRate,
        line_total: lineTotal,
        current_line_total: currentLineTotal,
      };
    });

    const storedSubtotal = storedBase + storedAddonSubtotal;
    const currentSubtotal = currentBase + currentAddonSubtotal;
    const taxRate = Number(hsnRecord?.igst || 18.0);
    const taxAmount = (storedSubtotal * taxRate) / 100;
    const totalAmount = storedSubtotal + taxAmount;
    const currentTotalAmount = currentSubtotal + ((currentSubtotal * taxRate) / 100);
    const savings = Math.max(0, currentTotalAmount - totalAmount);

    setPricingResult({
      subscription_id: subscription.id,
      duration_months: durationMonths,
      current_base_price: currentBase,
      stored_base_price: storedBase,
      applied_base_price: storedBase,
      resources: resList,
      current_subtotal: currentSubtotal,
      stored_subtotal: storedSubtotal,
      applied_subtotal: storedSubtotal,
      tax_rate: taxRate,
      tax_amount: taxAmount,
      total_amount: totalAmount,
      current_total_amount: currentTotalAmount,
      savings,
    });
  }, [subscription, desiredResources, durationMonths, catalogueVariant, customBaseRenewalPrice, hsnRecord]);

  useEffect(() => {
    if (isOpen && desiredResources.length > 0) {
      calculatePricing();
    }
  }, [isOpen, desiredResources, calculatePricing]);

  const handleStep = (code: string, delta: number) => {
    setDesiredResources(prev => prev.map(r => {
      if (r.resource_code !== code) return r;
      const minQty = r.included_qty > 0 ? r.included_qty : 1;
      const maxCap = r.included_qty + r.purchased_headroom + 20;
      const nextQty = Math.max(minQty, Math.min(maxCap, r.desired_qty + delta));
      return { ...r, desired_qty: nextQty };
    }));
  };

  const handleUpdateResourceRate = (code: string, field: 'renewal_rate' | 'extra_rate', val: number) => {
    setDesiredResources(prev => prev.map(r => {
      if (r.resource_code !== code) return r;
      return { ...r, [field]: val };
    }));
  };

  const handleRenew = async () => {
    if (!subscription?.id) return;

    setLoading(true);
    try {
      const payload = {
        duration_months: durationMonths,
        renewal_price: customBaseRenewalPrice,
        resources: desiredResources.map(r => ({
          resource_code: r.resource_code,
          desired_qty: r.desired_qty,
          addon_renewal_rate: r.renewal_rate,
          addon_purchase_rate: r.extra_rate,
        })) as any,
        remarks: remarks || 'Subscription renewed',
      };

      const data = await renewSubscriptionApi(subscription.id, payload);
      showToast('Subscription renewed successfully!', 'success');
      if (onSuccess) {
        onSuccess(data);
      }
      onClose();
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to renew subscription', 'error');
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    calculating,
    durationMonths,
    setDurationMonths,
    pricingResult,
    showPricingOverride,
    setShowPricingOverride,
    customBaseRenewalPrice,
    setCustomBaseRenewalPrice,
    desiredResources,
    handleStep,
    handleUpdateResourceRate,
    handleRenew,
  };
};
