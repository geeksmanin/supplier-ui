import React from 'react';
import { SubscriptionItem } from '../../../hooks/useSubscriptionManagement';
import { RenewCustomerSubscriptionPayload } from '../../../hooks/useCustomerSubscriptionRenew';

export interface RenewalResourceOption {
  resource_type: string;
  display_name: string;
  included_quantity: number;
  active_quantity: number;
  desired_quantity: number;
  max_allowed: number;
  can_extend: boolean;
  purchased_headroom: number;
  renewed_addons: number;
  newly_purchased_addons: number;
  addon_renewal_rate: number;
  addon_purchase_rate: number;
  line_total: number;
}

export interface RenewalSummary {
  basePrice: number;
  addonsTotal: number;
  subtotal: number;
  taxRate: number;
  cgstRate: number;
  sgstRate: number;
  igstRate: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  taxAmount: number;
  totalAmount: number;
  newEndDate: string;
}

export interface SubscriptionRenewModalProps {
  isOpen: boolean;
  onClose: () => void;
  subscription: SubscriptionItem | null;
  onSuccess: (updatedSub: SubscriptionItem) => void;
  onRenewSubscription?: (id: string, payload: RenewCustomerSubscriptionPayload) => Promise<any>;
  inlineCard?: boolean;
}

export interface SubscriptionRenewModalViewProps {
  isOpen: boolean;
  inlineCard?: boolean;
  onClose: () => void;
  subscription: SubscriptionItem | null;
  loading: boolean;
  calculating: boolean;
  durationMonths: number;
  setDurationMonths: (months: number) => void;
  remarks: string;
  setRemarks: (remarks: string) => void;
  billingInterval: string;
  extendableResources: RenewalResourceOption[];
  onToggleResource: (resourceType: string) => void;
  onStepResource: (resourceType: string, delta: number) => void;
  reductionWarning: string | null;
  summary: RenewalSummary;
  onSubmit: (e: React.FormEvent) => void;
}
