import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useBranch } from '@geeksman/core-ui';
import { SalesOrderListDesktop } from './SalesOrderList.desktop';
import { SalesOrderListMobile } from './SalesOrderList.mobile';
import { SalesOrderListModals } from './SalesOrderListModals';
import { useSalesOrderList } from '../hooks/useSalesOrderList';
import './SalesOrderFormPage.css';

import type { SalesOrder } from './SalesOrderList.types';
export type { SalesOrder };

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
  const navigate = useNavigate();
  const branchCtx = useBranch();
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
        <SalesOrderListDesktop {...sharedProps} onNavigate={navigate} {...branchCtx} />
      ) : (
        <SalesOrderListMobile {...sharedProps} />
      )}
    </>
  );
};
