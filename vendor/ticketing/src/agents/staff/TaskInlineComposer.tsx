import React from 'react';
import { Send, Sparkles, X } from 'lucide-react';
import { TaskMediaActions } from './TaskMediaActions';
import { TaskTagSelector } from './TaskTagSelector';
import type { TaskTag } from '../../utils/taskTagsStore';
import './TaskAgent.css';

export interface InlinePendingPhoto {
  id: string;
  file: File;
  previewUrl: string;
}

interface TaskInlineComposerProps {
  title: string;
  onTitleChange: (v: string) => void;
  godown: string;
  onGodownChange: (v: string) => void;
  draftText: string;
  onDraftTextChange: (v: string) => void;
  photos: InlinePendingPhoto[];
  onFilesAdded: (files: File[]) => void;
  onRemovePhoto: (id: string) => void;
  availableTags?: TaskTag[];
  selectedTags?: TaskTag[];
  onToggleTag?: (tag: TaskTag) => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const TaskInlineComposer: React.FC<TaskInlineComposerProps> = ({
  title,
  onTitleChange,
  godown,
  onGodownChange,
  draftText,
  onDraftTextChange,
  photos,
  onFilesAdded,
  onRemovePhoto,
  availableTags = [],
  selectedTags = [],
  onToggleTag,
  onClose,
  onSubmit,
}) => {
  const canSubmit =
    draftText.trim().length > 0 || title.trim().length > 0 || photos.length > 0;

  return (
    <form
      onSubmit={onSubmit}
      data-testid="inline-task-composer"
      className="task-pending-panel task-inline-composer-shell"
    >
      <div className="task-inline-composer-header">
        <span className="task-inline-composer-title">
          <Sparkles size={14} /> New Group Ticket
        </span>
        <button type="button" onClick={onClose} aria-label="Close composer" className="task-icon-plain-btn">
          <X size={15} />
        </button>
      </div>
      <div className="task-inline-composer-fields">
        <div className="task-inline-composer-row">
          <input
            type="text"
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder="Group Title (optional — auto-derived from 1st line)"
            className="task-input-compact"
            style={{ flex: 1, minWidth: 180 }}
          />
          <input
            type="text"
            value={godown}
            onChange={(e) => onGodownChange(e.target.value)}
            placeholder="Location / Godown (optional)"
            className="task-input-compact"
            style={{ width: 170 }}
          />
        </div>
        <textarea
          rows={4}
          value={draftText}
          onChange={(e) => onDraftTextChange(e.target.value)}
          placeholder="Paste any stock update, supplier list, table, or notes..."
          className="task-textarea"
        />
        {photos.length > 0 && (
          <div data-testid="inline-photos-preview-strip" className="task-photo-strip">
            {photos.map((pf) => (
              <div key={pf.id} className="task-photo-thumb-wrap">
                <img src={pf.previewUrl} alt={pf.file.name} className="task-photo-thumb" />
                <button
                  type="button"
                  onClick={() => onRemovePhoto(pf.id)}
                  aria-label={`Remove photo ${pf.file.name}`}
                  className="task-photo-remove"
                >
                  <X size={11} />
                </button>
              </div>
            ))}
          </div>
        )}
        {onToggleTag && availableTags.length > 0 && (
          <TaskTagSelector
            availableTags={availableTags}
            selectedTags={selectedTags}
            onToggleTag={onToggleTag}
            compact={true}
          />
        )}
        <div className="task-inline-composer-footer">
          <TaskMediaActions
            onFilesAdded={onFilesAdded}
            label={`Add Images (${photos.length})`}
            testId="inline-add-images-btn"
          />
          <button type="submit" disabled={!canSubmit} className="task-agent-primary-btn">
            <Send size={13} /> Create Group Ticket
          </button>
        </div>
      </div>
    </form>
  );
};
