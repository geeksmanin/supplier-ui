import React, { useState } from 'react';
import { ImageLightboxModal, resolveMediaUrl } from '@geeksman/core-ui';
import { computeTaskProgress, TaskTicket } from '../hooks/useStaffTaskAgent';
import { formatTaskDateTime, resolveTaskOwnerLabel } from '../../utils/taskFormatting';
import type { TaskThreadSummary } from './StaffTaskAgentView.types';
import './TaskAgent.css';

interface TaskConsolidatedCardProps {
  task: TaskTicket;
  threadSummary?: TaskThreadSummary;
  onOpenTask?: (id: string) => void;
}

export const TaskConsolidatedCard: React.FC<TaskConsolidatedCardProps> = ({
  task,
  threadSummary,
  onOpenTask,
}) => {
  const prog = computeTaskProgress(task);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const resolvedPhotos = (task.images || []).map((im) => resolveMediaUrl(im.url)).filter(Boolean);
  const dateLabel = formatTaskDateTime(threadSummary?.last_message_at || task.updated_at || task.created_at);
  const ownerLabel = resolveTaskOwnerLabel(task, 'Staff');
  const lastSnippet =
    threadSummary?.last_message_snippet ||
    threadSummary?.last_message_text ||
    task.description ||
    '';

  return (
    <div className="task-chat-card other" style={{ width: '100%', maxWidth: '94%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <span className="task-chat-card-author">{ownerLabel}</span>
        <span className={`task-badge state-${prog.colorState}`}>{prog.label}</span>
      </div>
      <div className="task-consolidated-title">{task.title}</div>
      {lastSnippet && (
        <div className="task-consolidated-snippet">{lastSnippet}</div>
      )}
      {task.metadata?.tags && task.metadata.tags.length > 0 && (
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 2 }}>
          {task.metadata.tags.map((tg) => (
            <span
              key={tg.id}
              style={{
                fontSize: 10.5,
                fontWeight: 700,
                padding: '1px 7px',
                borderRadius: 999,
                backgroundColor: `${tg.color}18`,
                color: tg.color,
                border: `1px solid ${tg.color}45`,
              }}
            >
              {tg.name}
            </span>
          ))}
        </div>
      )}
      {resolvedPhotos.length > 0 && (
        <div className="task-photo-strip" style={{ marginTop: 4 }}>
          {resolvedPhotos.map((url, idx) => (
            <img
              key={url}
              src={url}
              alt={task.title}
              className="task-photo-thumb"
              style={{ cursor: 'pointer' }}
              onClick={() => setLightboxIdx(idx)}
            />
          ))}
        </div>
      )}
      <ImageLightboxModal
        isOpen={lightboxIdx !== null}
        src={lightboxIdx !== null ? resolvedPhotos[lightboxIdx] || '' : ''}
        alt={task.title}
        images={resolvedPhotos}
        initialIndex={lightboxIdx ?? 0}
        onClose={() => setLightboxIdx(null)}
      />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4, gap: 8 }}>
        <button
          type="button"
          onClick={() => onOpenTask?.(task.id)}
          className="task-agent-secondary-btn"
          style={{ padding: '4px 10px', fontSize: 12 }}
        >
          Open Group Chat →
        </button>
        <div className="task-chat-card-footer">
          {dateLabel && <span>{dateLabel}</span>}
          {Boolean(threadSummary?.unread_count && threadSummary.unread_count > 0) && (
            <span className="task-unread-pill">{threadSummary!.unread_count} new</span>
          )}
        </div>
      </div>
    </div>
  );
};
