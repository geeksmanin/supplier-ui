import React, { useState, useRef } from 'react';
import { Maximize2, Minimize2, Send, Type, Camera, Image, X, Plus } from 'lucide-react';
import { CameraCaptureModal } from '@geeksman/core-ui';
import { WhatsAppRichInput } from './WhatsAppRichInput';
import { WhatsAppFormattingToolbar, applyFormattingToEditor } from './WhatsAppFormattingToolbar';
import { uploadMediaFile } from '../../utils/uploadUtils';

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
  const [manualToolbarOpen, setManualToolbarOpen] = useState(false);
  const [hasTextSelection, setHasTextSelection] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [pendingPhotos, setPendingPhotos] = useState<RecomposePhotoItem[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const editorRef = useRef<HTMLDivElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);

  const isToolbarVisible = manualToolbarOpen || hasTextSelection;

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
      onClick={(e) => e.stopPropagation()}
      onDoubleClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
      onTouchMove={(e) => e.stopPropagation()}
      onTouchEnd={(e) => e.stopPropagation()}
      onContextMenu={(e) => e.stopPropagation()}
      style={{
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        margin: '6px 0',
        backgroundColor: '#FFFFFF',
        borderRadius: '10px',
        border: '1.5px solid #00a884',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
        overflow: 'visible',
        boxSizing: 'border-box'
      }}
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
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          padding: '6px 8px',
          gap: '6px',
          backgroundColor: '#F0F2F5',
          borderBottom: '1px solid #E9EDEF'
        }}
      >
        <span style={{ fontSize: '12px', fontWeight: 600, color: '#008069', whiteSpace: 'nowrap', flexShrink: 0 }}>
          ✏️ Edit &amp; Recompose
        </span>
        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '4px', flexShrink: 0 }}>
          {/* Camera Button to take multiple pics inside recompose */}
          <button
            type="button"
            onClick={() => setIsCameraOpen(true)}
            style={{
              background: 'none',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              padding: '3px 6px',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '11px',
              fontWeight: 600,
              whiteSpace: 'nowrap',
              color: '#008069'
            }}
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
            style={{
              background: 'none',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              padding: '3px 6px',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '11px',
              fontWeight: 600,
              whiteSpace: 'nowrap',
              color: '#667781'
            }}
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
              background: manualToolbarOpen ? 'rgba(0, 128, 105, 0.15)' : 'none',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              padding: '3px 6px',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '11px',
              fontWeight: 600,
              whiteSpace: 'nowrap',
              color: manualToolbarOpen ? '#008069' : '#667781'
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
              background: isExpanded ? 'rgba(0, 128, 105, 0.12)' : 'none',
              border: isExpanded ? '1px solid rgba(0, 128, 105, 0.25)' : 'none',
              borderRadius: '12px',
              cursor: 'pointer',
              padding: '2px 8px',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '11px',
              fontWeight: 600,
              whiteSpace: 'nowrap',
              color: isExpanded ? '#008069' : '#667781'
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
        <div style={{ padding: '4px 8px 0 8px', position: 'relative' }}>
          <WhatsAppFormattingToolbar
            isOpen={isToolbarVisible}
            showClipboardActions={true}
            editorRef={editorRef}
            onApplyFormat={(type) => {
              applyFormattingToEditor(type, editorRef.current, setText);
            }}
            onToggleExpand={() => setIsExpanded((prev) => !prev)}
            isExpanded={isExpanded}
            style={{
              position: 'relative',
              margin: '2px 0',
              width: '100%',
              boxSizing: 'border-box'
            }}
          />
        </div>
      )}

      {/* Recompose Attached Photos Carousel Strip */}
      {pendingPhotos.length > 0 && (
        <div
          style={{
            padding: '6px 8px',
            backgroundColor: '#F8FAFC',
            borderBottom: '1px solid #E9EDEF',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            overflowX: 'auto',
          }}
          data-testid="recompose-pending-photos-strip"
        >
          {pendingPhotos.map((photo, idx) => (
            <div
              key={photo.id}
              style={{
                position: 'relative',
                width: 48,
                height: 48,
                borderRadius: 6,
                overflow: 'hidden',
                flexShrink: 0,
                border: '1.5px solid #00a884',
              }}
            >
              <img
                src={photo.url}
                alt={`Photo ${idx + 1}`}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <button
                type="button"
                onClick={(e) => handleRemovePhoto(photo.id, e)}
                style={{
                  position: 'absolute',
                  top: 2,
                  right: 2,
                  width: 16,
                  height: 16,
                  borderRadius: '50%',
                  backgroundColor: 'rgba(0, 0, 0, 0.7)',
                  color: '#ffffff',
                  border: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  padding: 0,
                }}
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
            style={{
              width: 48,
              height: 48,
              borderRadius: 6,
              backgroundColor: '#FFFFFF',
              border: '1px dashed #CBD5E1',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0,
              padding: 0,
            }}
            title="Add more photos"
            aria-label="Add more photos"
          >
            <Plus size={20} color="#64748B" />
          </button>
        </div>
      )}

      {/* Editor Body */}
      <div style={{ padding: '6px 8px' }}>
        <WhatsAppRichInput
          ref={editorRef}
          value={text}
          onChange={setText}
          onSelectionChange={setHasTextSelection}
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
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '8px',
          padding: '6px 10px',
          backgroundColor: '#F8FAFC',
          borderTop: '1px solid #E9EDEF'
        }}
      >
        <span style={{ fontSize: '11px', color: '#64748B' }}>
          {pendingPhotos.length > 0 ? `📸 ${pendingPhotos.length} photo${pendingPhotos.length > 1 ? 's' : ''} attached` : ''}
        </span>
        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
          <button
            type="button"
            onClick={onCancel}
            disabled={isUploading}
            style={{
              background: 'none',
              border: '1px solid #CBD5E1',
              borderRadius: '6px',
              padding: '5px 12px',
              fontSize: '12px',
              fontWeight: 500,
              color: '#64748B',
              cursor: isUploading ? 'not-allowed' : 'pointer'
            }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSaveAndRepost}
            disabled={(!text.trim() && pendingPhotos.length === 0) || isUploading}
            style={{
              backgroundColor: (!text.trim() && pendingPhotos.length === 0) || isUploading ? '#94A3B8' : '#008069',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '6px',
              padding: '5px 14px',
              fontSize: '12px',
              fontWeight: 600,
              cursor: (!text.trim() && pendingPhotos.length === 0) || isUploading ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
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
