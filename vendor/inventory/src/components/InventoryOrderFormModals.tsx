import React from 'react';
import { ConfirmModal, BarcodeQRScannerModal } from '@geeksman/core-ui';
import type { CatalogueVariant } from '../hooks/useInventoryOrderForm';

export interface InventoryOrderFormModalsProps {
  showScannerModal: boolean;
  setShowScannerModal: (open: boolean) => void;
  showItemScannerModal: boolean;
  setShowItemScannerModal: (open: boolean) => void;
  showConfirmModal: boolean;
  setShowConfirmModal: (open: boolean) => void;
  setOrderReference: (val: string) => void;
  resolveAndSelectVariant: (variantId: string) => Promise<void>;
  markDirty: () => void;
  setIsDirty: (dirty: boolean) => void;
  navigateBack: () => void;
  showToast: (msg: string, type: 'success' | 'error' | 'warning' | 'info') => void;
}

export const InventoryOrderFormModals: React.FC<InventoryOrderFormModalsProps> = ({
  showScannerModal,
  setShowScannerModal,
  showItemScannerModal,
  setShowItemScannerModal,
  showConfirmModal,
  setShowConfirmModal,
  setOrderReference,
  resolveAndSelectVariant,
  markDirty,
  setIsDirty,
  navigateBack,
  showToast,
}) => (
  <>
    {showScannerModal && (
      <BarcodeQRScannerModal
        isOpen={showScannerModal}
        onClose={() => setShowScannerModal(false)}
        lookupUrl=""
        onScanSuccess={(decodedText) => {
          const rawVal = typeof decodedText === 'string' ? decodedText : (decodedText.sku_code || decodedText.raw_code || String(decodedText));
          setOrderReference(rawVal);
          setShowScannerModal(false);
          markDirty();
          showToast(`Scanned Order Reference: ${rawVal}`, 'success');
        }}
      />
    )}

    {showItemScannerModal && (
      <BarcodeQRScannerModal
        isOpen={showItemScannerModal}
        onClose={() => setShowItemScannerModal(false)}
        lookupUrl="/catalogue/variants"
        onScanSuccess={(variant) => {
          const variantId = String((variant as CatalogueVariant).id);
          void resolveAndSelectVariant(variantId);
          setShowItemScannerModal(false);
          markDirty();
          showToast('Variant selected from scan', 'success');
        }}
      />
    )}

    <ConfirmModal
      isOpen={showConfirmModal}
      title="Discard Changes?"
      message="You have unsaved changes. Are you sure you want to discard them and go back?"
      confirmText="Discard"
      cancelText="Keep Editing"
      onConfirm={() => {
        setShowConfirmModal(false);
        setIsDirty(false);
        navigateBack();
      }}
      onCancel={() => setShowConfirmModal(false)}
    />
  </>
);
