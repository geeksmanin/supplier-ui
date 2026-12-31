import { useState, useMemo, useEffect } from 'react';
import { useToast } from '@geeksman/core-ui';
import { useSubscriptionPlans } from '../../../hooks/useSubscriptionPlans';
import type { SubscriptionBuyModalProps, SubscriptionBuyModalViewProps } from './SubscriptionBuyModal.types';

export function useSubscriptionBuyModal({
  isOpen,
  onClose,
  organisations,
  initialOrgId,
  onSuccess,
  onBuySubscription,
}: SubscriptionBuyModalProps): SubscriptionBuyModalViewProps {
  const { showToast } = useToast();
  const { plans, loadingPlans } = useSubscriptionPlans();
  const [loading, setLoading] = useState(false);
  const [selectedOrgId, setSelectedOrgId] = useState<string>(initialOrgId || '');
  const [selectedPlanId, setSelectedPlanId] = useState<string>('');
  const [durationMonths, setDurationMonths] = useState<number>(12);
  const [seats, setSeats] = useState<number>(1);

  useEffect(() => {
    if (initialOrgId) {
      setSelectedOrgId(initialOrgId);
    } else if (organisations.length > 0) {
      const primary = organisations.find((o) => o.is_primary) || organisations[0];
      setSelectedOrgId(primary?.id || '');
    }
  }, [initialOrgId, organisations, isOpen]);

  useEffect(() => {
    if (plans.length > 0 && !selectedPlanId) {
      setSelectedPlanId(plans[0].id);
    }
  }, [plans, selectedPlanId]);

  const selectedPlan = useMemo(
    () => plans.find((p) => p.id === selectedPlanId) || plans[0] || null,
    [plans, selectedPlanId],
  );

  const pricingQuote = useMemo(() => {
    if (!selectedPlan || selectedPlan.ratePerSeat === 0) {
      return { baseAmount: 0, discountAmount: 0, taxAmount: 0, totalAmount: 0, indicative: false };
    }
    const rate = selectedPlan.ratePerSeat;
    const baseAmount = rate * seats * (durationMonths / 12);
    const discountPercent = durationMonths >= 36 ? 15 : durationMonths >= 24 ? 10 : 0;
    const discountAmount = (baseAmount * discountPercent) / 100;
    const taxableAmount = baseAmount - discountAmount;
    const taxAmount = (taxableAmount * 18) / 100;
    return { baseAmount, discountAmount, taxAmount, totalAmount: taxableAmount + taxAmount, indicative: true };
  }, [selectedPlan, seats, durationMonths]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrgId) {
      showToast('Please select a business organization', 'warning');
      return;
    }
    if (!selectedPlan) {
      showToast('Please select a software plan', 'warning');
      return;
    }
    setLoading(true);
    try {
      await onBuySubscription({
        owner_id: selectedOrgId,
        owner_type: 'organisation',
        subscription_name: selectedPlan.name,
        product_id: selectedPlan.productId,
        product_variant_id: selectedPlan.variantId,
        duration_months: durationMonths,
        quantity: Number(seats),
        remarks: `Customer purchase of ${selectedPlan.name} for ${durationMonths} months`,
      });
      onSuccess();
      onClose();
    } catch {
      // Toast is already handled in useCustomerSubscriptionBuy hook
    } finally {
      setLoading(false);
    }
  };

  const orgOptions = organisations.map((org) => ({
    value: org.id,
    label: `${org.trade_name || org.name || 'Business'}${org.is_primary ? ' (Primary)' : ''}`,
  }));

  return {
    isOpen,
    onClose,
    loading,
    loadingPlans,
    plans,
    selectedOrgId,
    setSelectedOrgId,
    selectedPlanId,
    setSelectedPlanId,
    selectedPlan,
    durationMonths,
    setDurationMonths,
    seats,
    setSeats,
    pricingQuote,
    orgOptions,
    onSubmit: handleSubmit,
  };
}
