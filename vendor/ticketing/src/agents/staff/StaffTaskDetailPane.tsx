import React, { useState } from 'react';
import {
  Edit3,
  ShieldCheck,
  MapPin,
  ArrowLeft,
  MoreVertical,
} from 'lucide-react';
import { computeTaskProgress, TaskTicket, TaskTicketItem } from '../hooks/useStaffTaskAgent';
import { ParsedIncomingStockTask } from '../../utils/incomingStockParser';
import { TaskMessageParserPlugin } from '../../utils/taskMessageParserRegistry';
import { IncomingStockTaskCard } from '../../components/IncomingStockTaskCard';
import { StaffTaskActionChat } from './StaffTaskActionChat';
import { TaskTagSelector } from './TaskTagSelector';
import { TaskChatUpdateBubble, formatTaskDateTime, resolveTaskUserName } from './TaskChatUpdateBubble';
import { TaskChatComposer, TaskPendingPhoto, TaskReplyTarget } from './TaskChatComposer';
import type { TaskTag } from '../../utils/taskTagsStore';
import './TaskAgent.css';

interface StaffTaskDetailPaneProps {
  allTasks?: TaskTicket[];
  onSelectTask?: (id: string | null) => void;
  selectedTask: TaskTicket | null;
  selectedLocation: string;
  onSelectLocation: (loc: string) => void;
  locationCounts: [string, number][];
  visibleItems: TaskTicketItem[];
  totalItemsCount: number;
  messages: any[];
  chatInput: string;
  onChatInputChange: (v: string) => void;
  onSendCommonChat: (e: React.FormEvent) => void;
  onConvertToTask: (parsed: ParsedIncomingStockTask, files?: File[], tags?: TaskTag[]) => void;
  onCreateQuickTask?: (input: { title: string; description?: string; rawText?: string; files?: File[]; tags?: TaskTag[] }) => Promise<any>;
  inlineCreateOpen?: boolean;
  onSetInlineCreateOpen?: (open: boolean) => void;
  onAttachTaskPhotos?: (task: TaskTicket, files: File[]) => Promise<void>;
  onPostTaskChatUpdate?: (task: TaskTicket, text: string, files?: File[]) => Promise<void>;
  onCommitOperationalUpdate?: (task: TaskTicket, nextItems: TaskTicketItem[], checkedBy: string, startedTime: string) => Promise<void>;
  mobileShowDetail: boolean;
  onBackToList: () => void;
  saving: boolean;
  onOpenEditModal: (task: TaskTicket) => void;
  onOpenNewModal?: () => void;
  onOpenVerifyConfirm: () => void;
  onToggleItemDone: (task: TaskTicket, itemId: string) => void;
  onSetItemQty: (task: TaskTicket, itemId: string, qty: number) => void;
  onAttachItemPhoto: (task: TaskTicket, itemId: string, file: File) => void;
  registeredParsers?: TaskMessageParserPlugin[];
  enabledParserIds?: string[];
  onToggleParser?: (id: string) => void;
  availableTags?: TaskTag[];
  onCreateTag?: (name: string, color: string) => void;
  onUpdateTagColor?: (id: string, color: string) => void;
  onDeleteTag?: (id: string) => void;
  onToggleTaskTag?: (task: TaskTicket, tag: TaskTag) => void;
}

export const StaffTaskDetailPane: React.FC<StaffTaskDetailPaneProps> = ({
  allTasks = [],
  onSelectTask,
  selectedTask,
  selectedLocation,
  onSelectLocation,
  locationCounts,
  visibleItems,
  totalItemsCount,
  chatInput,
  onChatInputChange,
  onConvertToTask,
  onCreateQuickTask,
  inlineCreateOpen,
  onSetInlineCreateOpen,
  onAttachTaskPhotos,
  onPostTaskChatUpdate,
  onCommitOperationalUpdate,
  mobileShowDetail,
  onBackToList,
  saving,
  onOpenEditModal,
  onOpenNewModal,
  onOpenVerifyConfirm,
  onToggleItemDone,
  onSetItemQty,
  onAttachItemPhoto,
  registeredParsers = [],
  enabledParserIds = [],
  onToggleParser,
  availableTags = [],
  onCreateTag,
  onUpdateTagColor,
  onDeleteTag,
  onToggleTaskTag,
}) => {
  const [replyText, setReplyText] = useState('');
  const [replyPhotos, setReplyPhotos] = useState<TaskPendingPhoto[]>([]);
  const [replyingTo, setReplyingTo] = useState<TaskReplyTarget | null>(null);
  const [headerMenuOpen, setHeaderMenuOpen] = useState(false);

  if (!selectedTask) {
    return (
      <StaffTaskActionChat
        allTasks={allTasks}
        onSelectTask={onSelectTask}
        chatInput={chatInput}
        onChatInputChange={onChatInputChange}
        onConvertToTask={onConvertToTask}
        onCreateQuickTask={onCreateQuickTask}
        inlineCreateOpen={inlineCreateOpen}
        onSetInlineCreateOpen={onSetInlineCreateOpen}
        mobileShowDetail={mobileShowDetail}
        onBackToList={onBackToList}
        onOpenNewModal={onOpenNewModal}
        registeredParsers={registeredParsers}
        enabledParserIds={enabledParserIds}
        onToggleParser={onToggleParser}
        availableTags={availableTags}
        onCreateTag={onCreateTag}
        onUpdateTagColor={onUpdateTagColor}
        onDeleteTag={onDeleteTag}
      />
    );
  }

  const handleAddReplyPhotos = (files: File[]) => {
    if (!files.length) return;
    const added = files.map((file, idx) => ({
      id: `rp-${Date.now()}-${idx}-${file.name}`,
      file,
      previewUrl: URL.createObjectURL(file),
    }));
    setReplyPhotos((prev) => [...prev, ...added]);
  };

  const handleSendTaskReply = async () => {
    const trimmed = replyText.trim();
    if (!trimmed && replyPhotos.length === 0) return;
    const files = replyPhotos.map((p) => p.file);
    const body = replyingTo
      ? `> ${replyingTo.author}: ${replyingTo.text.slice(0, 80)}\n${trimmed}`
      : trimmed;
    setReplyText('');
    setReplyPhotos([]);
    setReplyingTo(null);
    if (onPostTaskChatUpdate) {
      await onPostTaskChatUpdate(selectedTask, body, files);
    }
  };

  const prog = computeTaskProgress(selectedTask);

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%', minWidth: 0 }}>
      <div className={`task-detail-header ${mobileShowDetail ? 'task-detail-header--mobile-chat' : ''}`}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, flex: 1 }}>
          {mobileShowDetail && (
            <button
              type="button"
              aria-label="Back to tasks"
              onClick={onBackToList}
              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, color: 'inherit', display: 'flex', alignItems: 'center', flexShrink: 0 }}
            >
              <ArrowLeft size={20} />
            </button>
          )}
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
              <span style={{ fontSize: 15.5, fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{selectedTask.title}</span>
              {!mobileShowDetail && (
                <span className={`task-badge state-${prog.colorState}`} style={{ flexShrink: 0 }}>{prog.label}</span>
              )}
            </div>
            <div style={{ fontSize: 11.5, opacity: mobileShowDetail ? 0.9 : 0.7, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {mobileShowDetail ? `${prog.label} • ` : ''}
              {selectedTask.metadata?.rec_at || selectedTask.description}
              {resolveTaskUserName(selectedTask.created_by) ? ` • By ${resolveTaskUserName(selectedTask.created_by)}` : ''}
              {selectedTask.created_at ? ` • ${formatTaskDateTime(selectedTask.created_at)}` : ''}
              {selectedTask.metadata?.verified_by ? ` • Checked by ${selectedTask.metadata.verified_by}` : ''}
              {' • '}
              <span className="task-saved-pill" style={mobileShowDetail ? { color: '#d1fae5' } : undefined}>✓ Saved</span>
            </div>
          </div>
        </div>

        {mobileShowDetail ? (
          <div style={{ position: 'relative', flexShrink: 0 }}>
            <button
              type="button"
              data-testid="task-header-menu-btn"
              aria-label="Task actions menu"
              onClick={() => setHeaderMenuOpen((v) => !v)}
              style={{
                background: 'none',
                border: 'none',
                color: '#ffffff',
                padding: 6,
                borderRadius: '50%',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <MoreVertical size={20} />
            </button>
            {headerMenuOpen && (
              <>
                <div
                  onClick={() => setHeaderMenuOpen(false)}
                  style={{ position: 'fixed', inset: 0, zIndex: 1390 }}
                />
                <div className="task-header-dropdown">
                  <button
                    type="button"
                    onClick={() => {
                      setHeaderMenuOpen(false);
                      onOpenEditModal(selectedTask);
                    }}
                    className="task-header-dropdown-item"
                  >
                    <Edit3 size={15} />
                    <span>Edit Task</span>
                  </button>
                  <button
                    type="button"
                    data-testid="task-verify-btn"
                    disabled={saving || prog.colorState === 'teal'}
                    onClick={() => {
                      setHeaderMenuOpen(false);
                      onOpenVerifyConfirm();
                    }}
                    className="task-header-dropdown-item"
                  >
                    <ShieldCheck size={15} color="#008069" />
                    <span>{prog.colorState === 'teal' ? 'CHECKED' : 'Mark CHECKED'}</span>
                  </button>
                </div>
              </>
            )}
          </div>
        ) : (
          <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
            <button type="button" onClick={() => onOpenEditModal(selectedTask)} className="task-agent-secondary-btn">
              <Edit3 size={14} /> Edit
            </button>
            <button
              type="button"
              data-testid="task-verify-btn"
              onClick={onOpenVerifyConfirm}
              disabled={saving || prog.colorState === 'teal'}
              className="task-agent-primary-btn"
            >
              <ShieldCheck size={15} /> {prog.colorState === 'teal' ? 'CHECKED' : 'Mark CHECKED'}
            </button>
          </div>
        )}
      </div>

      {locationCounts.length > 0 && (
        <div className="task-agent-filter-row">
          <button type="button" onClick={() => onSelectLocation('ALL')} className={`task-agent-pill ${selectedLocation === 'ALL' ? 'active' : ''}`}>
            All Rooms ({totalItemsCount})
          </button>
          {locationCounts.map(([loc, count]) => (
            <button
              key={loc}
              type="button"
              onClick={() => onSelectLocation(loc)}
              className={`task-agent-pill ${selectedLocation === loc ? 'active' : ''}`}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
            >
              <MapPin size={12} /> {loc} ({count})
            </button>
          ))}
        </div>
      )}

      <div className="task-chat-canvas" style={{ flex: 1, overflowY: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
        {availableTags.length > 0 && onToggleTaskTag && (
          <div className="task-pending-panel" style={{ padding: '8px 12px' }}>
            <TaskTagSelector
              availableTags={availableTags}
              selectedTags={selectedTask.metadata?.tags || []}
              onToggleTag={(tg) => onToggleTaskTag(selectedTask, tg)}
              compact={true}
            />
          </div>
        )}
        {visibleItems.length > 0 && (
          <IncomingStockTaskCard
            key={selectedTask.id}
            parsed={{
              ref_no: selectedTask.metadata?.ref_no || selectedTask.title,
              date_str: selectedTask.metadata?.date_str || (selectedTask.created_at ? formatTaskDateTime(selectedTask.created_at) : ''),
              rec_at: selectedTask.metadata?.rec_at || selectedTask.description || 'MAIN GODOWN',
              started_time: selectedTask.metadata?.started_time || '',
              checked_by: selectedTask.metadata?.checked_by || '',
              box_tray_note: selectedTask.metadata?.box_tray_note || '',
              locations: Array.from(new Set(visibleItems.map((i) => i.location || 'MAIN GODOWN'))),
              items: visibleItems,
              total_no_products: visibleItems.length,
              is_header_crossed: prog.colorState === 'emerald' || prog.colorState === 'teal',
              raw_text: '',
            }}
            interactive={true}
            liveItems={visibleItems}
            authorName={resolveTaskUserName(selectedTask.created_by) || 'Staff'}
            timestamp={selectedTask.created_at ? formatTaskDateTime(selectedTask.created_at) : ''}
            saving={saving}
            onSetItemQty={(itemId, qty) => onSetItemQty(selectedTask, itemId, qty)}
            onToggleItemDone={(itemId) => onToggleItemDone(selectedTask, itemId)}
            onCommitUpdate={
              onCommitOperationalUpdate
                ? (nextItems, checkedBy, startedTime) =>
                    onCommitOperationalUpdate(selectedTask, nextItems, checkedBy, startedTime)
                : undefined
            }
          />
        )}

        {(() => {
          const updates = selectedTask.metadata?.updates || [];
          const usedUrls = new Set(
            updates.flatMap((u) => (u.images || []).map((im: any) => (typeof im === 'string' ? im : im?.url)).filter(Boolean))
          );
          const orphanImages = (selectedTask.images || []).filter((img) => img.url && !usedUrls.has(img.url));
          let assignedOrphans = false;
          const normalizedUpdates = updates
            .filter((upd) => {
              if (upd.card?.kind === 'task_checklist_initial') {
                const hasImgs = (upd.images || []).length > 0 || (((upd as any).image_urls as string[]) || []).length > 0;
                return hasImgs;
              }
              return true;
            })
            .map((upd) => {
              const hasImages = (upd.images || []).length > 0 || (((upd as any).image_urls as string[]) || []).length > 0;
              if (!hasImages && (upd.text || '').trim() === '[Photo]' && orphanImages.length > 0 && !assignedOrphans) {
                assignedOrphans = true;
                return { ...upd, images: orphanImages };
              }
              return upd;
            });
          return (
            <>
              {!assignedOrphans && orphanImages.length > 0 && (
                <TaskChatUpdateBubble
                  key={`${selectedTask.id}-photos`}
                  update={{
                    id: `${selectedTask.id}-photos`,
                    text: '',
                    images: orphanImages,
                    author: resolveTaskUserName(selectedTask.created_by) || 'Staff',
                    created_at: selectedTask.created_at || '',
                  }}
                  enabledParserIds={enabledParserIds}
                />
              )}
              {normalizedUpdates.map((upd) => (
                <TaskChatUpdateBubble
                  key={upd.id}
                  update={upd}
                  enabledParserIds={enabledParserIds}
                  interactive={false}
                  onRecompose={(u) => setReplyText(u.text || '')}
                  onReply={(u) => setReplyingTo({ id: u.id, author: u.author || 'Staff', text: u.text || '[Photo]' })}
                />
              ))}
            </>
          );
        })()}
      </div>

      <TaskChatComposer
        value={replyText}
        onChange={setReplyText}
        photos={replyPhotos}
        onFilesAdded={handleAddReplyPhotos}
        onRemovePhoto={(id) => setReplyPhotos((prev) => prev.filter((x) => x.id !== id))}
        onSubmit={handleSendTaskReply}
        placeholder="Post task update, reply, or attach photo..."
        saving={saving}
        attachTestId="task-chat-attach-btn"
        replyingTo={replyingTo}
        onCancelReply={() => setReplyingTo(null)}
      />
    </div>
  );
};
