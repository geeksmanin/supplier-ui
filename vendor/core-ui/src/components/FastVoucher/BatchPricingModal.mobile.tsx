import React from 'react';
import { MobileBottomBanner } from '../Mobile/MobileBottomBanner';
import { BatchPricingModalViewProps } from './BatchPricingModal.types';
import { BatchPricingModalFormBody } from './BatchPricingModalFormBody';

export const BatchPricingModalMobile: React.FC<BatchPricingModalViewProps> = (props) => (
  <MobileBottomBanner
    isOpen={true}
    onClose={props.onClose}
    title={props.itemName ? `Batch & Pricing · ${props.itemName}` : 'Batch & Pricing Setup'}
  >
    <BatchPricingModalFormBody {...props} />
  </MobileBottomBanner>
);
