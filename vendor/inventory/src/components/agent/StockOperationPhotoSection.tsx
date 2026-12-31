import React from 'react';
import { PhotoProofBar } from '@geeksman/core-ui';
import type { StockOperationCardViewProps } from './StockOperationCard.types';

interface StockOperationPhotoSectionProps {
  p: StockOperationCardViewProps;
  isMobile?: boolean;
}

export const StockOperationPhotoSection: React.FC<StockOperationPhotoSectionProps> = ({ p, isMobile = false }) => {
  const {
    operation,
    photoItems,
    handlePhotoUpload,
    handleRemovePhoto,
    handlePhotoRemarkChange,
    balancePhotoItems,
    handleBalancePhotoUpload,
    handleRemoveBalancePhoto,
    isBalancePhotoMandatory,
    effectivePhotoMandatory,
    isPhotoMissing,
    onZoomPhoto,
    setCameraTarget,
    setIsCameraModalOpen,
    submitting,
  } = p;

  const buildRemarksMap = (items: typeof photoItems) =>
    items.reduce((acc, item) => {
      const key = item.previewUrl || item.serverPath;
      if (key && item.remark) acc[key] = item.remark;
      return acc;
    }, {} as Record<string, string>);

  return (
    <>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginBottom: isMobile ? 8 : 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: '#475569' }}>Photos (Voucher Metadata Proof)</label>
          {effectivePhotoMandatory && (
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: isPhotoMissing ? '#DC2626' : '#008069',
                backgroundColor: isPhotoMissing ? '#FEF2F2' : '#E8F5E9',
                padding: isMobile ? '2px 8px' : '1px 6px',
                borderRadius: isMobile ? 6 : 4,
              }}
            >
              {isPhotoMissing ? '* Photo Proof Mandatory' : '✓ Photo Attached'}
            </span>
          )}
        </div>
        <PhotoProofBar
          photos={photoItems.map((item) => item.previewUrl || item.serverPath)}
          photoRemarks={isMobile ? buildRemarksMap(photoItems) : undefined}
          onPhotoUpload={handlePhotoUpload}
          onRemovePhoto={handleRemovePhoto}
          onPhotoRemarkChange={isMobile ? (idx, remark) => handlePhotoRemarkChange(idx, remark, false) : undefined}
          onZoomPhoto={onZoomPhoto}
          onCameraClick={() => {
            setCameraTarget('photo');
            setIsCameraModalOpen(true);
          }}
          disabled={submitting}
        />
      </div>

      {operation === 'STOCK_OUT' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: isMobile ? 2 : 4 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: '#374151', margin: 0, display: 'flex', alignItems: 'center', gap: 6 }}>
              <span>📸 Balance Stock Photos</span>
              <span style={{ fontSize: 11, fontWeight: 500, color: '#6B7280' }}>
                ({isBalancePhotoMandatory ? 'Required' : 'Optional'})
              </span>
            </label>
            {isBalancePhotoMandatory && (
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  color: balancePhotoItems.length === 0 ? '#DC2626' : '#059669',
                  backgroundColor: balancePhotoItems.length === 0 ? '#FEE2E2' : '#DCFCE7',
                  padding: '1px 6px',
                  borderRadius: 4,
                }}
              >
                {balancePhotoItems.length === 0 ? '* Balance Photo Mandatory' : '✓ Balance Photo Attached'}
              </span>
            )}
          </div>
          <PhotoProofBar
            photos={balancePhotoItems.map((item) => item.previewUrl || item.serverPath)}
            photoRemarks={isMobile ? buildRemarksMap(balancePhotoItems) : undefined}
            onPhotoUpload={handleBalancePhotoUpload}
            onRemovePhoto={handleRemoveBalancePhoto}
            onPhotoRemarkChange={isMobile ? (idx, remark) => handlePhotoRemarkChange(idx, remark, true) : undefined}
            onZoomPhoto={onZoomPhoto}
            onCameraClick={() => {
              setCameraTarget('balance_photo');
              setIsCameraModalOpen(true);
            }}
            disabled={submitting}
          />
        </div>
      )}
    </>
  );
};
