import React from 'react';
import { X, Sparkles, Plus, Trash2 } from 'lucide-react';
import { TaskFormModalProps } from './TaskFormModal.types';
import { useTaskFormModal } from './useTaskFormModal';
import { TaskImagesPicker } from './TaskImagesPicker';
import './TaskAgent.css';

export const TaskFormModalBody: React.FC<TaskFormModalProps & { mobile?: boolean }> = ({
  isOpen,
  editingTask,
  saving,
  mobile = false,
  onClose,
  onSubmit,
}) => {
  const {
    title,
    setTitle,
    description,
    setDescription,
    rawText,
    setRawText,
    items,
    images,
    pendingFiles,
    handleAddFiles,
    handleRemovePendingFile,
    handleRemoveExistingImage,
    handleParseRawText,
    handleAddEmptyItem,
    handleUpdateRow,
    handleRemoveRow,
    handleFormSubmit,
  } = useTaskFormModal(editingTask, onSubmit);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={editingTask ? 'Edit Task' : 'New Task'}
      className={`task-modal-backdrop ${mobile ? 'mobile' : ''}`}
    >
      <div className={`task-modal-card ${mobile ? 'mobile' : ''}`}>
        <div className="task-modal-header">
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>
            {editingTask ? 'Edit Task' : 'Create New Task'}
          </h3>
          <button type="button" onClick={onClose} aria-label="Close" style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleFormSubmit} style={{ padding: 18, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>Task Title / Ref #</label>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Physical / Received Stocks No.977" required className="task-input" />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>Godown / Location</label>
            <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="e.g. MAIN GODOWN [NEWENTRY]" className="task-input" />
          </div>

          {!editingTask && (
            <div className="stock-msg-loc-box">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <span style={{ fontSize: 12.5, fontWeight: 700 }}>Paste Existing Stock Message (Optional)</span>
                <button type="button" onClick={handleParseRawText} className="task-agent-primary-btn">
                  <Sparkles size={13} /> Parse Items
                </button>
              </div>
              <textarea rows={4} value={rawText} onChange={(e) => setRawText(e.target.value)} placeholder="Paste *Physcial / Received Stocks No.977* message here..." className="task-textarea" />
            </div>
          )}

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span style={{ fontSize: 13, fontWeight: 700 }}>Checklist Items ({items.length})</span>
              <button type="button" onClick={handleAddEmptyItem} className="task-agent-secondary-btn">
                <Plus size={14} /> Add Item
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {items.map((item) => (
                <div key={item.id} style={{ display: 'grid', gridTemplateColumns: '100px 1fr 74px 68px 30px', gap: 6, alignItems: 'center' }}>
                  <input type="text" value={item.location} onChange={(e) => handleUpdateRow(item.id, { location: e.target.value.toUpperCase() })} placeholder="ROOM" className="task-input-compact" />
                  <input type="text" value={item.item_name} onChange={(e) => handleUpdateRow(item.id, { item_name: e.target.value })} placeholder="Item name" className="task-input-compact" />
                  <input type="number" value={item.expected_qty} onChange={(e) => handleUpdateRow(item.id, { expected_qty: Number(e.target.value) || 0 })} placeholder="Qty" className="task-input-compact" />
                  <input type="text" value={item.unit} onChange={(e) => handleUpdateRow(item.id, { unit: e.target.value.toUpperCase() })} placeholder="UNIT" className="task-input-compact" />
                  <button type="button" onClick={() => handleRemoveRow(item.id)} aria-label="Remove item" style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <TaskImagesPicker
            images={images}
            pendingFiles={pendingFiles}
            onAddFiles={handleAddFiles}
            onRemoveExisting={handleRemoveExistingImage}
            onRemovePending={handleRemovePendingFile}
          />

          <div className="task-modal-footer">
            <button type="button" onClick={onClose} className="task-agent-secondary-btn">Cancel</button>
            <button type="submit" disabled={saving} className="task-agent-primary-btn">
              {saving ? 'Saving...' : editingTask ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

