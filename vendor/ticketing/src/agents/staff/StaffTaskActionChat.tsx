import React, { useMemo, useRef, useState } from 'react';
import { ArrowLeft, Pin, Plus, SlidersHorizontal } from 'lucide-react';
import { computeTaskProgress, TaskTicket } from '../hooks/useStaffTaskAgent';
import { ParsedIncomingStockTask } from '../../utils/incomingStockParser';
import { parseTaskMessageWithRegistry, TaskMessageParserPlugin } from '../../utils/taskMessageParserRegistry';
import { IncomingStockTaskCard } from '../../components/IncomingStockTaskCard';
import { TaskInlineComposer } from './TaskInlineComposer';
import { TaskSummaryGrid } from './TaskSummaryGrid';
import { TaskSettingsPanel } from './TaskSettingsPanel';
import { TaskConsolidatedCard } from './TaskConsolidatedCard';
import { TaskChatComposer } from './TaskChatComposer';
import type { TaskTag } from '../../utils/taskTagsStore';
import './TaskAgent.css';

interface PendingPhoto {
  id: string;
  file: File;
  previewUrl: string;
}

interface ActionChatEntry {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  kind?: 'summary' | 'pending' | 'parsed' | 'quick_create' | 'text';
  parsed?: ParsedIncomingStockTask | null;
  photos?: PendingPhoto[];
  rawTitle?: string;
}

interface StaffTaskActionChatProps {
  allTasks: TaskTicket[];
  onSelectTask?: (id: string | null) => void;
  chatInput: string;
  onChatInputChange: (v: string) => void;
  onConvertToTask: (parsed: ParsedIncomingStockTask, files?: File[], tags?: TaskTag[]) => void;
  onCreateQuickTask?: (input: { title: string; description?: string; rawText?: string; files?: File[]; tags?: TaskTag[] }) => Promise<any>;
  inlineCreateOpen?: boolean;
  onSetInlineCreateOpen?: (open: boolean) => void;
  mobileShowDetail: boolean;
  onBackToList: () => void;
  onOpenNewModal?: () => void;
  registeredParsers?: TaskMessageParserPlugin[];
  enabledParserIds?: string[];
  onToggleParser?: (id: string) => void;
  availableTags?: TaskTag[];
  onCreateTag?: (name: string, color: string) => void;
  onUpdateTagColor?: (id: string, color: string) => void;
  onDeleteTag?: (id: string) => void;
}

export const StaffTaskActionChat: React.FC<StaffTaskActionChatProps> = ({
  allTasks,
  onSelectTask,
  chatInput,
  onChatInputChange,
  onConvertToTask,
  onCreateQuickTask,
  inlineCreateOpen = false,
  onSetInlineCreateOpen,
  mobileShowDetail,
  onBackToList,
  registeredParsers = [],
  enabledParserIds = [],
  onToggleParser,
  availableTags = [],
  onCreateTag,
  onUpdateTagColor,
  onDeleteTag,
}) => {
  const seqRef = useRef(1);
  const [showParsers, setShowParsers] = useState(false);
  const [actionStream, setActionStream] = useState<ActionChatEntry[]>([]);
  const [pendingPhotos, setPendingPhotos] = useState<PendingPhoto[]>([]);
  const [inlineGodown, setInlineGodown] = useState('MAIN GODOWN');
  const [inlineDraftText, setInlineDraftText] = useState('');
  const [inlineSelectedTags, setInlineSelectedTags] = useState<TaskTag[]>([]);

  const summary = useMemo(() => {
    const todayIso = new Date().toISOString().slice(0, 10);
    let todayCount = 0;
    let shortCount = 0;
    let doneCount = 0;
    const pendingList: TaskTicket[] = [];
    allTasks.forEach((t) => {
      const prog = computeTaskProgress(t);
      if ((t.created_at || '').slice(0, 10) === todayIso) todayCount += 1;
      if (prog.colorState === 'amber') shortCount += 1;
      if (prog.colorState === 'teal' || prog.colorState === 'emerald') doneCount += 1;
      else pendingList.push(t);
    });
    return {
      todayCount,
      pendingCount: pendingList.length,
      shortCount,
      doneCount,
      pendingList,
    };
  }, [allTasks]);

  const consolidatedTasks = useMemo(() => {
    return [...allTasks].sort((a, b) => {
      const ta = new Date(a.updated_at || a.created_at || 0).getTime();
      const tb = new Date(b.updated_at || b.created_at || 0).getTime();
      return ta - tb;
    });
  }, [allTasks]);

  const appendAction = (entry: Omit<ActionChatEntry, 'id'>) => {
    const nextId = `act-${Date.now()}-${seqRef.current++}`;
    setActionStream((prev) => [...prev, { id: nextId, ...entry }]);
  };

  const handleAttachFiles = (files: File[]) => {
    if (!files.length) return;
    const added: PendingPhoto[] = files.map((file, idx) => ({
      id: `ap-${Date.now()}-${seqRef.current++}-${idx}`,
      file,
      previewUrl: URL.createObjectURL(file),
    }));
    setPendingPhotos((prev) => [...prev, ...added]);
  };

  const handleInlineCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const raw = inlineDraftText.trim();
    if (!raw && pendingPhotos.length === 0) return;
    const files = pendingPhotos.map((p) => p.file);
    const tags = [...inlineSelectedTags];
    const parsed = raw ? parseTaskMessageWithRegistry(raw, enabledParserIds) : null;
    setInlineDraftText('');
    setPendingPhotos([]);
    setInlineSelectedTags([]);
    onSetInlineCreateOpen?.(false);
    if (parsed) {
      await onConvertToTask(parsed.result, files, tags);
      return;
    }
    if (onCreateQuickTask) {
      await onCreateQuickTask({
        title: raw || 'New Task',
        description: inlineGodown.trim() || 'MAIN GODOWN',
        rawText: raw || undefined,
        files,
        tags,
      });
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
        text: `Today: ${summary.todayCount} created · Pending: ${summary.pendingCount} · Shortages: ${summary.shortCount} · Completed/Checked: ${summary.doneCount}`,
      });
      return;
    }
    if (attached.length === 0 && lower.includes('pending')) {
      appendAction({
        role: 'assistant',
        kind: 'pending',
        text: `Pending tasks (${summary.pendingCount}):`,
      });
      return;
    }
    const parsed = trimmed ? parseTaskMessageWithRegistry(trimmed, enabledParserIds) : null;
    if (parsed) {
      void onConvertToTask(parsed.result, attached.map((x) => x.file));
      appendAction({
        role: 'assistant',
        kind: 'parsed',
        text: `Auto-parsed via ${parsed.parser.name} & created Task:`,
        parsed: parsed.result,
        photos: attached,
      });
      return;
    }
    appendAction({
      role: 'assistant',
      kind: 'quick_create',
      text: 'Create a new Task directly from this chat message?',
      rawTitle: trimmed || 'Photo Task',
      photos: attached,
    });
  };

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%', minWidth: 0 }}>
      <div className="task-agent-toolbar task-surface-bar" style={{ justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {mobileShowDetail && (
            <button type="button" onClick={onBackToList} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
              <ArrowLeft size={18} />
            </button>
          )}
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Pin size={14} color="#ea580c" /> Task Actions
            </div>
            <div style={{ fontSize: 12, opacity: 0.7 }}>Consolidated from cached tasks · Today summary, pending &amp; chat creation</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {(registeredParsers.length > 0 || availableTags.length > 0) && (
            <button
              type="button"
              data-testid="task-settings-btn"
              onClick={() => setShowParsers((v) => !v)}
              title="Task Action Settings (Parsers & Tags)"
              className="task-agent-icon-btn"
            >
              <SlidersHorizontal size={15} />
            </button>
          )}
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

      {showParsers && (
        <TaskSettingsPanel
          registeredParsers={registeredParsers}
          enabledParserIds={enabledParserIds}
          onToggleParser={onToggleParser}
          availableTags={availableTags}
          onCreateTag={(name, color) => onCreateTag?.(name, color)}
          onUpdateTagColor={(id, color) => onUpdateTagColor?.(id, color)}
          onDeleteTag={(id) => onDeleteTag?.(id)}
        />
      )}

      <div className="task-action-body task-chat-canvas">
        <TaskSummaryGrid
          todayCount={summary.todayCount}
          pendingCount={summary.pendingCount}
          shortCount={summary.shortCount}
          doneCount={summary.doneCount}
        />

        {consolidatedTasks.map((t) => (
          <TaskConsolidatedCard
            key={t.id}
            task={t}
            enabledParserIds={enabledParserIds}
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
            {entry.kind === 'parsed' && entry.parsed && (
              <div style={{ marginTop: 8 }}>
                <IncomingStockTaskCard
                  parsed={entry.parsed}
                  onConvertToTask={(p) => onConvertToTask(p, entry.photos?.map((x) => x.file))}
                />
              </div>
            )}
            {entry.kind === 'quick_create' && onCreateQuickTask && (
              <div style={{ marginTop: 8 }}>
                <button
                  type="button"
                  onClick={() =>
                    onCreateQuickTask({
                      title: entry.rawTitle || 'New Task',
                      files: entry.photos?.map((x) => x.file),
                    })
                  }
                  className="task-agent-primary-btn"
                  style={{ fontSize: 12 }}
                >
                  <Plus size={13} /> Create Task{entry.photos?.length ? ` (${entry.photos.length} photo${entry.photos.length > 1 ? 's' : ''})` : ''}
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {inlineCreateOpen && (
        <TaskInlineComposer
          godown={inlineGodown}
          onGodownChange={setInlineGodown}
          draftText={inlineDraftText}
          onDraftTextChange={setInlineDraftText}
          photosCount={pendingPhotos.length}
          onFilesAdded={handleAttachFiles}
          availableTags={availableTags}
          selectedTags={inlineSelectedTags}
          enabledParserIds={enabledParserIds}
          onToggleTag={(tg) =>
            setInlineSelectedTags((prev) =>
              prev.some((x) => x.id === tg.id) ? prev.filter((x) => x.id !== tg.id) : [...prev, tg]
            )
          }
          onClose={() => onSetInlineCreateOpen?.(false)}
          onSubmit={handleInlineCreateSubmit}
        />
      )}

      <div className="task-agent-filter-row" style={{ borderTop: '1px solid #e2e8f0', borderBottom: 'none', paddingTop: 8 }}>
        <button
          type="button"
          className="task-agent-pill"
          onClick={() =>
            appendAction({
              role: 'assistant',
              kind: 'summary',
              text: `Today: ${summary.todayCount} created · Pending: ${summary.pendingCount} · Shortages: ${summary.shortCount} · Completed/Checked: ${summary.doneCount}`,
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
              text: `Pending tasks (${summary.pendingCount}):`,
            })
          }
        >
          Pending Tasks ({summary.pendingCount})
        </button>
        <button
          type="button"
          className="task-agent-pill active"
          onClick={() => onSetInlineCreateOpen?.(true)}
        >
          + New Task
        </button>
      </div>

      <TaskChatComposer
        value={chatInput}
        onChange={onChatInputChange}
        photos={pendingPhotos}
        onFilesAdded={handleAttachFiles}
        onRemovePhoto={(id) => setPendingPhotos((prev) => prev.filter((x) => x.id !== id))}
        onSubmit={handleActionSubmit}
        placeholder="Type a task, 'summary', 'pending', or paste stock message + photos..."
        attachTestId="action-chat-attach-btn"
      />
    </div>
  );
};
