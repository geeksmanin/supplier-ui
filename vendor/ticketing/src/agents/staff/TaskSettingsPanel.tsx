import React, { useState } from 'react';
import { Plus, Tag, Trash2 } from 'lucide-react';
import { TASK_TAG_COLOR_PALETTE, TaskTag } from '../../utils/taskTagsStore';
import { TaskMessageParserPlugin } from '../../utils/taskMessageParserRegistry';
import './TaskAgent.css';

interface TaskSettingsPanelProps {
  registeredParsers: TaskMessageParserPlugin[];
  enabledParserIds: string[];
  onToggleParser?: (id: string) => void;
  availableTags: TaskTag[];
  onCreateTag: (name: string, color: string) => void;
  onUpdateTagColor: (id: string, color: string) => void;
  onDeleteTag: (id: string) => void;
}

export const TaskSettingsPanel: React.FC<TaskSettingsPanelProps> = ({
  registeredParsers,
  enabledParserIds,
  onToggleParser,
  availableTags,
  onCreateTag,
  onUpdateTagColor,
  onDeleteTag,
}) => {
  const [newTagName, setNewTagName] = useState('');
  const [newTagColor, setNewTagColor] = useState(TASK_TAG_COLOR_PALETTE[0]);
  const [editingColorTagId, setEditingColorTagId] = useState<string | null>(null);

  const handleAddTag = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTagName.trim()) return;
    onCreateTag(newTagName.trim(), newTagColor);
    setNewTagName('');
  };

  return (
    <div
      data-testid="task-settings-panel"
      style={{
        padding: '10px 14px',
        backgroundColor: '#ffffff',
        borderBottom: '1px solid #e2e8f0',
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
      }}
    >
      {registeredParsers.length > 0 && (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontSize: 11.5, fontWeight: 700, opacity: 0.7 }}>Parsers:</span>
          {registeredParsers.map((p) => {
            const isOn = enabledParserIds.includes(p.id);
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onToggleParser?.(p.id)}
                title={p.description}
                className={`task-agent-pill ${isOn ? 'active' : ''}`}
              >
                {isOn ? '✓ ' : ''}{p.name}
              </button>
            );
          })}
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 700 }}>
          <Tag size={13} color="#ea580c" /> Group Tags &amp; Colors ({availableTags.length})
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {availableTags.map((tag) => (
            <div
              key={tag.id}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: '3px 8px',
                borderRadius: 999,
                backgroundColor: `${tag.color}18`,
                border: `1px solid ${tag.color}55`,
                color: tag.color,
                fontSize: 11.5,
                fontWeight: 700,
              }}
            >
              <button
                type="button"
                title="Change tag color"
                onClick={() => setEditingColorTagId(editingColorTagId === tag.id ? null : tag.id)}
                style={{
                  width: 11,
                  height: 11,
                  borderRadius: '50%',
                  backgroundColor: tag.color,
                  border: '1px solid rgba(0,0,0,0.15)',
                  cursor: 'pointer',
                  padding: 0,
                }}
              />
              <span>{tag.name}</span>
              <button
                type="button"
                aria-label={`Delete tag ${tag.name}`}
                onClick={() => onDeleteTag(tag.id)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, color: 'inherit', display: 'flex' }}
              >
                <Trash2 size={11} />
              </button>
            </div>
          ))}
        </div>

        {editingColorTagId && (
          <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
            <span style={{ fontSize: 11, opacity: 0.7 }}>Pick color:</span>
            {TASK_TAG_COLOR_PALETTE.map((c) => (
              <button
                key={c}
                type="button"
                aria-label={`Color ${c}`}
                onClick={() => {
                  onUpdateTagColor(editingColorTagId, c);
                  setEditingColorTagId(null);
                }}
                style={{
                  width: 18,
                  height: 18,
                  borderRadius: '50%',
                  backgroundColor: c,
                  border: '2px solid #ffffff',
                  boxShadow: '0 0 0 1px #cbd5e1',
                  cursor: 'pointer',
                }}
              />
            ))}
          </div>
        )}

        <form onSubmit={handleAddTag} style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
          <input
            type="text"
            value={newTagName}
            onChange={(e) => setNewTagName(e.target.value)}
            placeholder="New group tag (e.g. DISPATCH)"
            className="task-input-compact"
            style={{ flex: 1, minWidth: 160 }}
          />
          <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
            {TASK_TAG_COLOR_PALETTE.slice(0, 6).map((c) => (
              <button
                key={c}
                type="button"
                aria-label={`New tag color ${c}`}
                onClick={() => setNewTagColor(c)}
                style={{
                  width: 16,
                  height: 16,
                  borderRadius: '50%',
                  backgroundColor: c,
                  border: newTagColor === c ? '2px solid #0f172a' : '1px solid #cbd5e1',
                  cursor: 'pointer',
                  padding: 0,
                }}
              />
            ))}
          </div>
          <button type="submit" data-testid="add-tag-btn" className="task-agent-primary-btn" style={{ padding: '6px 10px', fontSize: 12 }}>
            <Plus size={13} /> Add Tag
          </button>
        </form>
      </div>
    </div>
  );
};
