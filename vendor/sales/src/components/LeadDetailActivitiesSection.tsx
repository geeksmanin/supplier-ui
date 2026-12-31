import React from 'react';
import { Button, Input } from '@geeksman/core-ui';
import { CRMTask, CommunicationLog } from './LeadDetail.types';
import { leadDetailStyles as s } from './LeadDetail.styles';

interface LeadDetailActivitiesSectionProps {
  tasks: CRMTask[];
  logs: CommunicationLog[];
  taskTitle: string;
  setTaskTitle: (v: string) => void;
  taskDueDate: string;
  setTaskDueDate: (v: string) => void;
  savingTask: boolean;
  onAddTask: (e: React.FormEvent) => void;
  onToggleTaskStatus: (t: CRMTask) => void;
}

export const LeadDetailActivitiesSection: React.FC<LeadDetailActivitiesSectionProps> = ({
  tasks,
  logs,
  taskTitle,
  setTaskTitle,
  taskDueDate,
  setTaskDueDate,
  savingTask,
  onAddTask,
  onToggleTaskStatus,
}) => (
  <>
    {/* Follow-up Tasks */}
    <div style={s.card}>
      <h3 style={s.cardTitle}>
        ✅ Follow-up Tasks ({tasks.filter(t => t.status !== 'COMPLETED').length})
      </h3>

      <form onSubmit={onAddTask} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        <Input
          value={taskTitle}
          onChange={e => setTaskTitle(e.target.value)}
          placeholder="e.g. Call client regarding proposal"
        />
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Input
            type="date"
            value={taskDueDate}
            onChange={e => setTaskDueDate(e.target.value)}
          />
          <Button type="submit" variant="secondary" disabled={savingTask || !taskTitle.trim()} style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem' }}>
            + Add Task
          </Button>
        </div>
      </form>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.5rem' }}>
        {tasks.length === 0 ? (
          <div style={s.emptyHint}>No follow-up tasks registered.</div>
        ) : (
          tasks.map(t => (
            <div
              key={t.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.5rem 0.75rem',
                borderRadius: '6px',
                backgroundColor: t.status === 'COMPLETED' ? '#f8fafc' : '#ffffff',
                border: '1px solid #e2e8f0',
                fontSize: '0.8rem',
              }}
            >
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', flex: 1 }}>
                <input
                  type="checkbox"
                  checked={t.status === 'COMPLETED'}
                  onChange={() => onToggleTaskStatus(t)}
                />
                <span style={{ textDecoration: t.status === 'COMPLETED' ? 'line-through' : 'none', color: t.status === 'COMPLETED' ? '#94a3b8' : '#0f172a' }}>
                  {t.title}
                </span>
              </label>
              {t.due_date && (
                <span style={{ fontSize: '0.7rem', color: '#64748b' }}>
                  {new Date(t.due_date).toLocaleDateString()}
                </span>
              )}
            </div>
          ))
        )}
      </div>
    </div>

    {/* Communication Timeline */}
    <div style={s.card}>
      <h3 style={s.cardTitle}>📜 Activity History</h3>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '400px', overflowY: 'auto' }}>
        {logs.length === 0 ? (
          <div style={s.emptyHint}>No activity logs recorded yet.</div>
        ) : (
          logs.map(l => (
            <div
              key={l.id}
              style={{
                padding: '0.625rem 0.75rem',
                borderRadius: '8px',
                backgroundColor: '#f8fafc',
                borderLeft: `3px solid ${l.type === 'Call' ? '#3b82f6' : l.type === 'Meeting' ? '#8b5cf6' : l.type === 'Email' ? '#f59e0b' : '#10b981'}`,
                fontSize: '0.8rem',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                <span style={{ fontWeight: 700, color: '#0f172a' }}>{l.type}</span>
                <span style={{ fontSize: '0.7rem', color: '#64748b' }}>
                  {l.created_at ? new Date(l.created_at).toLocaleString() : ''}
                </span>
              </div>
              <div style={{ color: '#334155', lineHeight: 1.4 }}>{l.message}</div>
            </div>
          ))
        )}
      </div>
    </div>
  </>
);
