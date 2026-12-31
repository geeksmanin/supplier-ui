import React from 'react';
import type { BuyCustomerSubscriptionPayload } from '../../../hooks/useCustomerSubscriptionBuy';
import type { SoftwarePlan } from '../../../hooks/useSubscriptionPlans';

export interface OrgOption {
  id: string;
  name: string;
  trade_name?: string;
  is_primary?: boolean;
}

export interface SubscriptionBuyModalProps {
  isOpen: boolean;
  onClose: () => void;
  organisations: OrgOption[];
  initialOrgId?: string;
  onSuccess: () => void;
  onBuySubscription: (payload: BuyCustomerSubscriptionPayload) => Promise<unknown>;
}

export interface SubscriptionBuyPricingQuote {
  baseAmount: number;
  discountAmount: number;
  taxAmount: number;
  totalAmount: number;
  indicative: boolean;
}

export interface SubscriptionBuyModalViewProps {
  isOpen: boolean;
  onClose: () => void;
  loading: boolean;
  loadingPlans: boolean;
  plans: SoftwarePlan[];
  selectedOrgId: string;
  setSelectedOrgId: (val: string) => void;
  selectedPlanId: string;
  setSelectedPlanId: (val: string) => void;
  selectedPlan: SoftwarePlan | null;
  durationMonths: number;
  setDurationMonths: (val: number) => void;
  seats: number;
  setSeats: (val: number) => void;
  pricingQuote: SubscriptionBuyPricingQuote;
  orgOptions: { value: string; label: string }[];
  onSubmit: (e: React.FormEvent) => void;
}
