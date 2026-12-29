import React from 'react';
import { Camera, Image as ImageIcon, Trash2, X } from 'lucide-react';
import { resolveMediaUrl, ImageEditorModal, CameraCaptureModal } from '@geeksman/core-ui';
import type { PhotoItem } from '../../hooks/useStockMovementForm';

interface StockMovementPhotoSectionProps {
  isMobile?: boolean;
  photoItems: PhotoItem[];
  handlePhotoUpload: (e: any) => void;
  handleRemovePhoto: (idx: number) => void;
  zoomPhoto: string | null;
  setZoomPhoto: (url: string | null) => void;
  editingPhoto: { index: number; blobUrl: string } | null;
  setEditingPhoto: (val: { index: number; blobUrl: string } | null) => void;
  handleApplyEditedPhoto: (blob: Blob) => void;
  isCameraModalOpen?: boolean;
  setIsCameraModalOpen?: (val: boolean) => void;
}

export const StockMovementPhotoField: React.FC<
  Pick<
    StockMovementPhotoSectionProps,
    'isMobile' | 'photoItems' | 'handlePhotoUpload' | 'handleRemovePhoto' | 'setZoomPhoto' | 'setIsCameraModalOpen'
  >
> = ({ isMobile, photoItems, handlePhotoUpload, handleRemovePhoto, setZoomPhoto, setIsCameraModalOpen }) => (
  <div style={{ marginBottom: isMobile ? 12 : 14 }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: isMobile ? 5 : 6 }}>
      <label style={{ fontSize: 12, fontWeight: 600, color: isMobile ? '#475569' : 'var(--text-secondary, #54656f)' }}>
        Photos (Voucher Metadata)
      </label>
      <span style={{ fontSize: 11, color: '#8696a0' }}>{photoItems.length} attached</span>
    </div>
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
      {isMobile ? (
        <label
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '9px 14px',
            backgroundColor: '#f0fdf4',
            border: '1px solid #86efac',
            borderRadius: 8,
            cursor: 'pointer',
            fontSize: 13,
            fontWeight: 600,
            color: '#15803d',
            userSelect: 'none',
          }}
        >
          <Camera size={16} />
          <span>Camera</span>
          <input type="file" accept="image/*" capture="environment" style={{ display: 'none' }} onChange={handlePhotoUpload} />
        </label>
      ) : (
        <button
          type="button"
          onClick={() => setIsCameraModalOpen?.(true)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '7px 12px',
            backgroundColor: '#f0fdf4',
            border: '1px solid #86efac',
            borderRadius: 8,
            cursor: 'pointer',
            fontSize: 12,
            fontWeight: 600,
            color: '#15803d',
            userSelect: 'none',
          }}
        >
          <Camera size={15} />
          <span>Camera</span>
        </button>
      )}

      <label
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          padding: isMobile ? '9px 14px' : '7px 12px',
          backgroundColor: '#f0f2f5',
          border: '1px solid #d1d7db',
          borderRadius: 8,
          cursor: 'pointer',
          fontSize: isMobile ? 13 : 12,
          fontWeight: 600,
          color: '#008069',
          userSelect: 'none',
        }}
      >
        <ImageIcon size={isMobile ? 16 : 15} />
        <span>Gallery</span>
        <input type="file" accept="image/*" multiple style={{ display: 'none' }} onChange={handlePhotoUpload} />
      </label>

      {photoItems.map((item, idx) => {
        const displaySrc = item.previewUrl || (item.serverPath ? resolveMediaUrl(item.serverPath) : '');
        const size = isMobile ? 48 : 52;
        return (
          <div
            key={item.id || idx}
            style={{ position: 'relative', width: size, height: size, borderRadius: 8, overflow: 'hidden', border: '1px solid #d1d7db', backgroundColor: '#f8fafc', cursor: 'pointer', flexShrink: 0 }}
            onClick={() => displaySrc && setZoomPhoto(displaySrc)}
          >
            <img src={displaySrc} alt={`Proof ${idx + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            {item.uploading && (
              <div style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, color: '#ffffff', fontWeight: 600 }}>
                ...
              </div>
            )}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleRemovePhoto(idx);
              }}
              style={{ position: 'absolute', top: 2, right: 2, backgroundColor: 'rgba(0,0,0,0.65)', color: '#ffffff', border: 'none', borderRadius: '50%', width: 18, height: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', padding: 0, zIndex: 2 }}
            >
              <Trash2 size={10} />
            </button>
          </div>
        );
      })}
    </div>
  </div>
);

export const StockMovementPhotoOverlays: React.FC<
  Pick<
    StockMovementPhotoSectionProps,
    'isMobile' | 'zoomPhoto' | 'setZoomPhoto' | 'editingPhoto' | 'setEditingPhoto' | 'handleApplyEditedPhoto' | 'isCameraModalOpen' | 'setIsCameraModalOpen' | 'handlePhotoUpload'
  >
> = ({
  isMobile,
  zoomPhoto,
  setZoomPhoto,
  editingPhoto,
  setEditingPhoto,
  handleApplyEditedPhoto,
  isCameraModalOpen,
  setIsCameraModalOpen,
  handlePhotoUpload,
}) => (
  <>
    {zoomPhoto && (
      <div
        style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: 20 }}
        onClick={() => setZoomPhoto(null)}
      >
        <div style={{ position: 'relative', maxWidth: '90%', maxHeight: '90%' }}>
          <img src={zoomPhoto} alt="Enlarged proof" style={{ maxWidth: '100%', maxHeight: '85vh', borderRadius: 8, objectFit: 'contain' }} />
          <button
            type="button"
            onClick={() => setZoomPhoto(null)}
            style={{ position: 'absolute', top: -12, right: -12, backgroundColor: '#ffffff', color: '#000000', border: 'none', borderRadius: '50%', width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
          >
            <X size={18} />
          </button>
        </div>
      </div>
    )}
    {editingPhoto && (
      <ImageEditorModal
        isOpen={true}
        imageUrl={editingPhoto.blobUrl}
        onClose={() => {
          if (editingPhoto.blobUrl) URL.revokeObjectURL(editingPhoto.blobUrl);
          setEditingPhoto(null);
        }}
        onApply={(result) => handleApplyEditedPhoto(result.blob)}
      />
    )}
    {!isMobile && isCameraModalOpen && setIsCameraModalOpen && (
      <CameraCaptureModal
        isOpen={isCameraModalOpen}
        onClose={() => setIsCameraModalOpen(false)}
        onCapture={(file) => {
          setIsCameraModalOpen(false);
          handlePhotoUpload(file);
        }}
      />
    )}
  </>
);
