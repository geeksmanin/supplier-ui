import React, { useState } from 'react';
import { CheckCheck } from 'lucide-react';
import { ImageLightboxModal, resolveMediaUrl } from '@geeksman/core-ui';
import { computeTaskProgress, TaskTicket } from '../hooks/useStaffTaskAgent';
import { formatTaskDateTime, resolveTaskUserName } from './TaskChatUpdateBubble';
import { parseTaskMessageWithRegistry } from '../../utils/taskMessageParserRegistry';
import { IncomingStockTaskCard } from '../../components/IncomingStockTaskCard';
import './TaskAgent.css';

interface TaskConsolidatedCardProps {
  task: TaskTicket;
  enabledParserIds?: string[];
  onOpenTask?: (id: string) => void;
}

export const TaskConsolidatedCard: React.FC<TaskConsolidatedCardProps> = ({
  task,
  enabledParserIds = [],
  onOpenTask,
}) => {
  const prog = computeTaskProgress(task);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const resolvedPhotos = (task.images || []).map((im) => resolveMediaUrl(im.url)).filter(Boolean);
  const updates = task.metadata?.updates || [];
  const lastUpdate = updates.length > 0 ? updates[updates.length - 1] : null;
  const parsedLast = lastUpdate?.text
    ? parseTaskMessageWithRegistry(lastUpdate.text, enabledParserIds)
    : null;
  const dateLabel = formatTaskDateTime(task.updated_at || task.created_at);
  const ownerLabel =
    resolveTaskUserName(task.created_by) ||
    resolveTaskUserName(task.assigned_to) ||
    'Staff';

  return (
    <div className="task-chat-card other" style={{ width: '100%', maxWidth: '94%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <span className="task-chat-card-author">{ownerLabel}</span>
        <span className={`task-badge state-${prog.colorState}`}>{prog.label}</span>
      </div>
      <div style={{ fontWeight: 700, fontSize: 13.5, color: '#111b21' }}>{task.title}</div>
      <div style={{ fontSize: 12, opacity: 0.78 }}>
        {task.metadata?.rec_at || task.description || 'MAIN GODOWN'} · {prog.total} item(s) · {prog.done} done · {updates.length} update(s)
      </div>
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
              key={url || idx}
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
      {lastUpdate && (
        <div style={{ marginTop: 4 }}>
          {parsedLast ? (
            <IncomingStockTaskCard parsed={parsedLast.result} />
          ) : (
            <div style={{ padding: '6px 8px', borderRadius: 6, background: '#f8fafc', fontSize: 12 }}>
              <strong>{lastUpdate.author || 'Staff'}:</strong> {lastUpdate.text}
            </div>
          )}
        </div>
      )}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4, gap: 8 }}>
        <button
          type="button"
          onClick={() => onOpenTask?.(task.id)}
          className="task-agent-secondary-btn"
          style={{ padding: '4px 10px', fontSize: 12 }}
        >
          Open Task Chat ({updates.length}) →
        </button>
        <div className="task-chat-card-footer">
          {dateLabel && <span>{dateLabel}</span>}
          <span className="task-saved-pill">
            <CheckCheck size={12} /> Saved
          </span>
        </div>
      </div>
    </div>
  );
};
