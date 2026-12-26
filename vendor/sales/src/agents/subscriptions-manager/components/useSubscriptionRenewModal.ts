import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { SubscriptionItem, useSubscriptionManagement } from '../../../hooks/useSubscriptionManagement';
import { useCustomerSubscriptionRenew } from '../../../hooks/useCustomerSubscriptionRenew';
import { computeGSTBreakdown } from '../../../utils/gst';
import {
  SubscriptionRenewModalProps,
  SubscriptionRenewModalViewProps,
  RenewalResourceOption,
  RenewalSummary,
} from './SubscriptionRenewModal.types';

const normalizeResourceCode = (code?: string): string => (code || '').trim().toUpperCase();

export function useSubscriptionRenewModal({
  isOpen,
  onClose,
  subscription,
  onSuccess,
  onRenewSubscription,
  inlineCard,
}: SubscriptionRenewModalProps): SubscriptionRenewModalViewProps {
  const { fetchRenewalPricingQuote } = useCustomerSubscriptionRenew();
  const { renewSubscription } = useSubscriptionManagement();
  const [loading, setLoading] = useState(false);
  const [calculating, setCalculating] = useState(false);
  const [durationMonths, setDurationMonths] = useState<number>(12);
  const [remarks, setRemarks] = useState('Annual Subscription Renewal');
  const [desiredMap, setDesiredMap] = useState<Record<string, number>>({});
  const [quoteData, setQuoteData] = useState<any>(null);

  // Initialize desiredMap from subscription resources when subscription changes
  useEffect(() => {
    if (!isOpen || !subscription) return;
    const initialMap: Record<string, number> = {};
    const subResources = subscription.resources || [];
    subResources.forEach((r: any) => {
      const code = normalizeResourceCode(r.resource_type || r.resource_code);
      if (code) {
        initialMap[code] = Number(r.active_quantity ?? r.included_quantity ?? 0);
      }
    });
    setDesiredMap(initialMap);
  }, [isOpen, subscription]);

  // Fetch authoritative renewal pricing quote from backend whenever duration or desiredMap changes
  useEffect(() => {
    if (!isOpen || !subscription?.id) return;
    let cancelled = false;

    const fetchQuote = async () => {
      setCalculating(true);
      try {
        const quote = await fetchRenewalPricingQuote(
          subscription.id,
          {
            duration_months: durationMonths,
            desired_resources: desiredMap,
          },
          Boolean(onRenewSubscription)
        );
        if (!cancelled && quote) {
          setQuoteData(quote);
        }
      } catch {
        // Keep local fallback calculation if endpoint fails
      } finally {
        if (!cancelled) {
          setCalculating(false);
        }
      }
    };

    fetchQuote();
    return () => {
      cancelled = true;
    };
  }, [isOpen, subscription?.id, durationMonths, desiredMap, onRenewSubscription, fetchRenewalPricingQuote]);

  const billingInterval = useMemo(() => {
    return String(quoteData?.billing_interval || 'ANNUAL').toUpperCase();
  }, [quoteData]);

  const extendableResources: RenewalResourceOption[] = useMemo(() => {
    const rawList: any[] =
      quoteData?.resources && quoteData.resources.length > 0
        ? quoteData.resources
        : subscription?.resources || [];
    return rawList
      .filter((r: any) => r.can_extend !== false)
      .map((r: any) => {
        const rt = normalizeResourceCode(r.resource_type || r.resource_code);
        const included = Number(r.included_quantity ?? 0);
        const active = Number(r.active_quantity ?? included);
        const desired = desiredMap[rt] !== undefined ? desiredMap[rt] : Number(r.desired_quantity ?? active);
        const maxAllowed = r.max_allowed !== undefined ? Number(r.max_allowed) : -1;
        const renRate = Number(r.stored_renewal_rate ?? r.addon_renewal_rate ?? 0);
        const purRate = Number(r.stored_purchase_rate ?? r.addon_purchase_rate ?? 0);
        const headroom = Number(r.purchased_headroom ?? Math.max(0, active - included));

        const extraNeeded = Math.max(0, desired - included);
        const renewed = Math.min(extraNeeded, headroom);
        const newlyPurchased = Math.max(0, extraNeeded - headroom);
        const factor = billingInterval === 'MONTHLY' ? durationMonths : durationMonths / 12;
        const fallbackLine = Math.round(((renewed * renRate) + (newlyPurchased * purRate)) * factor * 100) / 100;

        return {
          resource_type: rt,
          display_name: r.display_name || rt,
          included_quantity: included,
          active_quantity: active,
          desired_quantity: desired,
          max_allowed: maxAllowed,
          can_extend: r.can_extend !== false,
          purchased_headroom: headroom,
          renewed_addons: r.renewed_addons !== undefined ? Number(r.renewed_addons) : renewed,
          newly_purchased_addons: r.newly_purchased_addons !== undefined ? Number(r.newly_purchased_addons) : newlyPurchased,
          addon_renewal_rate: renRate,
          addon_purchase_rate: purRate,
          line_total: r.line_total !== undefined && quoteData ? Number(r.line_total) : fallbackLine,
        };
      });
  }, [quoteData, subscription?.resources, desiredMap, billingInterval, durationMonths]);

  const onToggleResource = useCallback(
    (resourceType: string) => {
      const target = extendableResources.find((r) => r.resource_type === resourceType);
      if (!target) return;

      setDesiredMap((prev) => {
        const current = prev[resourceType] ?? target.desired_quantity;
        if (current > target.included_quantity) {
          return { ...prev, [resourceType]: target.included_quantity };
        }
        const restoreQty =
          target.active_quantity > target.included_quantity
            ? target.active_quantity
            : target.included_quantity + 1;
        const capped =
          target.max_allowed > 0 ? Math.min(target.max_allowed, restoreQty) : restoreQty;
        return { ...prev, [resourceType]: capped };
      });
    },
    [extendableResources]
  );

  const onStepResource = useCallback(
    (resourceType: string, delta: number) => {
      const target = extendableResources.find((r) => r.resource_type === resourceType);
      if (!target) return;

      setDesiredMap((prev) => {
        const current = prev[resourceType] ?? target.desired_quantity;
        const minQty = target.included_quantity;
        const maxQty = target.max_allowed > 0 ? target.max_allowed : Number.MAX_SAFE_INTEGER;
        const nextQty = Math.max(minQty, Math.min(maxQty, current + delta));
        return { ...prev, [resourceType]: nextQty };
      });
    },
    [extendableResources]
  );

  const reductionWarning = useMemo(() => {
    const reduced = extendableResources.filter((r) => r.desired_quantity < r.active_quantity);
    if (reduced.length === 0) return null;

    const currentParts = extendableResources
      .filter((r) => r.active_quantity > r.included_quantity)
      .map((r) => `${r.active_quantity - r.included_quantity} ${r.display_name.toLowerCase()}`);

    const summaryText =
      currentParts.length > 0
        ? `Your current subscription includes ${currentParts.join(' and ')}. `
        : '';

    return `${summaryText}You have selected fewer resources for renewal. Unselected entitlements will expire with their existing validity.`;
  }, [extendableResources]);

  const summary: RenewalSummary = useMemo(() => {
    const baseDate = subscription?.end_date ? new Date(subscription.end_date) : new Date();
    const now = new Date();
    const effectiveStart = baseDate < now ? now : baseDate;
    effectiveStart.setMonth(effectiveStart.getMonth() + durationMonths);
    const newEndDate = effectiveStart.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    if (quoteData) {
      const basePrice = Number(quoteData.applied_base_price ?? quoteData.stored_base_price ?? 0);
      const subtotal = Number(quoteData.applied_subtotal ?? quoteData.stored_subtotal ?? basePrice);
      const addonsTotal = Math.max(0, Math.round((subtotal - basePrice) * 100) / 100);
      const gst = computeGSTBreakdown(
        subtotal,
        quoteData.cgst_rate ?? subscription?.cgst_rate,
        quoteData.sgst_rate ?? subscription?.sgst_rate,
        quoteData.igst_rate ?? subscription?.igst_rate
      );
      return {
        basePrice,
        addonsTotal,
        subtotal,
        taxRate: Number(quoteData.tax_rate ?? gst.totalTaxRate),
        cgstRate: Number(quoteData.cgst_rate ?? gst.cgstRate),
        sgstRate: Number(quoteData.sgst_rate ?? gst.sgstRate),
        igstRate: Number(quoteData.igst_rate ?? gst.igstRate),
        cgstAmount: Number(quoteData.cgst_amount ?? gst.cgstAmount),
        sgstAmount: Number(quoteData.sgst_amount ?? gst.sgstAmount),
        igstAmount: Number(quoteData.igst_amount ?? gst.igstAmount),
        taxAmount: Number(quoteData.tax_amount ?? gst.totalTaxAmount),
        totalAmount: Number(quoteData.total_amount ?? gst.totalAmount),
        newEndDate,
      };
    }

    const factor = billingInterval === 'MONTHLY' ? durationMonths : durationMonths / 12;
    const rawBase = Number(subscription?.renewal_price || subscription?.unit_price || 0);
    const basePrice = Math.round(rawBase * factor * 100) / 100;
    const addonsTotal = extendableResources.reduce((acc, r) => acc + r.line_total, 0);
    const subtotal = Math.round((basePrice + addonsTotal) * 100) / 100;
    const gst = computeGSTBreakdown(
      subtotal,
      subscription?.cgst_rate,
      subscription?.sgst_rate,
      subscription?.igst_rate
    );

    return {
      basePrice,
      addonsTotal,
      subtotal,
      taxRate: gst.totalTaxRate,
      cgstRate: gst.cgstRate,
      sgstRate: gst.sgstRate,
      igstRate: gst.igstRate,
      cgstAmount: gst.cgstAmount,
      sgstAmount: gst.sgstAmount,
      igstAmount: gst.igstAmount,
      taxAmount: gst.totalTaxAmount,
      totalAmount: gst.totalAmount,
      newEndDate,
    };
  }, [subscription, durationMonths, quoteData, extendableResources, billingInterval]);

  const onSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!subscription) return;
      setLoading(true);
      try {
        const resourcesPayload = extendableResources.map((r) => ({
          resource_type: r.resource_type,
          resource_code: r.resource_type,
          desired_qty: r.desired_quantity,
        }));
        const payload = {
          duration_months: Number(durationMonths),
          desired_resources: desiredMap,
          resources: resourcesPayload,
          remarks: remarks || `Renewed for ${durationMonths} months`,
        };

        if (onRenewSubscription) {
          await onRenewSubscription(subscription.id, payload);
        } else {
          await renewSubscription(subscription.id, {
            ...payload,
            resources: resourcesPayload as any,
          });
        }
        const updated: SubscriptionItem = { ...subscription, status: 'ACTIVE' };
        onSuccess(updated);
        onClose();
      } catch {
        // Toast is already handled in useCustomerSubscriptionRenew hook
      } finally {
        setLoading(false);
      }
    },
    [subscription, extendableResources, durationMonths, desiredMap, remarks, onRenewSubscription, renewSubscription, onSuccess, onClose]
  );

  return {
    isOpen,
    inlineCard,
    onClose,
    subscription,
    loading,
    calculating,
    durationMonths,
    setDurationMonths,
    remarks,
    setRemarks,
    billingInterval,
    extendableResources,
    onToggleResource,
    onStepResource,
    reductionWarning,
    summary,
    onSubmit,
  };
}
