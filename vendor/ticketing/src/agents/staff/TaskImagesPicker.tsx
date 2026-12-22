import React from 'react';
import { X } from 'lucide-react';
import { resolveMediaUrl } from '@geeksman/core-ui';
import { TaskMediaActions } from './TaskMediaActions';
import './TaskAgent.css';

interface PendingFilePreview {
  id: string;
  file: File;
  previewUrl: string;
}

interface TaskImagesPickerProps {
  images: { url: string }[];
  pendingFiles: PendingFilePreview[];
  onAddFiles: (files: FileList | null) => void;
  onRemoveExisting: (url: string) => void;
  onRemovePending: (id: string) => void;
}

export const TaskImagesPicker: React.FC<TaskImagesPickerProps> = ({
  images,
  pendingFiles,
  onAddFiles,
  onRemoveExisting,
  onRemovePending,
}) => {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <span style={{ fontSize: 13, fontWeight: 700 }}>
          Task Images ({images.length + pendingFiles.length})
        </span>
        <TaskMediaActions
          onFilesAdded={(files) => {
            const dt = new DataTransfer();
            files.forEach((f) => dt.items.add(f));
            onAddFiles(dt.files);
          }}
          label="Add Images"
          testId="modal-add-images-btn"
        />
      </div>
      {(images.length > 0 || pendingFiles.length > 0) && (
        <div className="task-photo-strip">
          {images.map((im) => (
            <div key={im.url} className="task-photo-thumb-wrap">
              <img src={resolveMediaUrl(im.url)} alt="Task attachment" className="task-photo-thumb" />
              <button
                type="button"
                onClick={() => onRemoveExisting(im.url)}
                aria-label="Remove image"
                className="task-photo-remove"
              >
                <X size={11} />
              </button>
            </div>
          ))}
          {pendingFiles.map((pf) => (
            <div key={pf.id} className="task-photo-thumb-wrap">
              <img src={pf.previewUrl} alt={pf.file.name} className="task-photo-thumb" />
              <button
                type="button"
                onClick={() => onRemovePending(pf.id)}
                aria-label="Remove pending image"
                className="task-photo-remove"
              >
                <X size={11} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
