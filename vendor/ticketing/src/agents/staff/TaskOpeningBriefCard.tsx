import React, { useState } from 'react';
import { ChevronDown, ChevronUp, CornerUpLeft, Loader2, MapPin } from 'lucide-react';
import { ImageLightboxModal, resolveMediaUrl } from '@geeksman/core-ui';
import { computeTaskProgress, TaskSaveStatus, TaskTicket } from '../hooks/useStaffTaskAgent';
import { formatTaskDateTime, resolveTaskOwnerLabel } from '../../utils/taskFormatting';
import { TaskTagSelector } from './TaskTagSelector';
import type { TaskTag } from '../../utils/taskTagsStore';
import './TaskAgent.css';

interface TaskOpeningBriefCardProps {
  task: TaskTicket;
  saveStatus?: TaskSaveStatus;
  availableTags?: TaskTag[];
  onToggleTaskTag?: (task: TaskTicket, tag: TaskTag) => void;
  onReplyToTask?: () => void;
}

export const TaskOpeningBriefCard: React.FC<TaskOpeningBriefCardProps> = ({
  task,
  saveStatus = 'idle',
  availableTags = [],
  onToggleTaskTag,
  onReplyToTask,
}) => {
  const [expanded, setExpanded] = useState(true);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const prog = computeTaskProgress(task);
  const creatorName = resolveTaskOwnerLabel(task, 'Staff');
  const createdLabel = formatTaskDateTime(task.created_at);
  const locationLabel = task.metadata?.rec_at?.trim() || '';
  const briefBody = (task.description || '').trim();
  const photos = (task.images || [])
    .map((im) => resolveMediaUrl(im?.url || ''))
    .filter(Boolean);

  return (
    <div data-testid="task-opening-brief-card" className="task-opening-brief-card">
      <div className="task-opening-brief-header">
        <button
          type="button"
          data-testid="task-brief-toggle"
          aria-expanded={expanded}
          onClick={() => setExpanded((v) => !v)}
          className="task-opening-brief-toggle-btn"
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <span className="task-opening-brief-title">{task.title}</span>
            <span className={`task-badge state-${prog.colorState}`}>{prog.label}</span>
            {locationLabel && (
              <span className="task-opening-brief-loc">
                <MapPin size={11} /> {locationLabel}
              </span>
            )}
            {saveStatus === 'saving' && (
              <span className="task-opening-brief-saving">
                <Loader2 size={11} className="animate-spin" /> Saving...
              </span>
            )}
          </div>
          <div className="task-opening-brief-meta">
            Opened by {creatorName}
            {createdLabel ? ` • ${createdLabel}` : ''}
            {task.metadata?.verified_by ? ` • Checked by ${task.metadata.verified_by}` : ''}
          </div>
        </button>
        <div className="task-opening-brief-actions">
          {onReplyToTask && (
            <button
              type="button"
              data-testid="task-brief-reply-btn"
              onClick={onReplyToTask}
              className="task-opening-brief-reply-btn"
              title="Reply to this task"
              aria-label="Reply to task"
            >
              <CornerUpLeft size={13} />
              <span>Reply</span>
            </button>
          )}
          <button
            type="button"
            aria-label={expanded ? 'Collapse brief' : 'Expand brief'}
            onClick={() => setExpanded((v) => !v)}
            className="task-opening-brief-chevron"
          >
            {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="task-opening-brief-body">
          {briefBody && (
            <div className="task-opening-brief-text">{briefBody}</div>
          )}

          {photos.length > 0 && (
            <div className="task-photo-strip">
              {photos.map((url, idx) => (
                <button
                  key={`${url}-${idx}`}
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  aria-label={`Open attachment ${idx + 1}`}
                  style={{ border: 'none', padding: 0, background: 'none', cursor: 'pointer' }}
                >
                  <img src={url} alt={task.title} className="task-photo-thumb" />
                </button>
              ))}
            </div>
          )}

          {availableTags.length > 0 && onToggleTaskTag && (
            <TaskTagSelector
              availableTags={availableTags}
              selectedTags={task.metadata?.tags || []}
              onToggleTag={(tg) => onToggleTaskTag(task, tg)}
              compact={true}
            />
          )}
        </div>
      )}

      <ImageLightboxModal
        isOpen={lightboxIdx !== null}
        src={lightboxIdx !== null ? photos[lightboxIdx] || '' : ''}
        alt={task.title}
        images={photos}
        initialIndex={lightboxIdx ?? 0}
        onClose={() => setLightboxIdx(null)}
      />
    </div>
  );
};
