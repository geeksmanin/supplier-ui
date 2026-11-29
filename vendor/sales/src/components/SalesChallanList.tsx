import React from 'react';
import { ConfirmModal } from '@geeksman/core-ui';
import { SalesChallanListDesktop } from './SalesChallanList.desktop';
import { SalesChallanListMobile } from './SalesChallanList.mobile';
import { useSalesChallanList } from '../hooks/useSalesChallanList';

export interface SalesChallan {
  id: number;
  challan_number: string;
  sales_order_id?: number;
  customer_id: string;
  business_code?: string;
  challan_date: string;
  status: string;
}

export interface SalesChallanLine {
  id?: number;
  product_id: string;
  variant_id?: string;
  quantity: number;
  uom?: string;
  container_variant_id?: string;
  container_product_id?: string;
  issued_container_qty?: number;
  returned_container_qty?: number;
  is_refillable?: boolean;
}

export const SalesChallanList: React.FC = () => {
  const { isDesktop, confirmConfig, closeConfirm, sharedProps } = useSalesChallanList();

  return (
    <>
      <ConfirmModal
        isOpen={Boolean(confirmConfig)}
        title={confirmConfig?.title || 'Confirm'}
        message={confirmConfig?.message || ''}
        onConfirm={() => confirmConfig?.onConfirm()}
        onCancel={closeConfirm}
        cancelText="Cancel"
      />
      {isDesktop ? (
        <SalesChallanListDesktop {...sharedProps} />
      ) : (
        <SalesChallanListMobile {...sharedProps} />
      )}
    </>
  );
};
