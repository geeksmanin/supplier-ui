import React from 'react';
import { BatchPricingModal, BatchPricingModalProps } from '@geeksman/core-ui';
import { useVariantBatchPricing } from '../hooks/useVariantBatchPricing';

export type VariantBatchPricingModalProps = Omit<
  BatchPricingModalProps,
  'onFetchVariantPricing' | 'onCheckDuplicateBarcode' | 'onSaveVariantBatchPricing'
>;

/**
 * Domain-wired Batch & Pricing Modal exported by @geeksman/pricing.
 * Pre-wires the single-source-of-truth Pricing API and Barcode duplicate check.
 */
export const VariantBatchPricingModal: React.FC<VariantBatchPricingModalProps> = (props) => {
  const { fetchVariantPricing, checkDuplicateBarcode, upsertVariantBatchPricing } =
    useVariantBatchPricing();

  return (
    <BatchPricingModal
      {...props}
      onFetchVariantPricing={fetchVariantPricing}
      onCheckDuplicateBarcode={checkDuplicateBarcode}
      onSaveVariantBatchPricing={upsertVariantBatchPricing}
    />
  );
};

