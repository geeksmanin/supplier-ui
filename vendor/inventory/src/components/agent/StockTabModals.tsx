import React from 'react';
import {
  useCachedMediaUrl,
  BarcodeQRScannerModal,
  ImageLightboxModal,
  ImageEditorModal,
  CameraCaptureModal,
} from '@geeksman/core-ui';
import { ProductDetailsDrawer } from './ProductDetailsDrawer';
import type { AgentProductItem, AgentStockSettings } from '../../hooks/useInventoryAgent';

interface StockTabModalsProps {
  showDetailsDrawer?: boolean;
  detailsDrawerOpen?: boolean;
  setDetailsDrawerOpen?: (open: boolean) => void;
  selectedProduct: AgentProductItem | null;
  agentSettings: AgentStockSettings | null;
  onOpenMovement: (op: 'STOCK_IN' | 'STOCK_OUT' | 'STOCK_TRANSFER', product?: AgentProductItem | null) => void;
  onShowLiveStock: (product?: AgentProductItem | null) => void;
  scannerOpen?: boolean;
  setScannerOpen?: (open: boolean) => void;
  onScanSuccess?: (decoded: any) => void;
  selectedZoomPhoto: string | null;
  zoomPhotoGallery: string[];
  zoomPhotoInitialIndex: number;
  setZoomPhotoIndex: (idx: number) => void;
  closeZoomPhoto: () => void;
  editingPhoto: { file: File; blobUrl: string } | null;
  closeEditingPhoto: () => void;
  onApplyEditedPhoto: (blob: Blob, file?: File) => void;
  isCameraModalOpen: boolean;
  setIsCameraModalOpen: (open: boolean) => void;
  openCameraWithEditor: boolean;
  onCameraCapture: (file: File, openEditor?: boolean) => void;
}

export const StockTabModals: React.FC<StockTabModalsProps> = ({
  showDetailsDrawer = false,
  detailsDrawerOpen = false,
  setDetailsDrawerOpen,
  selectedProduct,
  agentSettings,
  onOpenMovement,
  onShowLiveStock,
  scannerOpen = false,
  setScannerOpen,
  onScanSuccess,
  selectedZoomPhoto,
  zoomPhotoGallery,
  zoomPhotoInitialIndex,
  setZoomPhotoIndex,
  closeZoomPhoto,
  editingPhoto,
  closeEditingPhoto,
  onApplyEditedPhoto,
  isCameraModalOpen,
  setIsCameraModalOpen,
  openCameraWithEditor,
  onCameraCapture,
}) => {
  return (
    <>
      {showDetailsDrawer && setDetailsDrawerOpen && (
        <ProductDetailsDrawer
          isOpen={detailsDrawerOpen}
          onClose={() => setDetailsDrawerOpen(false)}
          product={selectedProduct}
          agentSettings={agentSettings}
          isOnlyDefaultLocationAllowed={agentSettings?.only_default_location_allowed}
          onStockIn={() => onOpenMovement('STOCK_IN', selectedProduct)}
          onStockOut={() => onOpenMovement('STOCK_OUT', selectedProduct)}
          onStockTransfer={() => onOpenMovement('STOCK_TRANSFER', selectedProduct)}
          onShowLiveStock={() => onShowLiveStock(selectedProduct)}
        />
      )}

      {scannerOpen && setScannerOpen && onScanSuccess && (
        <BarcodeQRScannerModal
          isOpen={scannerOpen}
          onClose={() => setScannerOpen(false)}
          onScanSuccess={onScanSuccess}
          showTextInput={false}
        />
      )}

      <ImageLightboxModal
        isOpen={Boolean(selectedZoomPhoto)}
        src={useCachedMediaUrl(selectedZoomPhoto || undefined)}
        images={zoomPhotoGallery}
        initialIndex={zoomPhotoInitialIndex}
        onIndexChange={setZoomPhotoIndex}
        alt="Photo Proof"
        onClose={closeZoomPhoto}
      />

      {editingPhoto && (
        <ImageEditorModal
          isOpen={true}
          imageUrl={editingPhoto.blobUrl}
          initialFile={editingPhoto.file}
          onClose={closeEditingPhoto}
          onApply={(result) => onApplyEditedPhoto(result.blob, result.file)}
        />
      )}

      {isCameraModalOpen && (
        <CameraCaptureModal
          isOpen={isCameraModalOpen}
          onClose={() => setIsCameraModalOpen(false)}
          onCapture={(f) => onCameraCapture(f, openCameraWithEditor)}
        />
      )}
    </>
  );
};
