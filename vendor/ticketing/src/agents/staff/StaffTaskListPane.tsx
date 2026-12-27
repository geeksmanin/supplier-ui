import React, { useMemo, useState } from 'react';
import { ArrowLeft, Filter, Pin, Plus, RefreshCw, Search, X } from 'lucide-react';
import { computeTaskProgress, TaskTicket, TaskFilterKey } from '../hooks/useStaffTaskAgent';
import { formatShortTaskDate, resolveTaskOwnerLabel } from '../../utils/taskFormatting';
import type { TaskThreadSummary } from './StaffTaskAgentView.types';
import type { TaskTag } from '../../utils/taskTagsStore';
import './TaskAgent.css';

interface StaffTaskListPaneProps {
  leftHeader?: React.ReactNode;
  hideHeader?: boolean;
  onBack?: () => void;
  isMobile?: boolean;
  hiddenMobile: boolean;
  search: string;
  onSearchChange: (v: string) => void;
  statusFilter: TaskFilterKey;
  onStatusFilterChange: (k: TaskFilterKey) => void;
  loading: boolean;
  loadingMore: boolean;
  hasMore: boolean;
  onLoadMore: () => void;
  allTasks: TaskTicket[];
  filteredTasks: TaskTicket[];
  selectedTaskId: string | null;
  threadSummariesByTaskId?: Record<string, TaskThreadSummary>;
  onRefresh: () => void;
  onOpenNewModal: () => void;
  onSelectTask: (id: string | null) => void;
  availableTags?: TaskTag[];
  selectedTagFilter?: string | null;
  onSelectTagFilter?: (tagId: string | null) => void;
}

const FILTER_PILLS: { key: TaskFilterKey; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'open', label: 'Open' },
  { key: 'in_progress', label: 'Working' },
  { key: 'checked', label: 'Checked' },
];

export const StaffTaskListPane: React.FC<StaffTaskListPaneProps> = ({
  leftHeader,
  hideHeader = false,
  onBack,
  isMobile = false,
  hiddenMobile,
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  loading,
  loadingMore,
  hasMore,
  onLoadMore,
  allTasks,
  filteredTasks,
  selectedTaskId,
  threadSummariesByTaskId = {},
  onRefresh,
  onOpenNewModal,
  onSelectTask,
  availableTags = [],
  selectedTagFilter = null,
  onSelectTagFilter,
}) => {
  const [tagMenuOpen, setTagMenuOpen] = useState(false);

  const { todayCount, pendingCount } = useMemo(() => {
    const todayIso = new Date().toISOString().slice(0, 10);
    let today = 0;
    let pending = 0;
    allTasks.forEach((t) => {
      const prog = computeTaskProgress(t);
      if (prog.colorState !== 'teal') pending += 1;
      if ((t.created_at || '').slice(0, 10) === todayIso) today += 1;
    });
    return { todayCount: today, pendingCount: pending };
  }, [allTasks]);

  return (
    <div className={`task-agent-left-pane ${hiddenMobile ? 'hidden-mobile' : ''}`}>
      {leftHeader}
      {!leftHeader && hideHeader && (
        <div className={`task-list-header ${isMobile ? 'mobile' : 'desktop'}`}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
            {isMobile && onBack && (
              <button type="button" onClick={onBack} aria-label="Back" className="task-list-header-btn">
                <ArrowLeft size={20} />
              </button>
            )}
            <span className="task-list-header-title">Group Tasks</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button type="button" onClick={onOpenNewModal} className="task-list-header-new-btn" aria-label="New Group Ticket">
              <Plus size={14} /> New
            </button>
          </div>
        </div>
      )}

      <div className="task-agent-toolbar">
        <div className="task-agent-search-box">
          <Search size={15} />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search tasks, brief, creator, tag..."
            className="task-agent-search-input"
          />
          {search && (
            <button type="button" onClick={() => onSearchChange('')} aria-label="Clear search" className="task-icon-plain-btn">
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
        <button type="button" onClick={onRefresh} title="Refresh Tasks" aria-label="Refresh Tasks" className="task-agent-icon-btn">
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
          className={`task-agent-row task-pinned-row ${selectedTaskId === null ? 'selected' : ''}`}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, width: '100%' }}>
            <span className="task-pinned-row-title">
              <Pin size={13} /> Task Actions
            </span>
          </div>
          <div className="task-pinned-row-sub">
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
            No group tickets found. Tap <strong>+ Task</strong> to publish one.
          </div>
        ) : (
          filteredTasks.map((task) => {
            const prog = computeTaskProgress(task);
            const summary = threadSummariesByTaskId[task.id];
            const unread = Number(summary?.unread_count || 0);
            const creatorName = resolveTaskOwnerLabel(task, '');
            const lastTime = formatShortTaskDate(summary?.last_message_at || task.updated_at || task.created_at);
            const snippet =
              (summary?.last_message_snippet || summary?.last_message_text || task.description || '').trim();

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
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                    {unread > 0 && (
                      <span data-testid={`task-unread-${task.id}`} className="task-unread-badge">
                        {unread}
                      </span>
                    )}
                    <span className={`task-badge state-${prog.colorState}`}>{prog.label}</span>
                  </div>
                </div>

                {snippet && (
                  <div className="task-list-row-snippet">{snippet}</div>
                )}

                <div className="task-list-row-meta">
                  <span>
                    {creatorName ? `${creatorName}` : 'Staff'}
                    {task.metadata?.rec_at ? ` • ${task.metadata.rec_at}` : ''}
                  </span>
                  {lastTime && <span>{lastTime}</span>}
                </div>

                {task.metadata?.tags && task.metadata.tags.length > 0 && (
                  <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 2 }}>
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

        {hasMore && (
          <div className="task-load-more-wrap">
            <button
              type="button"
              data-testid="load-more-tasks-btn"
              disabled={loadingMore}
              onClick={onLoadMore}
              className="task-agent-secondary-btn task-load-more-btn"
            >
              {loadingMore ? 'Loading more...' : 'Load More Group Tickets'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
