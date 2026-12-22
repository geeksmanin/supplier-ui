import React from 'react';
import { Send, Sparkles, X } from 'lucide-react';
import { TaskMediaActions } from './TaskMediaActions';
import { TaskTagSelector } from './TaskTagSelector';
import { parseTaskMessageWithRegistry } from '../../utils/taskMessageParserRegistry';
import { parseIncomingStockTaskMessage } from '../../utils/incomingStockParser';
import { IncomingStockTaskCard } from '../../components/IncomingStockTaskCard';
import type { TaskTag } from '../../utils/taskTagsStore';
import './TaskAgent.css';

interface TaskInlineComposerProps {
  godown: string;
  onGodownChange: (v: string) => void;
  draftText: string;
  onDraftTextChange: (v: string) => void;
  photosCount: number;
  onFilesAdded: (files: File[]) => void;
  availableTags?: TaskTag[];
  selectedTags?: TaskTag[];
  onToggleTag?: (tag: TaskTag) => void;
  enabledParserIds?: string[];
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const TaskInlineComposer: React.FC<TaskInlineComposerProps> = ({
  godown,
  onGodownChange,
  draftText,
  onDraftTextChange,
  photosCount,
  onFilesAdded,
  availableTags = [],
  selectedTags = [],
  onToggleTag,
  enabledParserIds,
  onClose,
  onSubmit,
}) => {
  const parsed = draftText.trim()
    ? parseTaskMessageWithRegistry(draftText, enabledParserIds)?.result || parseIncomingStockTaskMessage(draftText)
    : null;
  return (
  <form
    onSubmit={onSubmit}
    data-testid="inline-task-composer"
    className="task-pending-panel"
    style={{ margin: '0 10px 8px', borderColor: '#ea580c', boxShadow: '0 -2px 10px rgba(0,0,0,0.06)' }}
  >
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
      <span style={{ fontSize: 12.5, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
        <Sparkles size={14} color="#ea580c" /> New Task in Chat
      </span>
      <button type="button" onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2 }}>
        <X size={15} />
      </button>
    </div>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <input
        type="text"
        value={godown}
        onChange={(e) => onGodownChange(e.target.value)}
        placeholder="Godown / Location (e.g. MAIN GODOWN)"
        className="task-input-compact"
      />
      <textarea
        rows={3}
        value={draftText}
        onChange={(e) => onDraftTextChange(e.target.value)}
        placeholder="Paste *Physcial / Received Stocks No.977* message or type task title..."
        className="task-textarea"
      />
      {parsed && (
        <div data-testid="inline-parsed-preview" style={{ maxHeight: 240, overflowY: 'auto' }}>
          <IncomingStockTaskCard parsed={parsed} defaultExpanded={true} />
        </div>
      )}
      {onToggleTag && availableTags.length > 0 && (
        <TaskTagSelector
          availableTags={availableTags}
          selectedTags={selectedTags}
          onToggleTag={onToggleTag}
          compact={true}
        />
      )}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <TaskMediaActions
          onFilesAdded={onFilesAdded}
          label={`Add Images (${photosCount})`}
          testId="inline-add-images-btn"
        />
        <button type="submit" className="task-agent-primary-btn">
          <Send size={13} /> Create Task
        </button>
      </div>
    </div>
  </form>
  );
};
