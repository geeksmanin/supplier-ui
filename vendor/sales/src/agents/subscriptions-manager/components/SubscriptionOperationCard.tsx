import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { SubscriptionItem, CreateSubscriptionPayload } from '../../../hooks/useSubscriptionManagement';
import { useSubscriptionOperationForm } from '../../../hooks/useSubscriptionOperationForm';
import { SubscriptionWizardDesktop } from '../../../components/SubscriptionWizard.desktop';
import { SubscriptionWizardMobile } from '../../../components/SubscriptionWizard.mobile';

export interface SubscriptionOperationCardProps {
  onSuccess: (created: SubscriptionItem) => void;
  onCancel?: () => void;
  createSubscription: (payload: CreateSubscriptionPayload) => Promise<SubscriptionItem | null>;
  calculatePricing?: (payload: any) => Promise<any>;
}

/**
 * Full-feature Subscription creation card embedded inside Samwad Subscriptions Manager,
 * reusing the Admin Panel SubscriptionWizard (rate customization, resource selection,
 * GST/HSN calculation, term presets, staff/team/salesperson assignment, and draft auto-save).
 */
export const SubscriptionOperationCard: React.FC<SubscriptionOperationCardProps> = ({
  onSuccess,
  onCancel,
  createSubscription,
}) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const formProps = useSubscriptionOperationForm({
    onSuccess,
    onCancel,
    createSubscription,
  });

  return isDesktop ? (
    <SubscriptionWizardDesktop {...formProps} />
  ) : (
    <SubscriptionWizardMobile {...formProps} />
  );
};
