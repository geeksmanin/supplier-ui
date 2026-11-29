import React from 'react';
import { ConfirmModal, MobileBottomBanner } from '@geeksman/core-ui';
import { SalesOrderChatDrawer } from './SalesOrderChatDrawer';
import { CreateWithMaxxMobileModal } from './CreateWithMaxxAction';
import { SalesOrderFormPageMobile } from './SalesOrderMobileForm';
import { SalesOrderHoldModal } from './SalesOrderHoldModal';
import type { SalesOrder } from './SalesOrderList';

interface SalesOrderListModalsProps {
  holdModalConfig: {
    visible: boolean;
    orderId: number;
    orderNumber: string;
  } | null;
  holdReason: string;
  setHoldReason: (val: string) => void;
  holdNotes: string;
  setHoldNotes: (val: string) => void;
  onCloseHoldModal: () => void;
  onConfirmHold: () => void;
  confirmConfig: {
    visible: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  } | null;
  onCloseConfirm: () => void;
  chatOrder: SalesOrder | null;
  isChatOpen: boolean;
  onCloseChat: () => void;
  isActionModalOpen: boolean;
  setIsActionModalOpen: (open: boolean) => void;
  isCreateBannerOpen: boolean;
  setIsCreateBannerOpen: (open: boolean) => void;
  onRefresh: () => void;
}

export const SalesOrderListModals: React.FC<SalesOrderListModalsProps> = ({
  holdModalConfig,
  holdReason,
  setHoldReason,
  holdNotes,
  setHoldNotes,
  onCloseHoldModal,
  onConfirmHold,
  confirmConfig,
  onCloseConfirm,
  chatOrder,
  isChatOpen,
  onCloseChat,
  isActionModalOpen,
  setIsActionModalOpen,
  isCreateBannerOpen,
  setIsCreateBannerOpen,
  onRefresh,
}) => (
  <>
    <SalesOrderHoldModal
      visible={Boolean(holdModalConfig?.visible)}
      orderNumber={holdModalConfig?.orderNumber || ''}
      holdReason={holdReason}
      setHoldReason={setHoldReason}
      holdNotes={holdNotes}
      setHoldNotes={setHoldNotes}
      onClose={onCloseHoldModal}
      onConfirm={onConfirmHold}
    />

    <ConfirmModal
      isOpen={Boolean(confirmConfig?.visible)}
      title={confirmConfig?.title || 'Confirm'}
      message={confirmConfig?.message || ''}
      onConfirm={() => confirmConfig?.onConfirm()}
      onCancel={onCloseConfirm}
      cancelText="Cancel"
    />

    <SalesOrderChatDrawer
      key={chatOrder?.id || 'chat-drawer'}
      order={chatOrder}
      isOpen={isChatOpen}
      onClose={onCloseChat}
    />

    <CreateWithMaxxMobileModal
      isOpen={isActionModalOpen}
      onClose={() => setIsActionModalOpen(false)}
      entityType="orders"
      createLabel="Create Sales Order"
      createPath="/sales-orders/new"
      onCreateClick={() => setIsCreateBannerOpen(true)}
      onRefresh={onRefresh}
    />

    <MobileBottomBanner
      isOpen={isCreateBannerOpen}
      onClose={() => setIsCreateBannerOpen(false)}
      title="New Sales Order"
      subtitle="Create customer order & line items"
      height="92vh"
    >
      <SalesOrderFormPageMobile
        onClose={() => setIsCreateBannerOpen(false)}
        onSuccess={() => {
          setIsCreateBannerOpen(false);
          onRefresh();
        }}
      />
    </MobileBottomBanner>
  </>
);
