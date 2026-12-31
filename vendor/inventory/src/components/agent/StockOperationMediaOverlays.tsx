import React from 'react';
import {
  BarcodeQRScannerModal,
  ImageEditorModal,
  CameraCaptureModal,
} from '@geeksman/core-ui';
import type { StockOperationCardViewProps } from './StockOperationCard.types';

interface StockOperationMediaOverlaysProps {
  p: StockOperationCardViewProps;
  isMobile?: boolean;
}

export const StockOperationMediaOverlays: React.FC<StockOperationMediaOverlaysProps> = ({ p, isMobile = false }) => {
  const {
    showScanner,
    setShowScanner,
    handleScanBarcode,
    editingPhoto,
    setEditingPhoto,
    handleApplyEditedPhoto,
    isCameraModalOpen,
    setIsCameraModalOpen,
    cameraTarget,
    handlePhotoUpload,
    handleBalancePhotoUpload,
  } = p;

  return (
    <>
      {!isMobile && showScanner && (
        <BarcodeQRScannerModal
          isOpen={showScanner}
          onClose={() => setShowScanner(false)}
          onScanSuccess={handleScanBarcode}
          title="Scan Product Barcode or QR"
          showTextInput={false}
        />
      )}

      {editingPhoto && (
        <ImageEditorModal
          isOpen={true}
          imageUrl={editingPhoto.blobUrl}
          onClose={() => {
            if (editingPhoto.blobUrl) URL.revokeObjectURL(editingPhoto.blobUrl);
            setEditingPhoto(null);
          }}
          onApply={(result) => {
            handleApplyEditedPhoto(result.blob);
          }}
        />
      )}

      {isCameraModalOpen && (
        <CameraCaptureModal
          isOpen={isCameraModalOpen}
          onClose={() => setIsCameraModalOpen(false)}
          onCapture={(file) => {
            setIsCameraModalOpen(false);
            if (isMobile) {
              handleApplyEditedPhoto(file, cameraTarget === 'balance_photo' ? 'balance_photo' : 'photo');
            } else if (cameraTarget === 'balance_photo') {
              handleBalancePhotoUpload(file);
            } else {
              handlePhotoUpload(file);
            }
          }}
        />
      )}
    </>
  );
};
