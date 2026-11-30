import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { QuickGstOnboardingCardProps } from './types';
import { useQuickGstOnboardingForm } from './useQuickGstOnboardingForm';
import { QuickGstOnboardingCardDesktop } from './QuickGstOnboardingCard.desktop';
import { QuickGstOnboardingCardMobile } from './QuickGstOnboardingCard.mobile';

export const QuickGstOnboardingCard: React.FC<QuickGstOnboardingCardProps> = (props) => {
  const isMobile = useMediaQuery('(max-width: 768px)');
  const form = useQuickGstOnboardingForm(props);
  const viewProps = { form, isEdit: Boolean(props.isEdit), onDismiss: props.onDismiss };

  if (isMobile) {
    return <QuickGstOnboardingCardMobile {...viewProps} />;
  }

  return <QuickGstOnboardingCardDesktop {...viewProps} />;
};

export { QuickGstOnboardingCardDesktop } from './QuickGstOnboardingCard.desktop';
export { QuickGstOnboardingCardMobile } from './QuickGstOnboardingCard.mobile';
export type { QuickGstOnboardingCardProps } from './types';
