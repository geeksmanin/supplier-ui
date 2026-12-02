import React, { useState, useEffect, useCallback } from 'react';
import { X, ZoomIn, ZoomOut, Download } from 'lucide-react';
import { ChatPanelMediaPreviewModalMobileProps } from './ChatPanelMediaPreviewModal.types';
import { resolveMediaUrl } from '@geeksman/core-ui';

export const ChatPanelMediaPreviewModalMobile: React.FC<ChatPanelMediaPreviewModalMobileProps> = ({
  previewMediaUrl,
  previewMediaType,
  previewMediaName,
  onClose,
}) => {
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    setZoom(1);
  }, [previewMediaUrl]);

  const handleDownload = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (!previewMediaUrl) return;
    const downloadUrl = resolveMediaUrl(previewMediaUrl, { download: true });
    window.open(downloadUrl, '_blank');
  }, [previewMediaUrl]);

  if (!previewMediaUrl) return null;

  const isImage = previewMediaType === 'image' || (!previewMediaType && !previewMediaUrl.match(/\.(mp4|webm|mp3|wav|ogg|pdf)($|\?)/i));

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.96)',
        display: 'flex',
        flexDirection: 'column',
        zIndex: 9999,
        backdropFilter: 'blur(10px)',
      }}
    >
      {/* Top Mobile Bar */}
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: 'calc(12px + env(safe-area-inset-top, 0px)) 16px 12px',
          backgroundColor: 'rgba(30, 41, 59, 0.9)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        }}
      >
        <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-white, #ffffff)', maxWidth: '50%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {previewMediaName || 'Media'}
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {isImage && (
            <>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(z - 0.5, 0.5))}
                disabled={zoom <= 0.5}
                style={{ width: 34, height: 34, borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.1)', border: 'none', color: 'var(--text-white, #ffffff)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <ZoomOut size={16} />
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(z + 0.5, 3.5))}
                disabled={zoom >= 3.5}
                style={{ width: 34, height: 34, borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.1)', border: 'none', color: 'var(--text-white, #ffffff)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <ZoomIn size={16} />
              </button>
            </>
          )}
          <button
            type="button"
            onClick={handleDownload}
            style={{ width: 34, height: 34, borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.1)', border: 'none', color: 'var(--text-white, #ffffff)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <Download size={16} />
          </button>
          <button
            type="button"
            onClick={onClose}
            style={{ width: 34, height: 34, borderRadius: '50%', backgroundColor: 'rgba(239, 68, 68, 0.85)', border: 'none', color: 'var(--text-white, #ffffff)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Main Viewport */}
      <div
        onClick={onClose}
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: isImage && zoom > 1 ? 'auto' : 'hidden',
          padding: '1rem',
        }}
      >
        {previewMediaType === 'video' ? (
          <video
            src={previewMediaUrl}
            controls
            autoPlay
            playsInline
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: '100%', maxHeight: '80vh', borderRadius: 8 }}
          />
        ) : previewMediaType === 'audio' ? (
          <audio src={previewMediaUrl} controls autoPlay onClick={(e) => e.stopPropagation()} style={{ width: '90%' }} />
        ) : (
          <img
            src={previewMediaUrl}
            alt="Preview"
            onClick={(e) => {
              e.stopPropagation();
              setZoom((z) => (z === 1 ? 2 : 1));
            }}
            style={{
              maxWidth: zoom <= 1 ? '100%' : undefined,
              maxHeight: zoom <= 1 ? '80vh' : undefined,
              objectFit: 'contain',
              transform: `scale(${zoom})`,
              transformOrigin: 'center center',
              transition: 'transform 0.2s ease',
            }}
          />
        )}
      </div>
    </div>
  );
};

