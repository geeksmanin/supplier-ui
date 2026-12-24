import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMediaQuery } from '@geeksman/core-ui';
import { SubscriptionViewProps } from './SubscriptionView.types';
import { SubscriptionViewDesktop } from './SubscriptionView.desktop';
import { SubscriptionViewMobile } from './SubscriptionView.mobile';

export type { SubscriptionViewProps as SubscriptionViewModalProps } from './SubscriptionView.types';

export const SubscriptionViewModal: React.FC<SubscriptionViewProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);

  const handleCopyLicense = useCallback(() => {
    if (props.subscription?.license_number) {
      navigator.clipboard.writeText(props.subscription.license_number);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [props.subscription?.license_number]);

  const handleNavigate = useCallback((path: string) => {
    props.onClose();
    navigate(path);
  }, [navigate, props]);

  const viewProps: SubscriptionViewProps = {
    ...props,
    copied: props.copied ?? copied,
    onCopyLicense: props.onCopyLicense ?? handleCopyLicense,
    onNavigate: props.onNavigate ?? handleNavigate,
  };

  return isDesktop ? <SubscriptionViewDesktop {...viewProps} /> : <SubscriptionViewMobile {...viewProps} />;
};

export { SubscriptionViewDesktop, SubscriptionViewMobile };
