import React, { useState, useEffect, useCallback } from 'react';
import { X, ExternalLink, ZoomIn, ZoomOut, RotateCcw, Download } from 'lucide-react';
import { ChatPanelMediaPreviewModalDesktopProps } from './ChatPanelMediaPreviewModal.types';
import { resolveMediaUrl, useShortcutAction, useShortcutScope } from '@geeksman/core-ui';

export const ChatPanelMediaPreviewModalDesktop: React.FC<ChatPanelMediaPreviewModalDesktopProps> = ({
  previewMediaUrl,
  previewMediaType,
  previewMediaName,
  onClose,
}) => {
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    setZoom(1);
  }, [previewMediaUrl]);

  const isPreviewOpen = Boolean(previewMediaUrl);
  useShortcutScope('modal:chat-media-preview', isPreviewOpen);
  useShortcutAction('modal.chat_media_preview.close', onClose, {
    scope: 'modal:chat-media-preview',
    defaultShortcut: 'escape',
    label: 'Close Media Preview',
    allowInInput: true,
    enabled: isPreviewOpen,
  });
  useShortcutAction('modal.chat_media_preview.zoom_in_plus', () => setZoom((z) => Math.min(z + 0.25, 4)), {
    scope: 'modal:chat-media-preview',
    defaultShortcut: '+',
    label: 'Zoom In (+)',
    enabled: isPreviewOpen,
  });
  useShortcutAction('modal.chat_media_preview.zoom_in_eq', () => setZoom((z) => Math.min(z + 0.25, 4)), {
    scope: 'modal:chat-media-preview',
    defaultShortcut: '=',
    label: 'Zoom In (=)',
    enabled: isPreviewOpen,
  });
  useShortcutAction('modal.chat_media_preview.zoom_out', () => setZoom((z) => Math.max(z - 0.25, 0.5)), {
    scope: 'modal:chat-media-preview',
    defaultShortcut: '-',
    label: 'Zoom Out',
    enabled: isPreviewOpen,
  });
  useShortcutAction('modal.chat_media_preview.zoom_reset', () => setZoom(1), {
    scope: 'modal:chat-media-preview',
    defaultShortcut: '0',
    label: 'Reset Zoom',
    enabled: isPreviewOpen,
  });

  const handleDownload = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (!previewMediaUrl) return;
    const downloadUrl = resolveMediaUrl(previewMediaUrl, { download: true });
    const a = document.createElement('a');
    a.href = downloadUrl;
    a.download = previewMediaName || 'media_file';
    a.target = '_blank';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }, [previewMediaUrl, previewMediaName]);

  const handleWheel = (e: React.WheelEvent) => {
    if (previewMediaType === 'video' || previewMediaType === 'audio' || previewMediaType === 'pdf') return;
    e.stopPropagation();
    if (e.deltaY < 0) {
      setZoom((z) => Math.min(z + 0.2, 4));
    } else {
      setZoom((z) => Math.max(z - 0.2, 0.5));
    }
  };

  if (!previewMediaUrl) return null;

  const isImage = previewMediaType === 'image' || (!previewMediaType && !previewMediaUrl.match(/\.(mp4|webm|mp3|wav|ogg|pdf)($|\?)/i));

  return (
    <div
      onClick={onClose}
      onWheel={handleWheel}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.92)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 150,
        backdropFilter: 'blur(10px)',
        overflow: 'hidden',
        userSelect: 'none',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          position: 'absolute',
          top: '1rem',
          right: '1rem',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          backgroundColor: 'rgba(30, 41, 59, 0.85)',
          backdropFilter: 'blur(12px)',
          padding: '6px 10px',
          borderRadius: '30px',
          border: '1px solid rgba(255, 255, 255, 0.15)',
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.4)',
          zIndex: 160,
        }}
      >
        {isImage && (
          <>
            <button
              onClick={() => setZoom((z) => Math.max(z - 0.25, 0.5))}
              disabled={zoom <= 0.5}
              title="Zoom Out (-)"
              style={{
                backgroundColor: 'transparent',
                border: 'none',
                color: zoom <= 0.5 ? 'rgba(255,255,255,0.3)' : 'var(--text-white, #ffffff)',
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: zoom <= 0.5 ? 'default' : 'pointer',
              }}
            >
              <ZoomOut size={17} />
            </button>
            <button
              onClick={() => setZoom(1)}
              title="Reset Zoom (100%)"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                border: 'none',
                color: 'var(--text-white, #ffffff)',
                padding: '3px 8px',
                borderRadius: '12px',
                fontSize: '0.72rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              onClick={() => setZoom((z) => Math.min(z + 0.25, 4))}
              disabled={zoom >= 4}
              title="Zoom In (+)"
              style={{
                backgroundColor: 'transparent',
                border: 'none',
                color: zoom >= 4 ? 'rgba(255,255,255,0.3)' : 'var(--text-white, #ffffff)',
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: zoom >= 4 ? 'default' : 'pointer',
              }}
            >
              <ZoomIn size={17} />
            </button>
            {zoom !== 1 && (
              <button
                onClick={() => setZoom(1)}
                title="Reset Zoom"
                style={{
                  backgroundColor: 'transparent',
                  border: 'none',
                  color: 'var(--text-white, #ffffff)',
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <RotateCcw size={15} />
              </button>
            )}
            <div style={{ width: '1px', height: '18px', backgroundColor: 'rgba(255, 255, 255, 0.2)', margin: '0 2px' }} />
          </>
        )}

        <button
          onClick={handleDownload}
          title="Download File"
          style={{
            backgroundColor: 'transparent',
            border: 'none',
            color: 'var(--text-white, #ffffff)',
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <Download size={17} />
        </button>

        <div style={{ width: '1px', height: '18px', backgroundColor: 'rgba(255, 255, 255, 0.2)', margin: '0 2px' }} />

        <button
          onClick={onClose}
          title="Close (Esc)"
          style={{
            backgroundColor: 'rgba(239, 68, 68, 0.85)',
            border: 'none',
            color: 'var(--text-white, #ffffff)',
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <X size={17} />
        </button>
      </div>

      <div
        onClick={onClose}
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: isImage && zoom > 1 ? 'auto' : 'hidden',
          padding: '2rem',
          boxSizing: 'border-box',
        }}
      >
        {previewMediaType === 'video' ? (
          <video
            src={previewMediaUrl}
            controls
            autoPlay
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: '90%', maxHeight: '90%', borderRadius: '8px', boxShadow: '0 10px 25px rgba(0,0,0,0.5)' }}
          />
        ) : previewMediaType === 'audio' ? (
          <audio
            src={previewMediaUrl}
            controls
            autoPlay
            onClick={(e) => e.stopPropagation()}
            style={{ width: '300px', backgroundColor: 'var(--card-bg, white)', borderRadius: '24px', padding: '10px' }}
          />
        ) : previewMediaType === 'pdf' ? (
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '85vw',
              height: '85vh',
              maxWidth: '1000px',
              backgroundColor: 'var(--card-bg, white)',
              borderRadius: '12px',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 12px 35px rgba(0,0,0,0.6)',
              cursor: 'default',
            }}
          >
            <div style={{
              padding: '0.65rem 1rem',
              borderBottom: '1px solid var(--border-color, lightgray)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: 'var(--bg-muted, white)',
            }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary, black)' }}>
                {previewMediaName || 'Document.pdf'}
              </span>
              <a
                href={resolveMediaUrl(previewMediaUrl, { download: true })}
                target="_blank"
                rel="noopener noreferrer"
                download={previewMediaName || 'Document.pdf'}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  fontSize: '0.75rem',
                  color: 'var(--primary, blue)',
                  textDecoration: 'none',
                  fontWeight: 600,
                }}
              >
                <ExternalLink size={14} /> Open / Download
              </a>
            </div>
            <iframe src={previewMediaUrl} title={previewMediaName || 'PDF Preview'} style={{ width: '100%', height: '100%', border: 'none' }} />
          </div>
        ) : (
          <img
            src={previewMediaUrl}
            alt="Enlarged preview"
            onClick={(e) => {
              e.stopPropagation();
              setZoom((z) => (z === 1 ? 2 : 1));
            }}
            style={{
              maxWidth: zoom <= 1 ? '90%' : undefined,
              maxHeight: zoom <= 1 ? '90%' : undefined,
              objectFit: 'contain',
              borderRadius: '8px',
              boxShadow: '0 10px 25px rgba(0,0,0,0.5)',
              transform: `scale(${zoom})`,
              transformOrigin: 'center center',
              transition: 'transform 0.2s cubic-bezier(0.25, 0.1, 0.25, 1)',
              cursor: zoom === 1 ? 'zoom-in' : 'zoom-out',
            }}
          />
        )}
      </div>
    </div>
  );
};

