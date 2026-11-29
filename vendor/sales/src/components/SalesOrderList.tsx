import React from 'react';
import { SalesOrderListDesktop } from './SalesOrderList.desktop';
import { SalesOrderListMobile } from './SalesOrderList.mobile';
import { SalesOrderListModals } from './SalesOrderListModals';
import { useSalesOrderList } from '../hooks/useSalesOrderList';
import './SalesOrderFormPage.css';

export interface SalesOrder {
  id: number;
  order_number: string;
  company_id: string;
  branch_id: string;
  business_code?: string;
  customer_id: string;
  customer_name_snapshot: string;
  status: string;
  fulfillment_status?: string;
  payment_status?: string;
  hold_reason?: string;
  hold_notes?: string;
  hold_placed_at?: string;
  hold_placed_by?: string;
  currency_code: string;
  exchange_rate: number;
  subtotal: number;
  discount_amount: number;
  tax_amount: number;
  shipping_amount: number;
  total_amount: number;
  notes?: string;
  order_date: string;
}

export interface SalesOrderLine {
  line_no: number;
  product_id: string;
  product_name_snapshot: string;
  hsn_code_snapshot?: string;
  quantity: number;
  unit_price: number;
  tax_amount: number;
  line_total: number;
  company_id: string;
  variant_id?: string;
  sku?: string;
}

export const SalesOrderList: React.FC = () => {
  const {
    isDesktop,
    confirmConfig,
    closeConfirm,
    holdModalConfig,
    closeHoldModal,
    holdReason,
    setHoldReason,
    holdNotes,
    setHoldNotes,
    handlePutOnHold,
    chatOrder,
    isChatOpen,
    closeChat,
    isActionModalOpen,
    setIsActionModalOpen,
    isCreateBannerOpen,
    setIsCreateBannerOpen,
    sharedProps,
  } = useSalesOrderList();

  return (
    <>
      <SalesOrderListModals
        holdModalConfig={holdModalConfig}
        holdReason={holdReason}
        setHoldReason={setHoldReason}
        holdNotes={holdNotes}
        setHoldNotes={setHoldNotes}
        onCloseHoldModal={closeHoldModal}
        onConfirmHold={handlePutOnHold}
        confirmConfig={confirmConfig}
        onCloseConfirm={closeConfirm}
        chatOrder={chatOrder}
        isChatOpen={isChatOpen}
        onCloseChat={closeChat}
        isActionModalOpen={isActionModalOpen}
        setIsActionModalOpen={setIsActionModalOpen}
        isCreateBannerOpen={isCreateBannerOpen}
        setIsCreateBannerOpen={setIsCreateBannerOpen}
        onRefresh={sharedProps.onRefresh}
      />
      {isDesktop ? (
        <SalesOrderListDesktop {...sharedProps} />
      ) : (
        <SalesOrderListMobile {...sharedProps} />
      )}
    </>
  );
};
