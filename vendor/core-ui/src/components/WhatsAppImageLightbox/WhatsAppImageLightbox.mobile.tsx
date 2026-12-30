import React, { useState, useEffect, useRef, useCallback } from 'react';
import { X, Send, ZoomIn, ZoomOut, Download, Crop, Pen, Type, Plus, Trash2, Camera, Image, ScanLine, ChevronLeft, ChevronRight } from 'lucide-react';
import { resolveMediaUrl, extractClipboardImageFiles } from '../../utils/media';
import { useCachedMediaUrl } from '../../utils/mediaCache';
import { ImageEditorModal, ImageEditorResult, EditorToolMode } from '../ImageEditor';
import { WhatsAppImageLightboxProps, LightboxImageItem } from './WhatsAppImageLightbox.types';
import { lightboxMobileStyles as styles } from './WhatsAppImageLightbox.mobile.styles';

export const WhatsAppImageLightboxMobile: React.FC<WhatsAppImageLightboxProps> = ({
  isOpen,
  imageUrl,
  caption = '',
  isComposing = false,
  file,
  images,
  initialIndex = 0,
  onClose,
  onSendWithCaption,
  onSendMultipleImages,
  onAddMoreImages,
  onRequestCamera,
  onRequestDocScanner,
  formatCaption,
  onPasteText,
}) => {
  // Normalized image items list for multi-image composer support
  const [imageList, setImageList] = useState<LightboxImageItem[]>([]);
  const [activeIndex, setActiveIndex] = useState<number>(initialIndex);
  const [zoom, setZoom] = useState(1);
  const [isEditorOpen, setIsEditorOpen] = useState<boolean>(false);
  const [editorMode, setEditorMode] = useState<EditorToolMode>('crop');
  const [showAddMenu, setShowAddMenu] = useState<boolean>(false);
  const [unifiedCaption, setUnifiedCaption] = useState<string>(caption);

  const addMoreInputRef = useRef<HTMLInputElement>(null);
  const captionRef = useRef<HTMLTextAreaElement>(null);
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const prevOpenRef = useRef(false);
  const prevUrlRef = useRef('');
  const prevImagesLengthRef = useRef(0);

  // Sync incoming props into internal items list
  useEffect(() => {
    const incomingLen = images ? images.length : 0;
    const isInitialOpen = isOpen && !prevOpenRef.current;
    const urlChanged = isOpen && prevUrlRef.current !== imageUrl;
    const imagesLenChanged = isOpen && Boolean(images) && incomingLen !== prevImagesLengthRef.current;

    if (isInitialOpen || urlChanged || imagesLenChanged) {
      setZoom(1);
      setIsEditorOpen(false);
      setShowAddMenu(false);
      if (isInitialOpen) {
        setUnifiedCaption(caption || '');
      }

      if (images && images.length > 0) {
        setImageList(images);
        const targetIdx = isInitialOpen && initialIndex >= 0 && initialIndex < images.length
          ? initialIndex
          : images.findIndex((img) => img.url === imageUrl);
        setActiveIndex(targetIdx >= 0 ? targetIdx : images.length - 1);
      } else {
        setImageList([
          {
            id: `img-${Date.now()}-0`,
            url: imageUrl,
            file,
            caption: caption || '',
          },
        ]);
        setActiveIndex(0);
      }
    }
    prevOpenRef.current = isOpen;
    prevUrlRef.current = imageUrl;
    prevImagesLengthRef.current = incomingLen;
  }, [isOpen, imageUrl, caption, file, images, initialIndex]);

  const handlePrev = useCallback(() => {
    setZoom(1);
    setActiveIndex((prev) => (prev > 0 ? prev - 1 : imageList.length - 1));
  }, [imageList.length]);

  const handleNext = useCallback(() => {
    setZoom(1);
    setActiveIndex((prev) => (prev < imageList.length - 1 ? prev + 1 : 0));
  }, [imageList.length]);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (zoom > 1 || imageList.length <= 1) return;
    const touch = e.touches[0];
    touchStartXRef.current = touch.clientX;
    touchStartYRef.current = touch.clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (zoom > 1 || touchStartXRef.current === null || touchStartYRef.current === null || imageList.length <= 1) {
      touchStartXRef.current = null;
      touchStartYRef.current = null;
      return;
    }
    const touch = e.changedTouches[0];
    const diffX = touch.clientX - touchStartXRef.current;
    const diffY = touch.clientY - touchStartYRef.current;

    // Only swipe if horizontal movement is dominant and > 45px
    if (Math.abs(diffX) > 45 && Math.abs(diffX) > Math.abs(diffY) * 1.5) {
      if (diffX > 0) {
        handlePrev(); // Swipe Right -> Previous Photo
      } else {
        handleNext(); // Swipe Left -> Next Photo
      }
    }
    touchStartXRef.current = null;
    touchStartYRef.current = null;
  };

  useEffect(() => {
    const el = captionRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }, [unifiedCaption, isOpen]);

  if (!isOpen) return null;

  const currentItem = imageList[activeIndex] || imageList[0] || {
    id: 'fallback',
    url: imageUrl,
    file,
    caption: caption || '',
  };

  const activeUrl = currentItem.url;
  const activeFile = currentItem.file;
  const currentCaption = currentItem.caption || '';
  const cachedImageUrl = useCachedMediaUrl(activeUrl || imageUrl);
  const resolvedImageUrl = resolveMediaUrl(activeUrl || imageUrl);

  const handleCaptionChange = (val: string) => {
    setImageList((prev) =>
      prev.map((item, idx) => (idx === activeIndex ? { ...item, caption: val } : item))
    );
  };

  const handleOpenEditor = (targetMode: EditorToolMode) => {
    setEditorMode(targetMode);
    setIsEditorOpen(true);
  };

  const handleEditorApply = (result: ImageEditorResult) => {
    setImageList((prev) =>
      prev.map((item, idx) =>
        idx === activeIndex
          ? { ...item, url: result.previewUrl, file: result.file }
          : item
      )
    );
    setIsEditorOpen(false);
  };

  const handleRemoveItem = (indexToRemove: number, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (imageList.length <= 1) {
      onClose();
      return;
    }
    const updated = imageList.filter((_, idx) => idx !== indexToRemove);
    setImageList(updated);
    if (activeIndex >= updated.length) {
      setActiveIndex(updated.length - 1);
    }
  };

  const appendFilesToLightbox = useCallback((files: File[]) => {
    if (files.length === 0) return;

    if (onAddMoreImages) {
      onAddMoreImages(files);
    }

    const baseTs = Date.now();
    setImageList((prev) => {
      const newItems: LightboxImageItem[] = files.map((f, i) => ({
        id: `img-${baseTs}-${i + prev.length}`,
        url: URL.createObjectURL(f),
        file: f,
        caption: '',
      }));
      setActiveIndex(prev.length);
      return [...prev, ...newItems];
    });
    setZoom(1);
  }, [onAddMoreImages]);

  useEffect(() => {
    if (!isOpen || !isComposing || isEditorOpen) return;
    const handleWindowPaste = (e: ClipboardEvent) => {
      if (e.defaultPrevented) return;
      const pastedImages = extractClipboardImageFiles(e.clipboardData);
      if (pastedImages.length > 0) {
        e.preventDefault();
        appendFilesToLightbox(pastedImages);
      }
    };
    window.addEventListener('paste', handleWindowPaste);
    return () => window.removeEventListener('paste', handleWindowPaste);
  }, [isOpen, isComposing, isEditorOpen, appendFilesToLightbox]);

  const handleAddMoreFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    appendFilesToLightbox(files);
    e.target.value = '';
  };

  const handleSend = () => {
    const finalCaption = unifiedCaption.trim();
    if (onSendMultipleImages && imageList.length > 0) {
      onSendMultipleImages(
        imageList.map((item) => ({
          url: item.url,
          caption: finalCaption,
          file: item.file,
        }))
      );
    } else if (onSendWithCaption) {
      onSendWithCaption(finalCaption, activeFile, activeUrl);
    }
    onClose();
  };

  return (
    <div style={styles.overlay}>
      {/* Hidden file input for "Add more / + pictures" */}
      <input
        ref={addMoreInputRef}
        type="file"
        accept="image/*"
        multiple
        style={{ display: 'none' }}
        onChange={handleAddMoreFiles}
      />

      {/* Top Header */}
      <div style={styles.header}>
        {isComposing && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              style={styles.iconBtn}
              onClick={() => handleOpenEditor('crop')}
              type="button"
              title="Crop & Rotate"
              aria-label="Crop and Rotate"
            >
              <Crop size={21} />
            </button>
            <button
              style={styles.iconBtn}
              onClick={() => handleOpenEditor('pencil')}
              type="button"
              title="Draw / Markup"
              aria-label="Draw"
            >
              <Pen size={20} />
            </button>
            <button
              style={styles.iconBtn}
              onClick={() => handleOpenEditor('text')}
              type="button"
              title="Add Text"
              aria-label="Add Text"
            >
              <Type size={22} />
            </button>
          </div>
        )}

        {/* Photos Counter Badge when viewing multiple images */}
        {imageList.length > 1 && (
          <div style={styles.photoCounterBadge} data-testid="lightbox-photo-counter">
            {activeIndex + 1} / {imageList.length}
          </div>
        )}

        <div style={styles.zoomControls}>
          {!isComposing && (
            <button
              style={styles.iconBtn}
              onClick={() => {
                const downloadUrl = resolveMediaUrl(activeUrl || imageUrl, { download: true });
                window.open(downloadUrl, '_blank');
              }}
              type="button"
              aria-label="Download"
            >
              <Download size={20} />
            </button>
          )}
          <button
            style={styles.iconBtn}
            onClick={() => setZoom((z) => Math.min(z + 0.3, 2.5))}
            type="button"
            aria-label="Zoom In"
          >
            <ZoomIn size={20} />
          </button>
          <button
            style={styles.iconBtn}
            onClick={() => setZoom((z) => Math.max(z - 0.3, 1))}
            type="button"
            aria-label="Zoom Out"
          >
            <ZoomOut size={20} />
          </button>
          <button style={styles.iconBtn} onClick={onClose} type="button" aria-label="Close">
            <X size={22} />
          </button>
        </div>
      </div>

      {/* Main Image Body with Touch Gestures & Navigation Buttons */}
      <div
        style={styles.imageBody}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {imageList.length > 1 && (
          <button
            type="button"
            style={{ ...styles.navChevronBtn, left: '8px' }}
            onClick={handlePrev}
            aria-label="Previous photo"
            title="Previous photo"
          >
            <ChevronLeft size={22} />
          </button>
        )}

        <img
          src={cachedImageUrl || resolvedImageUrl}
          alt={`Preview ${activeIndex + 1}`}
          style={{
            ...styles.image,
            transform: `scale(${zoom})`,
          }}
        />

        {imageList.length > 1 && (
          <button
            type="button"
            style={{ ...styles.navChevronBtn, right: '8px' }}
            onClick={handleNext}
            aria-label="Next photo"
            title="Next photo"
          >
            <ChevronRight size={22} />
          </button>
        )}
      </div>

      {/* Embedded Styles for Scoped WhatsApp Lightbox Caption Input */}
      <style>{`
        .wa-image-caption-input-mobile {
          flex: 1;
          background-color: #202c33 !important;
          color: #ffffff !important;
          border: 1px solid rgba(255, 255, 255, 0.18) !important;
          border-radius: 24px !important;
          padding: 10px 16px !important;
          font-size: 0.95rem !important;
          line-height: 1.35 !important;
          min-height: 42px !important;
          max-height: 120px !important;
          resize: none !important;
          overflow-y: auto !important;
          box-sizing: border-box !important;
          outline: none !important;
          box-shadow: none !important;
          font-family: inherit !important;
          transition: border-color 0.2s cubic-bezier(0.25, 1, 0.5, 1), background-color 0.2s cubic-bezier(0.25, 1, 0.5, 1) !important;
        }
        .wa-image-caption-input-mobile::placeholder {
          color: #8696a0 !important;
        }
        .wa-image-caption-input-mobile:focus,
        .wa-image-caption-input-mobile:focus-visible {
          background-color: #2a3942 !important;
          color: #ffffff !important;
          border-color: #00a884 !important;
          box-shadow: 0 0 0 2px rgba(0, 168, 132, 0.28) !important;
          outline: none !important;
        }
        .wa-thumb-item {
          position: relative;
          width: 48px;
          height: 48px;
          border-radius: 8px;
          overflow: hidden;
          flex-shrink: 0;
          cursor: pointer;
          border: 2px solid transparent;
          transition: border-color 0.15s ease, transform 0.15s ease;
          background-color: #111b21;
        }
        .wa-thumb-item.active {
          border-color: #00a884;
          transform: scale(1.05);
        }
        .wa-thumb-delete-btn {
          position: absolute;
          top: 2px;
          right: 2px;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background-color: rgba(0, 0, 0, 0.7);
          color: #fff;
          border: none;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          padding: 0;
        }
      `}</style>

      {/* Multi-Image Thumbnail Carousel & Add-on Strip (Viewing mode shows carousel if multiple images) */}
      {(isComposing || imageList.length > 1) && (
        <div style={styles.thumbnailStrip} data-testid="lightbox-thumbnail-strip">
          <div style={styles.thumbnailList}>
            {imageList.map((item, idx) => (
              <div
                key={item.id || idx}
                className={`wa-thumb-item ${idx === activeIndex ? 'active' : ''}`}
                onClick={() => {
                  setZoom(1);
                  setActiveIndex(idx);
                }}
              >
                <img
                  src={item.url}
                  alt={`Thumbnail ${idx + 1}`}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                {isComposing && imageList.length > 1 && (
                  <button
                    type="button"
                    className="wa-thumb-delete-btn"
                    onClick={(e) => handleRemoveItem(idx, e)}
                    title="Remove image"
                    aria-label="Remove image"
                  >
                    <X size={10} />
                  </button>
                )}
              </div>
            ))}

            {/* Add More Pictures (+) Button with Camera / Doc Scanner / Gallery Choice - only in composing mode */}
            {isComposing && (
              <button
                type="button"
                style={styles.addMoreBtn}
                onClick={() => {
                  if (onRequestCamera || onRequestDocScanner) {
                    setShowAddMenu((prev) => !prev);
                  } else {
                    addMoreInputRef.current?.click();
                  }
                }}
                title="Add more pictures"
                aria-label="Add more pictures"
              >
                <Plus size={22} color="#8696a0" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Add-on Photo Source Bottom Sheet (Camera vs Gallery) */}
      {showAddMenu && (
        <>
          <div
            style={{
              position: 'fixed',
              inset: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.6)',
              zIndex: 9998,
            }}
            onClick={() => setShowAddMenu(false)}
            data-testid="add-photo-backdrop"
          />
          <div
            style={{
              position: 'fixed',
              bottom: '90px',
              left: '50%',
              transform: 'translateX(-50%)',
              backgroundColor: '#233138',
              border: '1px solid #374248',
              borderRadius: '16px',
              padding: '16px 24px',
              display: 'flex',
              alignItems: 'center',
              gap: '28px',
              boxShadow: '0 8px 32px rgba(0,0,0,0.7)',
              zIndex: 9999,
            }}
            data-testid="add-photo-actionsheet"
          >
            {onRequestCamera && (
              <button
                type="button"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '8px',
                  background: 'transparent',
                  border: 'none',
                  color: '#e9edef',
                  cursor: 'pointer',
                  padding: 0,
                }}
                onClick={() => {
                  setShowAddMenu(false);
                  onRequestCamera();
                }}
                aria-label="Camera"
              >
                <div
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: '50%',
                    backgroundColor: '#00a884',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 4px 12px rgba(0,168,132,0.3)',
                  }}
                >
                  <Camera size={26} color="#ffffff" />
                </div>
                <span style={{ fontSize: '12px', fontWeight: 500 }}>Camera</span>
              </button>
            )}
            {onRequestDocScanner && (
              <button
                type="button"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '8px',
                  background: 'transparent',
                  border: 'none',
                  color: '#e9edef',
                  cursor: 'pointer',
                  padding: 0,
                }}
                onClick={() => {
                  setShowAddMenu(false);
                  onRequestDocScanner();
                }}
                aria-label="Doc Scanner"
                data-testid="add-photo-doc-scanner-btn"
              >
                <div
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: '50%',
                    backgroundColor: '#0284c7',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 4px 12px rgba(2,132,199,0.3)',
                  }}
                >
                  <ScanLine size={26} color="#ffffff" />
                </div>
                <span style={{ fontSize: '12px', fontWeight: 500 }}>Doc Scanner</span>
              </button>
            )}
            <button
              type="button"
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '8px',
                background: 'transparent',
                border: 'none',
                color: '#e9edef',
                cursor: 'pointer',
                padding: 0,
              }}
              onClick={() => {
                setShowAddMenu(false);
                addMoreInputRef.current?.click();
              }}
              aria-label="Gallery"
            >
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: '50%',
                  backgroundColor: '#53bdeb',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 4px 12px rgba(83,189,235,0.3)',
                }}
              >
                <Image size={26} color="#ffffff" />
              </div>
              <span style={{ fontSize: '12px', fontWeight: 500 }}>Gallery</span>
            </button>
          </div>
        </>
      )}

      {/* Bottom Caption Bar */}
      {isComposing && (onSendWithCaption || onSendMultipleImages) ? (
        <div style={styles.composingBar}>
          <textarea
            ref={captionRef}
            rows={1}
            className="wa-image-caption-input wa-image-caption-input-mobile"
            data-dark-input="true"
            placeholder={imageList.length > 1 ? `Add a caption for all ${imageList.length} photos...` : "Add a caption..."}
            value={unifiedCaption}
            onChange={(e) => {
              setUnifiedCaption(e.target.value);
              handleCaptionChange(e.target.value);
            }}
            onPaste={(e) => {
              const pastedImages = extractClipboardImageFiles(e.clipboardData);
              if (pastedImages.length > 0) {
                e.preventDefault();
                appendFilesToLightbox(pastedImages);
                return;
              }
              if (onPasteText) {
                onPasteText(
                  e,
                  unifiedCaption,
                  (nextVal) => {
                    setUnifiedCaption(nextVal);
                    handleCaptionChange(nextVal);
                  },
                  captionRef
                );
              }
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey && !e.altKey && !e.ctrlKey && !e.metaKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                handleSend();
              }
            }}
            autoFocus
          />
          <button
            style={styles.sendBtn}
            onClick={handleSend}
            type="button"
            aria-label="Send photo"
          >
            <Send size={18} style={{ marginLeft: '2px' }} />
          </button>
        </div>
      ) : (
        currentCaption && (
          <div style={styles.viewCaptionBar}>
            {formatCaption ? (
              <span dangerouslySetInnerHTML={{ __html: formatCaption(currentCaption) }} />
            ) : (
              <span>{currentCaption}</span>
            )}
          </div>
        )
      )}

      {/* Embedded Native Image Editor Modal */}
      {isEditorOpen && (
        <ImageEditorModal
          isOpen={isEditorOpen}
          imageUrl={activeUrl || imageUrl}
          initialFile={activeFile || file}
          initialMode={editorMode}
          onClose={() => setIsEditorOpen(false)}
          onApply={handleEditorApply}
        />
      )}
    </div>
  );
};
