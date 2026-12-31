import type { DesiredResourceItem } from '../hooks/useRenewSubscriptionModal';

export interface RenewSubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  subscription: any;
  onSuccess?: (updatedSub: any) => void;
}

export interface RenewSubscriptionModalViewProps {
  isOpen: boolean;
  onClose: () => void;
  subscription: any;
  loading: boolean;
  durationMonths: number;
  setDurationMonths: (m: number) => void;
  pricingResult: any;
  showPricingOverride: boolean;
  setShowPricingOverride: (v: boolean) => void;
  customBaseRenewalPrice: number;
  setCustomBaseRenewalPrice: (v: number) => void;
  desiredResources: DesiredResourceItem[];
  onStep: (code: string, delta: number) => void;
  onUpdateResourceRate: (code: string, field: 'renewal_rate' | 'extra_rate', val: number) => void;
  onRenew: () => void;
}
