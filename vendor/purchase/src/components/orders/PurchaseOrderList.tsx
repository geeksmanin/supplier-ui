import React from 'react';
import { useMediaQuery, ConfirmModal } from '@geeksman/core-ui';
import { usePurchaseOrderList } from '../../hooks/usePurchaseOrderList';
import { PurchaseOrderListDesktop } from './PurchaseOrderList.desktop';
import { PurchaseOrderListMobile } from './PurchaseOrderList.mobile';

export const PurchaseOrderList: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const { viewProps, deleteTarget, setDeleteTarget, handleConfirmDelete } = usePurchaseOrderList();

  return (
    <>
      <style>{`
        @keyframes rowFlash {
          0% { background-color: rgba(59, 130, 246, 0.25); }
          100% { background-color: transparent; }
        }
        .row-flash-highlight {
          animation: rowFlash 2s ease-out;
        }
      `}</style>
      {isDesktop ? <PurchaseOrderListDesktop {...viewProps} /> : <PurchaseOrderListMobile {...viewProps} />}

      {deleteTarget && (
        <ConfirmModal
          isOpen={true}
          title="Delete Purchase Order"
          message={`Are you sure you want to permanently delete Purchase Order "${deleteTarget.number}"? This action cannot be undone.`}
          confirmText="Delete"
          cancelText="Cancel"
          variant="danger"
          onConfirm={handleConfirmDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </>
  );
};
