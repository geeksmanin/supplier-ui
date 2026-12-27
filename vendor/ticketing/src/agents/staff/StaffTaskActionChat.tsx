import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Pin, Plus, SlidersHorizontal } from 'lucide-react';
import { computeTaskProgress, TaskTicket } from '../hooks/useStaffTaskAgent';
import { InlinePendingPhoto, TaskInlineComposer } from './TaskInlineComposer';
import { TaskSummaryGrid } from './TaskSummaryGrid';
import { TaskSettingsPanel } from './TaskSettingsPanel';
import { TaskConsolidatedCard } from './TaskConsolidatedCard';
import { TaskChatComposer } from './TaskChatComposer';
import type { TaskThreadSummary } from './StaffTaskAgentView.types';
import type { TaskTag } from '../../utils/taskTagsStore';
import './TaskAgent.css';

interface ActionChatEntry {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  kind?: 'summary' | 'pending' | 'quick_create' | 'text';
  photos?: InlinePendingPhoto[];
  rawTitle?: string;
}

interface StaffTaskActionChatProps {
  allTasks: TaskTicket[];
  threadSummariesByTaskId?: Record<string, TaskThreadSummary>;
  onSelectTask?: (id: string | null) => void;
  chatInput: string;
  onChatInputChange: (v: string) => void;
  onCreateQuickTask: (input: {
    title?: string;
    description?: string;
    recAt?: string;
    rawText?: string;
    files?: File[];
    tags?: TaskTag[];
  }) => Promise<TaskTicket | null>;
  inlineCreateOpen?: boolean;
  onSetInlineCreateOpen?: (open: boolean) => void;
  mobileShowDetail: boolean;
  onBackToList: () => void;
  availableTags?: TaskTag[];
  onCreateTag?: (name: string, color: string) => void;
  onUpdateTagColor?: (id: string, color: string) => void;
  onDeleteTag?: (id: string) => void;
}

export const StaffTaskActionChat: React.FC<StaffTaskActionChatProps> = ({
  allTasks,
  threadSummariesByTaskId = {},
  onSelectTask,
  chatInput,
  onChatInputChange,
  onCreateQuickTask,
  inlineCreateOpen = false,
  onSetInlineCreateOpen,
  mobileShowDetail,
  onBackToList,
  availableTags = [],
  onCreateTag,
  onUpdateTagColor,
  onDeleteTag,
}) => {
  const seqRef = useRef(1);
  const createdUrlsRef = useRef<string[]>([]);
  const [showSettings, setShowSettings] = useState(false);
  const [actionStream, setActionStream] = useState<ActionChatEntry[]>([]);
  const [pendingPhotos, setPendingPhotos] = useState<InlinePendingPhoto[]>([]);
  const [inlineTitle, setInlineTitle] = useState('');
  const [inlineGodown, setInlineGodown] = useState('');
  const [inlineDraftText, setInlineDraftText] = useState('');
  const [inlineSelectedTags, setInlineSelectedTags] = useState<TaskTag[]>([]);
  const submittingInlineRef = useRef(false);

  useEffect(() => {
    return () => {
      createdUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      createdUrlsRef.current = [];
    };
  }, []);

  const summary = useMemo(() => {
    const todayIso = new Date().toISOString().slice(0, 10);
    let todayCount = 0;
    let openCount = 0;
    let workingCount = 0;
    let checkedCount = 0;
    const pendingList: TaskTicket[] = [];
    allTasks.forEach((t) => {
      const prog = computeTaskProgress(t);
      if ((t.created_at || '').slice(0, 10) === todayIso) todayCount += 1;
      if (prog.colorState === 'teal') {
        checkedCount += 1;
      } else {
        if (prog.colorState === 'blue') workingCount += 1;
        else openCount += 1;
        pendingList.push(t);
      }
    });
    return {
      todayCount,
      openCount,
      workingCount,
      checkedCount,
      pendingCount: pendingList.length,
      pendingList,
    };
  }, [allTasks]);

  const consolidatedTasks = useMemo(() => {
    return [...allTasks]
      .sort((a, b) => {
        const ta = new Date(a.updated_at || a.created_at || 0).getTime();
        const tb = new Date(b.updated_at || b.created_at || 0).getTime();
        return tb - ta;
      })
      .slice(0, 20);
  }, [allTasks]);

  const appendAction = (entry: Omit<ActionChatEntry, 'id'>) => {
    const nextId = `act-${Date.now()}-${seqRef.current++}`;
    setActionStream((prev) => [...prev, { id: nextId, ...entry }]);
  };

  const handleAttachFiles = (files: File[]) => {
    if (!files.length) return;
    const added: InlinePendingPhoto[] = files.map((file, idx) => {
      const previewUrl = URL.createObjectURL(file);
      createdUrlsRef.current.push(previewUrl);
      return {
        id: `ap-${Date.now()}-${seqRef.current++}-${idx}`,
        file,
        previewUrl,
      };
    });
    setPendingPhotos((prev) => [...prev, ...added]);
  };

  const handleRemovePendingPhoto = (id: string) => {
    setPendingPhotos((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target) {
        URL.revokeObjectURL(target.previewUrl);
        createdUrlsRef.current = createdUrlsRef.current.filter((u) => u !== target.previewUrl);
      }
      return prev.filter((p) => p.id !== id);
    });
  };

  const handleInlineCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingInlineRef.current) return;
    const raw = inlineDraftText.trim();
    const title = inlineTitle.trim();
    if (!raw && !title && pendingPhotos.length === 0) return;

    const files = pendingPhotos.map((p) => p.file);
    const tags = [...inlineSelectedTags];
    const recAt = inlineGodown.trim();

    submittingInlineRef.current = true;
    try {
      const created = await onCreateQuickTask({
        title: title || undefined,
        recAt: recAt || undefined,
        rawText: raw || undefined,
        files,
        tags,
      });
      if (created) {
        pendingPhotos.forEach((p) => {
          URL.revokeObjectURL(p.previewUrl);
          createdUrlsRef.current = createdUrlsRef.current.filter((u) => u !== p.previewUrl);
        });
        setInlineTitle('');
        setInlineGodown('');
        setInlineDraftText('');
        setPendingPhotos([]);
        setInlineSelectedTags([]);
        onSetInlineCreateOpen?.(false);
      }
    } finally {
      submittingInlineRef.current = false;
    }
  };

  const handleActionSubmit = () => {
    const trimmed = chatInput.trim();
    if (!trimmed && pendingPhotos.length === 0) return;
    const attached = [...pendingPhotos];
    onChatInputChange('');
    setPendingPhotos([]);
    appendAction({
      role: 'user',
      text: trimmed || `Attached ${attached.length} photo(s)`,
      kind: 'text',
      photos: attached,
    });

    const lower = trimmed.toLowerCase();
    if (attached.length === 0 && (lower.includes('summary') || lower.includes('today'))) {
      appendAction({
        role: 'assistant',
        kind: 'summary',
        text: `Today: ${summary.todayCount} created · Open: ${summary.openCount} · Working: ${summary.workingCount} · Checked: ${summary.checkedCount}`,
      });
      return;
    }
    if (attached.length === 0 && lower.includes('pending')) {
      appendAction({
        role: 'assistant',
        kind: 'pending',
        text: `Pending group tickets (${summary.pendingCount}):`,
      });
      return;
    }

    void onCreateQuickTask({
      rawText: trimmed || undefined,
      files: attached.map((x) => x.file),
    }).then((created) => {
      attached.forEach((p) => URL.revokeObjectURL(p.previewUrl));
      if (created?.title) {
        appendAction({
          role: 'assistant',
          kind: 'text',
          text: `Created Group Ticket "${created.title}"`,
        });
      }
    });
  };

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%', minWidth: 0 }}>
      <div className="task-agent-toolbar task-surface-bar" style={{ justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {mobileShowDetail && (
            <button type="button" onClick={onBackToList} aria-label="Back" className="task-icon-plain-btn" style={{ padding: 4 }}>
              <ArrowLeft size={18} />
            </button>
          )}
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Pin size={14} className="task-accent-icon" /> Task Actions
            </div>
            <div style={{ fontSize: 12, opacity: 0.7 }}>
              Free-form Group Tickets &amp; WhatsApp-style team discussion
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <button
            type="button"
            data-testid="task-settings-btn"
            onClick={() => setShowSettings((v) => !v)}
            title="Group Tag Settings"
            className="task-agent-icon-btn"
          >
            <SlidersHorizontal size={15} />
          </button>
          <button
            type="button"
            onClick={() => onSetInlineCreateOpen?.(!inlineCreateOpen)}
            data-testid="new-task-btn"
            className="task-agent-primary-btn"
          >
            <Plus size={14} /> Task
          </button>
        </div>
      </div>

      {showSettings && (
        <TaskSettingsPanel
          availableTags={availableTags}
          onCreateTag={(name, color) => onCreateTag?.(name, color)}
          onUpdateTagColor={(id, color) => onUpdateTagColor?.(id, color)}
          onDeleteTag={(id) => onDeleteTag?.(id)}
        />
      )}

      <div className="task-action-body task-chat-canvas">
        <TaskSummaryGrid
          todayCount={summary.todayCount}
          openCount={summary.openCount}
          workingCount={summary.workingCount}
          checkedCount={summary.checkedCount}
        />

        {consolidatedTasks.map((t) => (
          <TaskConsolidatedCard
            key={t.id}
            task={t}
            threadSummary={threadSummariesByTaskId[t.id]}
            onOpenTask={(id) => onSelectTask?.(id)}
          />
        ))}

        {actionStream.map((entry) => (
          <div key={entry.id} className={`task-action-bubble ${entry.role}`}>
            <div style={{ fontWeight: 600 }}>{entry.text}</div>
            {entry.photos && entry.photos.length > 0 && (
              <div className="task-photo-strip" style={{ marginTop: 6 }}>
                {entry.photos.map((p) => (
                  <img key={p.id} src={p.previewUrl} alt={p.file.name} className="task-photo-thumb" />
                ))}
              </div>
            )}
            {entry.kind === 'pending' && summary.pendingList.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 6 }}>
                {summary.pendingList.slice(0, 8).map((t) => (
                  <button key={t.id} type="button" onClick={() => onSelectTask?.(t.id)} className="task-pending-item" style={{ fontSize: 12 }}>
                    • {t.title}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {inlineCreateOpen && (
        <TaskInlineComposer
          title={inlineTitle}
          onTitleChange={setInlineTitle}
          godown={inlineGodown}
          onGodownChange={setInlineGodown}
          draftText={inlineDraftText}
          onDraftTextChange={setInlineDraftText}
          photos={pendingPhotos}
          onFilesAdded={handleAttachFiles}
          onRemovePhoto={handleRemovePendingPhoto}
          availableTags={availableTags}
          selectedTags={inlineSelectedTags}
          onToggleTag={(tg) =>
            setInlineSelectedTags((prev) =>
              prev.some((x) => x.id === tg.id) ? prev.filter((x) => x.id !== tg.id) : [...prev, tg]
            )
          }
          onClose={() => onSetInlineCreateOpen?.(false)}
          onSubmit={handleInlineCreateSubmit}
        />
      )}

      <div className="task-agent-filter-row" style={{ borderTop: '1px solid var(--border-subtle, #e2e8f0)', borderBottom: 'none', paddingTop: 8 }}>
        <button
          type="button"
          className="task-agent-pill"
          onClick={() =>
            appendAction({
              role: 'assistant',
              kind: 'summary',
              text: `Today: ${summary.todayCount} created · Open: ${summary.openCount} · Working: ${summary.workingCount} · Checked: ${summary.checkedCount}`,
            })
          }
        >
          Today Summary
        </button>
        <button
          type="button"
          className="task-agent-pill"
          onClick={() =>
            appendAction({
              role: 'assistant',
              kind: 'pending',
              text: `Pending group tickets (${summary.pendingCount}):`,
            })
          }
        >
          Pending ({summary.pendingCount})
        </button>
        <button
          type="button"
          className="task-agent-pill active"
          onClick={() => onSetInlineCreateOpen?.(true)}
        >
          + New Group Ticket
        </button>
      </div>

      <TaskChatComposer
        value={chatInput}
        onChange={onChatInputChange}
        photos={pendingPhotos}
        onFilesAdded={handleAttachFiles}
        onRemovePhoto={handleRemovePendingPhoto}
        onSubmit={handleActionSubmit}
        placeholder="Paste any stock update, type 'summary', or attach photos to publish..."
        attachTestId="action-chat-attach-btn"
      />
    </div>
  );
};
