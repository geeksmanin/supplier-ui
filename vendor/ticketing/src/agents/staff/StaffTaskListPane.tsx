import React, { useMemo, useState } from 'react';
import { Search, RefreshCw, X, Pin, Filter } from 'lucide-react';
import { computeTaskProgress, TaskTicket, TaskFilterKey } from '../hooks/useStaffTaskAgent';
import { resolveTaskUserName } from './TaskChatUpdateBubble';
import type { TaskMessageParserPlugin } from '../../utils/taskMessageParserRegistry';
import type { TaskTag } from '../../utils/taskTagsStore';
import './TaskAgent.css';

interface StaffTaskListPaneProps {
  leftHeader?: React.ReactNode;
  hiddenMobile: boolean;
  search: string;
  onSearchChange: (v: string) => void;
  statusFilter: TaskFilterKey;
  onStatusFilterChange: (k: TaskFilterKey) => void;
  loading: boolean;
  allTasks?: TaskTicket[];
  filteredTasks: TaskTicket[];
  selectedTaskId: string | null;
  onRefresh: () => void;
  onOpenNewModal: () => void;
  onSelectTask: (id: string | null) => void;
  registeredParsers?: TaskMessageParserPlugin[];
  enabledParserIds?: string[];
  onToggleParser?: (id: string) => void;
  availableTags?: TaskTag[];
  selectedTagFilter?: string | null;
  onSelectTagFilter?: (tagId: string | null) => void;
}

const formatShortTaskDate = (iso?: string): string => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(undefined, {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const FILTER_PILLS: { key: TaskFilterKey; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'open', label: 'Open' },
  { key: 'in_progress', label: 'Working' },
  { key: 'short', label: 'Short' },
  { key: 'done', label: 'Done' },
  { key: 'checked', label: 'Checked' },
];

export const StaffTaskListPane: React.FC<StaffTaskListPaneProps> = ({
  leftHeader,
  hiddenMobile,
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  loading,
  allTasks,
  filteredTasks,
  selectedTaskId,
  onRefresh,
  onOpenNewModal,
  onSelectTask,
  availableTags = [],
  selectedTagFilter = null,
  onSelectTagFilter,
}) => {
  const [tagMenuOpen, setTagMenuOpen] = useState(false);
  const { todayCount, pendingCount } = useMemo(() => {
    const source = allTasks || filteredTasks;
    const todayIso = new Date().toISOString().slice(0, 10);
    let today = 0;
    let pending = 0;
    source.forEach((t) => {
      const prog = computeTaskProgress(t);
      if (prog.colorState !== 'teal' && prog.colorState !== 'emerald') {
        pending += 1;
      }
      if ((t.created_at || '').slice(0, 10) === todayIso) {
        today += 1;
      }
    });
    return { todayCount: today, pendingCount: pending };
  }, [allTasks, filteredTasks]);

  return (
  <div className={`task-agent-left-pane ${hiddenMobile ? 'hidden-mobile' : ''}`}>
    {leftHeader}

    <div className="task-agent-toolbar">
      <div className="task-agent-search-box">
        <Search size={15} />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search tasks, ref #, room, item..."
          className="task-agent-search-input"
        />
        {search && (
          <button type="button" onClick={() => onSearchChange('')} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
            <X size={14} />
          </button>
        )}
      </div>
      {availableTags.length > 0 && (
        <div style={{ position: 'relative' }}>
          <button
            type="button"
            data-testid="task-tag-filter-btn"
            onClick={() => setTagMenuOpen((v) => !v)}
            title="Filter by Tag"
            className={`task-agent-icon-btn ${selectedTagFilter ? 'active' : ''}`}
            style={{
              borderColor: selectedTagFilter ? '#ea580c' : undefined,
              color: selectedTagFilter ? '#ea580c' : undefined,
            }}
          >
            <Filter size={15} />
          </button>
          {tagMenuOpen && (
            <div data-testid="task-tag-filter-menu" className="task-tag-filter-menu">
              <button
                type="button"
                className={`task-tag-filter-item ${!selectedTagFilter ? 'active' : ''}`}
                onClick={() => {
                  onSelectTagFilter?.(null);
                  setTagMenuOpen(false);
                }}
              >
                <span>All Tags</span>
                {!selectedTagFilter && <span>✓</span>}
              </button>
              {availableTags.map((tg) => {
                const active = selectedTagFilter === tg.id;
                return (
                  <button
                    key={tg.id}
                    type="button"
                    className={`task-tag-filter-item ${active ? 'active' : ''}`}
                    onClick={() => {
                      onSelectTagFilter?.(active ? null : tg.id);
                      setTagMenuOpen(false);
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <span
                        style={{
                          width: 9,
                          height: 9,
                          borderRadius: '50%',
                          backgroundColor: tg.color,
                          flexShrink: 0,
                        }}
                      />
                      <span>{tg.name}</span>
                    </span>
                    {active && <span>✓</span>}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
      <button type="button" onClick={onRefresh} title="Refresh Tasks" className="task-agent-icon-btn">
        <RefreshCw size={15} />
      </button>
    </div>

    <div className="task-agent-filter-row">
      {FILTER_PILLS.map((pill) => (
        <button
          key={pill.key}
          type="button"
          onClick={() => onStatusFilterChange(pill.key)}
          className={`task-agent-pill ${statusFilter === pill.key ? 'active' : ''}`}
        >
          {pill.label}
        </button>
      ))}
    </div>

    <div style={{ flex: 1, overflowY: 'auto' }}>
      <button
        type="button"
        data-testid="pinned-task-action-chat"
        onClick={() => onSelectTask(null)}
        className={`task-agent-row ${selectedTaskId === null ? 'selected' : ''}`}
        style={{
          background: selectedTaskId === null ? 'rgba(234, 88, 12, 0.12)' : 'rgba(255, 247, 237, 0.75)',
          borderLeft: '4px solid #ea580c',
          borderBottom: '1px solid rgba(234, 88, 12, 0.2)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, width: '100%' }}>
          <span style={{ fontSize: 13.5, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 6, color: '#9a3412' }}>
            <Pin size={13} /> Task Actions
          </span>
        </div>
        <div style={{ fontSize: 12, opacity: 0.85, display: 'flex', justifyContent: 'space-between', width: '100%', color: '#7c2d12' }}>
          <span>Today: {todayCount} · Pending: {pendingCount}</span>
          <span>Summary &amp; +Task</span>
        </div>
      </button>

      {loading && filteredTasks.length === 0 ? (
        <div aria-label="Loading tasks">
          <div className="task-skeleton-card" />
          <div className="task-skeleton-card" />
          <div className="task-skeleton-card" />
        </div>
      ) : filteredTasks.length === 0 ? (
        <div style={{ padding: 24, textAlign: 'center', opacity: 0.7, fontSize: 13 }}>
          No tasks found. Tap <strong>+ Task</strong> to create one.
        </div>
      ) : (
        filteredTasks.map((task) => {
          const prog = computeTaskProgress(task);
          const createdLabel = formatShortTaskDate(task.created_at);
          const updatedLabel = formatShortTaskDate(task.updated_at || task.created_at);
          const creatorName =
            resolveTaskUserName(task.created_by) ||
            resolveTaskUserName(task.assigned_to);
          const updates = task.metadata?.updates || [];
          const lastUpdAuthor = updates.length > 0 ? updates[updates.length - 1]?.author : '';
          const updaterName =
            lastUpdAuthor ||
            task.metadata?.verified_by ||
            task.metadata?.checked_by ||
            creatorName;
          return (
            <button
              key={task.id}
              type="button"
              onClick={() => onSelectTask(task.id)}
              className={`task-agent-row state-${prog.colorState} ${selectedTaskId === task.id ? 'selected' : ''}`}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, width: '100%' }}>
                <span style={{ fontSize: 13.5, fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {task.title}
                </span>
                <span className={`task-badge state-${prog.colorState}`}>{prog.label}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, width: '100%', flexWrap: 'nowrap', overflow: 'hidden' }}>
                <span
                  style={{
                    fontSize: 9.5,
                    fontWeight: 600,
                    padding: '1px 6px',
                    borderRadius: 999,
                    backgroundColor: '#f1f5f9',
                    border: '1px solid #cbd5e1',
                    color: '#334155',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    minWidth: 0,
                    flex: '0 1 auto',
                  }}
                >
                  C: {createdLabel}{creatorName ? ` · ${creatorName}` : ''}
                </span>
                <span
                  style={{
                    fontSize: 9.5,
                    fontWeight: 600,
                    padding: '1px 6px',
                    borderRadius: 999,
                    backgroundColor: '#eff6ff',
                    border: '1px solid #bfdbfe',
                    color: '#1d4ed8',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    minWidth: 0,
                    flex: '0 1 auto',
                  }}
                >
                  U: {updatedLabel}{updaterName ? ` · ${updaterName}` : ''}
                </span>
              </div>
              {task.metadata?.tags && task.metadata.tags.length > 0 && (
                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 3 }}>
                  {task.metadata.tags.map((tg) => (
                    <span
                      key={tg.id}
                      style={{
                        fontSize: 10,
                        fontWeight: 700,
                        padding: '1px 6px',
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
            </button>
          );
        })
      )}
    </div>
  </div>
  );
};

