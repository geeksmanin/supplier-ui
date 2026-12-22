import React, { useRef, useState } from 'react';
import { Camera, ImagePlus, ScanLine } from 'lucide-react';
import { CameraCaptureModal, DocumentScannerModal } from '@geeksman/core-ui';
import './TaskAgent.css';

interface TaskMediaActionsProps {
  onFilesAdded: (files: File[]) => void;
  label?: string;
  testId?: string;
  iconOnly?: boolean;
  className?: string;
  title?: string;
}

export const TaskMediaActions: React.FC<TaskMediaActionsProps> = ({
  onFilesAdded,
  label,
  testId,
  iconOnly = false,
  className,
  title = 'Attach Image, Camera, or Scan Doc',
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);

  return (
    <div style={{ position: 'relative', display: 'inline-flex' }}>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        style={{ display: 'none' }}
        onChange={(e) => {
          const files = e.target.files ? Array.from(e.target.files) : [];
          if (files.length > 0) onFilesAdded(files);
          e.target.value = '';
        }}
      />

      <button
        type="button"
        data-testid={testId}
        title={title}
        onClick={() => setMenuOpen((v) => !v)}
        className={className || (iconOnly ? 'task-agent-icon-btn' : 'task-agent-secondary-btn')}
      >
        <ImagePlus size={iconOnly ? 16 : 14} />
        {!iconOnly && label ? <span>{label}</span> : null}
      </button>

      {menuOpen && (
        <div
          data-testid={testId ? `${testId}-menu` : 'task-media-menu'}
          style={{
            position: 'absolute',
            bottom: '100%',
            left: 0,
            marginBottom: 6,
            minWidth: 175,
            backgroundColor: '#ffffff',
            border: '1px solid #cbd5e1',
            borderRadius: 10,
            boxShadow: '0 8px 20px rgba(15, 23, 42, 0.16)',
            padding: 6,
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
            zIndex: 1200,
          }}
        >
          <button
            type="button"
            className="task-pending-item"
            style={{ justifyContent: 'flex-start', gap: 8, fontSize: 12.5, fontWeight: 600 }}
            onClick={() => {
              setMenuOpen(false);
              fileInputRef.current?.click();
            }}
          >
            <ImagePlus size={14} color="#008069" /> Image Attachment
          </button>
          <button
            type="button"
            className="task-pending-item"
            style={{ justifyContent: 'flex-start', gap: 8, fontSize: 12.5, fontWeight: 600 }}
            onClick={() => {
              setMenuOpen(false);
              setCameraOpen(true);
            }}
          >
            <Camera size={14} color="#2563eb" /> Camera
          </button>
          <button
            type="button"
            className="task-pending-item"
            style={{ justifyContent: 'flex-start', gap: 8, fontSize: 12.5, fontWeight: 600 }}
            onClick={() => {
              setMenuOpen(false);
              setScannerOpen(true);
            }}
          >
            <ScanLine size={14} color="#ea580c" /> Scan Doc
          </button>
        </div>
      )}

      {cameraOpen && (
        <CameraCaptureModal
          isOpen={cameraOpen}
          onClose={() => setCameraOpen(false)}
          onCapture={(file) => {
            setCameraOpen(false);
            onFilesAdded([file]);
          }}
        />
      )}

      {scannerOpen && (
        <DocumentScannerModal
          isOpen={scannerOpen}
          onClose={() => setScannerOpen(false)}
          onComplete={(files) => {
            setScannerOpen(false);
            if (files.length > 0) onFilesAdded(files);
          }}
        />
      )}
    </div>
  );
};

