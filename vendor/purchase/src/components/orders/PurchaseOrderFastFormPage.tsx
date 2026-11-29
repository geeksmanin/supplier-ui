import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { usePurchaseOrderFastForm } from '../../hooks/usePurchaseOrderFastForm';
import { PurchaseOrderFastFormPageDesktop } from './PurchaseOrderFastFormPage.desktop';
import { PurchaseOrderFastFormPageMobile } from './PurchaseOrderFastFormPage.mobile';

export interface PurchaseOrderFastFormPageProps {
  onSwitchToClassic?: () => void;
}

export const PurchaseOrderFastFormPage: React.FC<PurchaseOrderFastFormPageProps> = ({
  onSwitchToClassic,
}) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const form = usePurchaseOrderFastForm();
  return isDesktop ? (
    <PurchaseOrderFastFormPageDesktop form={form} onSwitchToClassic={onSwitchToClassic} />
  ) : (
    <PurchaseOrderFastFormPageMobile form={form} onSwitchToClassic={onSwitchToClassic} />
  );
};
