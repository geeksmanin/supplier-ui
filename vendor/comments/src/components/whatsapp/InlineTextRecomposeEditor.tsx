import React, { useState, useRef, useEffect } from 'react';
import { Maximize2, Minimize2, Send, Type, Camera, Image, X, Plus } from 'lucide-react';
import { CameraCaptureModal } from '@geeksman/core-ui';
import { WhatsAppRichInput } from './WhatsAppRichInput';
import { WhatsAppFormattingToolbar, applyFormattingToEditor } from './WhatsAppFormattingToolbar';
import { uploadMediaFile } from '../../utils/uploadUtils';
import { recomposeStyles } from './InlineTextRecomposeEditor.styles';

interface RecomposePhotoItem {
  id: string;
  url: string;
  file?: File;
}

interface InlineTextRecomposeEditorProps {
  initialContent: string;
  isSelf?: boolean;
  onSend: (updatedText: string, photos?: string[]) => void;
  onCancel?: () => void;
}

export const InlineTextRecomposeEditor: React.FC<InlineTextRecomposeEditorProps> = ({
  initialContent,
  onSend,
  onCancel
}) => {
  const [text, setText] = useState(initialContent);
  const [isExpanded, setIsExpanded] = useState(false);
  const [manualToolbarOpen, setManualToolbarOpen] = useState(true);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [pendingPhotos, setPendingPhotos] = useState<RecomposePhotoItem[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const editorRef = useRef<HTMLDivElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      containerRef.current?.scrollIntoView({ block: 'nearest', behavior: 'auto' });
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  const isToolbarVisible = manualToolbarOpen;

  const handleAddPhotosFromFiles = (files: File[]) => {
    if (!files || files.length === 0) return;
    const newItems: RecomposePhotoItem[] = files.map((f, idx) => ({
      id: `rec-photo-${Date.now()}-${idx}`,
      url: URL.createObjectURL(f),
      file: f,
    }));
    setPendingPhotos((prev) => [...prev, ...newItems]);
  };

  const handleRemovePhoto = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setPendingPhotos((prev) => prev.filter((p) => p.id !== id));
  };

  const handleSaveAndRepost = async () => {
    const trimmed = text.trim();
    if (!trimmed && pendingPhotos.length === 0) return;

    if (pendingPhotos.length > 0) {
      setIsUploading(true);
      try {
        const uploadPromises = pendingPhotos.map(async (p) => {
          if (p.file) {
            try {
              const uploaded = await uploadMediaFile(p.file, 'samwad');
              return uploaded || p.url;
            } catch (err) {
              console.warn('Recompose upload fallback to object URL:', err);
              return p.url;
            }
          }
          return p.url;
        });

        const uploadedUrls = await Promise.all(uploadPromises);
        setIsUploading(false);
        onSend(trimmed, uploadedUrls);
      } catch (err) {
        setIsUploading(false);
        console.error('Failed to upload recompose photos:', err);
        onSend(trimmed, pendingPhotos.map((p) => p.url));
      }
    } else {
      onSend(trimmed);
    }
  };

  return (
    <div
      ref={containerRef}
      onClick={(e) => e.stopPropagation()}
      onDoubleClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
      onTouchMove={(e) => e.stopPropagation()}
      onTouchEnd={(e) => e.stopPropagation()}
      onContextMenu={(e) => e.stopPropagation()}
      style={recomposeStyles.container}
    >
      {/* Hidden File Input for Gallery / Multi-Photo Selection */}
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        multiple
        style={{ display: 'none' }}
        onChange={(e) => {
          const files = Array.from(e.target.files || []);
          handleAddPhotosFromFiles(files);
          e.target.value = '';
        }}
        data-testid="recompose-gallery-input"
      />

      {/* Editor Header */}
      <div style={recomposeStyles.header}>
        <span style={recomposeStyles.headerTitle}>
          ✏️ Edit &amp; Recompose
        </span>
        <div style={recomposeStyles.headerActions}>
          {/* Camera Button to take multiple pics inside recompose */}
          <button
            type="button"
            onClick={() => setIsCameraOpen(true)}
            style={{ ...recomposeStyles.headerBtnBase, color: 'var(--color-primary-dark, #008069)' }}
            title="Take Photo with Camera"
            aria-label="Camera"
            data-testid="recompose-camera-btn"
          >
            <Camera size={14} />
            <span>Camera</span>
          </button>

          {/* Add Photos Button */}
          <button
            type="button"
            onClick={() => galleryInputRef.current?.click()}
            style={{ ...recomposeStyles.headerBtnBase, color: 'var(--color-icon-secondary, #667781)' }}
            title="Attach Photos"
            aria-label="Attach Photos"
            data-testid="recompose-photos-btn"
          >
            <Image size={14} />
            <span>Photos</span>
          </button>

          {/* Format Toolbar Toggle */}
          <button
            type="button"
            onClick={() => {
              setManualToolbarOpen((prev) => !prev);
              editorRef.current?.focus();
            }}
            style={{
              ...recomposeStyles.headerBtnBase,
              background: manualToolbarOpen ? 'rgba(0, 128, 105, 0.15)' : 'none',
              color: manualToolbarOpen ? 'var(--color-primary-dark, #008069)' : 'var(--color-icon-secondary, #667781)'
            }}
            title="Formatting & Clipboard"
            aria-label="Formatting & Clipboard"
          >
            <Type size={14} />
            <span>Format</span>
          </button>

          {/* Expand / Collapse */}
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            style={{
              ...recomposeStyles.headerBtnBase,
              background: isExpanded ? 'rgba(0, 128, 105, 0.12)' : 'none',
              border: isExpanded ? '1px solid rgba(0, 128, 105, 0.25)' : 'none',
              borderRadius: '12px',
              padding: '2px 8px',
              color: isExpanded ? 'var(--color-primary-dark, #008069)' : 'var(--color-icon-secondary, #667781)'
            }}
            title={isExpanded ? 'Collapse' : 'Expand full height'}
            aria-label={isExpanded ? 'Collapse' : 'Expand full height'}
          >
            {isExpanded ? <Minimize2 size={12} /> : <Maximize2 size={12} />}
            <span>{isExpanded ? 'Collapse' : 'Expand'}</span>
          </button>
        </div>
      </div>

      {/* Formatting & Clipboard Toolbar */}
      {isToolbarVisible && (
        <div style={recomposeStyles.toolbarWrapper}>
          <WhatsAppFormattingToolbar
            isOpen={isToolbarVisible}
            showClipboardActions={true}
            editorRef={editorRef}
            onApplyFormat={(type) => {
              applyFormattingToEditor(type, editorRef.current, setText);
            }}
            onToggleExpand={() => setIsExpanded((prev) => !prev)}
            isExpanded={isExpanded}
            style={recomposeStyles.toolbar}
          />
        </div>
      )}

      {/* Recompose Attached Photos Carousel Strip */}
      {pendingPhotos.length > 0 && (
        <div style={recomposeStyles.photosStrip} data-testid="recompose-pending-photos-strip">
          {pendingPhotos.map((photo, idx) => (
            <div key={photo.id} style={recomposeStyles.photoThumb}>
              <img
                src={photo.url}
                alt={`Photo ${idx + 1}`}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <button
                type="button"
                onClick={(e) => handleRemovePhoto(photo.id, e)}
                style={recomposeStyles.photoRemoveBtn}
                title="Remove photo"
                aria-label="Remove photo"
              >
                <X size={10} />
              </button>
            </div>
          ))}

          {/* Plus button to add more photos */}
          <button
            type="button"
            onClick={() => galleryInputRef.current?.click()}
            style={recomposeStyles.addPhotoBtn}
            title="Add more photos"
            aria-label="Add more photos"
          >
            <Plus size={20} color="var(--color-text-muted, #64748B)" />
          </button>
        </div>
      )}

      {/* Editor Body */}
      <div style={{ padding: '6px 8px' }}>
        <WhatsAppRichInput
          ref={editorRef}
          value={text}
          onChange={setText}
          showFloatingPaste={!isToolbarVisible}
          isExpanded={isExpanded}
          autoFocus={true}
          style={{
            minHeight: isExpanded ? '240px' : '90px',
            maxHeight: isExpanded ? '60vh' : '220px',
            overflowY: 'auto'
          }}
        />
      </div>

      {/* Editor Footer Actions */}
      <div style={recomposeStyles.footer}>
        <span style={{ fontSize: '11px', color: 'var(--color-text-muted, #64748B)' }}>
          {pendingPhotos.length > 0 ? `📸 ${pendingPhotos.length} photo${pendingPhotos.length > 1 ? 's' : ''} attached` : ''}
        </span>
        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
          <button
            type="button"
            onClick={onCancel}
            disabled={isUploading}
            style={{ ...recomposeStyles.cancelBtn, cursor: isUploading ? 'not-allowed' : 'pointer' }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSaveAndRepost}
            disabled={(!text.trim() && pendingPhotos.length === 0) || isUploading}
            style={{
              ...recomposeStyles.saveBtnBase,
              backgroundColor: (!text.trim() && pendingPhotos.length === 0) || isUploading ? 'var(--color-text-muted, #94A3B8)' : 'var(--color-primary-dark, #008069)',
              cursor: (!text.trim() && pendingPhotos.length === 0) || isUploading ? 'not-allowed' : 'pointer',
            }}
          >
            <Send size={12} />
            <span>{isUploading ? 'Uploading...' : 'Save & Repost'}</span>
          </button>
        </div>
      </div>

      {/* Camera Capture Modal when Camera option is tapped inside Recompose */}
      {isCameraOpen && (
        <CameraCaptureModal
          isOpen={isCameraOpen}
          enableEditor={false}
          onClose={() => setIsCameraOpen(false)}
          onCapture={(file) => {
            setIsCameraOpen(false);
            handleAddPhotosFromFiles([file]);
          }}
        />
      )}
    </div>
  );
};
