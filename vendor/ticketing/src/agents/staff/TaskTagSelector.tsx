import React, { useEffect, useRef, useState } from 'react';
import { Pencil, Tag } from 'lucide-react';
import { TaskTag } from '../../utils/taskTagsStore';

interface TaskTagSelectorProps {
  availableTags: TaskTag[];
  selectedTags: TaskTag[];
  onToggleTag: (tag: TaskTag) => void;
  compact?: boolean;
}

export const TaskTagSelector: React.FC<TaskTagSelectorProps> = ({
  availableTags,
  selectedTags,
  onToggleTag,
  compact = false,
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const selectedIds = new Set(selectedTags.map((t) => t.id));
  const selectedNames = new Set(selectedTags.map((t) => (t.name || '').trim().toLowerCase()).filter(Boolean));
  const matchedFromAvailable = availableTags.filter(
    (t) => selectedIds.has(t.id) || selectedNames.has((t.name || '').trim().toLowerCase())
  );
  const matchedNames = new Set(matchedFromAvailable.map((t) => (t.name || '').trim().toLowerCase()));
  const extraSelected = selectedTags.filter(
    (t) => !matchedNames.has((t.name || '').trim().toLowerCase()) && !availableTags.some((a) => a.id === t.id)
  );
  const assignedTags = [...matchedFromAvailable, ...extraSelected];

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  if (availableTags.length === 0) return null;

  return (
    <div
      ref={containerRef}
      data-testid="task-tags-bar"
      style={{ position: 'relative', display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}
    >
      <span style={{ fontSize: 11.5, fontWeight: 700, opacity: 0.7, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
        <Tag size={12} /> Tags:
      </span>
      {assignedTags.length === 0 ? (
        <span style={{ fontSize: 11.5, opacity: 0.55 }}>None</span>
      ) : (
        assignedTags.map((tag) => (
          <span
            key={tag.id}
            style={{
              padding: compact ? '2px 8px' : '3px 9px',
              borderRadius: 999,
              fontSize: compact ? 11 : 11.5,
              fontWeight: 700,
              backgroundColor: `${tag.color}18`,
              color: tag.color,
              border: `1px solid ${tag.color}55`,
            }}
          >
            {tag.name}
          </span>
        ))
      )}
      <button
        type="button"
        data-testid="task-tags-edit-btn"
        onClick={() => setOpen((v) => !v)}
        style={{
          padding: compact ? '2px 7px' : '3px 8px',
          borderRadius: 999,
          fontSize: 11,
          fontWeight: 600,
          cursor: 'pointer',
          backgroundColor: open ? '#0f172a' : 'transparent',
          color: open ? '#ffffff' : '#475569',
          border: '1px solid #cbd5e1',
          display: 'inline-flex',
          alignItems: 'center',
          gap: 3,
        }}
      >
        <Pencil size={10} /> {assignedTags.length === 0 ? 'Add Tag' : 'Edit'}
      </button>

      {open && (
        <div
          data-testid="task-tags-picker-menu"
          className="task-tag-filter-menu"
          style={{ left: 0, right: 'auto', top: 'calc(100% + 6px)' }}
        >
          {availableTags.map((tag) => {
            const isSelected =
              selectedIds.has(tag.id) || selectedNames.has((tag.name || '').trim().toLowerCase());
            return (
              <button
                key={tag.id}
                type="button"
                className={`task-tag-filter-item ${isSelected ? 'active' : ''}`}
                onClick={() => onToggleTag(tag)}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: tag.color }} />
                  <span>{tag.name}</span>
                </span>
                {isSelected && <span style={{ color: '#059669', fontWeight: 700 }}>✓</span>}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
