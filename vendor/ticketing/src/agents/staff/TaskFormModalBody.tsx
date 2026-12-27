import React from 'react';
import { X } from 'lucide-react';
import { TaskFormModalProps } from './TaskFormModal.types';
import { useTaskFormModal } from './useTaskFormModal';
import { TaskImagesPicker } from './TaskImagesPicker';
import { TaskTagSelector } from './TaskTagSelector';
import './TaskAgent.css';

export const TaskFormModalBody: React.FC<TaskFormModalProps & { mobile?: boolean }> = ({
  isOpen,
  editingTask,
  saving,
  availableTags = [],
  mobile = false,
  onClose,
  onSubmit,
}) => {
  const form = useTaskFormModal(editingTask, onSubmit);
  if (!isOpen) return null;

  const modalTitle = editingTask ? 'Edit Group Brief' : 'New Group Ticket';
  const labelStyle: React.CSSProperties = { display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={modalTitle}
      className={`task-modal-backdrop ${mobile ? 'mobile' : ''}`}
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose();
        else e.stopPropagation();
      }}
    >
      <div className={`task-modal-card ${mobile ? 'mobile' : ''}`}>
        <div className="task-modal-header">
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>{modalTitle}</h3>
          <button type="button" onClick={onClose} aria-label="Close" className="task-icon-plain-btn">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={form.handleFormSubmit} style={{ padding: 18, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label htmlFor="task-brief-title-input" style={labelStyle}>Group Ticket Title</label>
            <input
              id="task-brief-title-input"
              type="text"
              value={form.title}
              onChange={(e) => form.setTitle(e.target.value)}
              placeholder="e.g. Received Stocks No.977"
              required
              className="task-input"
            />
          </div>

          <div>
            <label htmlFor="task-brief-location-input" style={labelStyle}>Godown / Location</label>
            <input
              id="task-brief-location-input"
              type="text"
              value={form.recAt}
              onChange={(e) => form.setRecAt(e.target.value)}
              placeholder="e.g. MAIN GODOWN [NEWENTRY]"
              className="task-input"
            />
          </div>

          <div>
            <label htmlFor="task-brief-description-input" style={labelStyle}>Opening Brief / Notes</label>
            <textarea
              id="task-brief-description-input"
              rows={5}
              value={form.description}
              onChange={(e) => form.setDescription(e.target.value)}
              placeholder="Paste any stock update, supplier list, table, or notes..."
              className="task-textarea"
            />
          </div>

          {availableTags.length > 0 && (
            <TaskTagSelector
              availableTags={availableTags}
              selectedTags={form.selectedTags}
              onToggleTag={form.handleToggleTag}
            />
          )}

          <TaskImagesPicker
            images={form.images}
            pendingFiles={form.pendingFiles}
            onAddFiles={form.handleAddFiles}
            onRemoveExisting={form.handleRemoveExistingImage}
            onRemovePending={form.handleRemovePendingFile}
          />

          <div className="task-modal-footer">
            <button type="button" onClick={onClose} className="task-agent-secondary-btn">Cancel</button>
            <button type="submit" disabled={saving} className="task-agent-primary-btn">
              {saving ? 'Saving...' : editingTask ? 'Save Changes' : 'Create Group Ticket'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
