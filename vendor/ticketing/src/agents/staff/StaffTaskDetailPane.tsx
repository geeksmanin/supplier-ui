import React, { useCallback, useRef, useState } from 'react';
import { Clock, Edit3, ShieldCheck, Trash2 } from 'lucide-react';
import { resolveMediaUrl } from '@geeksman/core-ui';
import { WhatsAppChatRoom, WhatsAppChatMenuAction, WhatsAppMessageProps } from '@geeksman/comments';
import { computeTaskProgress, TaskSaveStatus, TaskTicket } from '../hooks/useStaffTaskAgent';
import { StaffTaskActionChat } from './StaffTaskActionChat';
import { TaskOpeningBriefCard } from './TaskOpeningBriefCard';
import { buildTaskBriefSummary, resolveTaskUserName } from '../../utils/taskFormatting';
import type { TaskThreadChatControllerState, TaskThreadSummary } from './StaffTaskAgentView.types';
import type { TaskTag } from '../../utils/taskTagsStore';
import './TaskAgent.css';

interface StaffTaskDetailPaneProps {
  allTasks: TaskTicket[];
  threadSummariesByTaskId: Record<string, TaskThreadSummary>;
  onSelectTask: (id: string | null) => void;
  selectedTask: TaskTicket | null;
  threadChat: TaskThreadChatControllerState;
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
  inlineCreateOpen: boolean;
  onSetInlineCreateOpen: (open: boolean) => void;
  mobileShowDetail: boolean;
  onBackToList: () => void;
  saveStatus: TaskSaveStatus;
  onOpenEditModal: (task: TaskTicket) => void;
  onMarkWorking: (task: TaskTicket) => Promise<void>;
  onOpenVerifyConfirm: () => void;
  onOpenDeleteConfirm: () => void;
  availableTags: TaskTag[];
  onCreateTag: (name: string, color: string) => void;
  onUpdateTagColor: (id: string, color: string) => void;
  onDeleteTag: (id: string) => void;
  onToggleTaskTag: (task: TaskTicket, tag: TaskTag) => void;
}

export const StaffTaskDetailPane: React.FC<StaffTaskDetailPaneProps> = ({
  allTasks,
  threadSummariesByTaskId,
  onSelectTask,
  selectedTask,
  threadChat,
  chatInput,
  onChatInputChange,
  onCreateQuickTask,
  inlineCreateOpen,
  onSetInlineCreateOpen,
  mobileShowDetail,
  onBackToList,
  saveStatus,
  onOpenEditModal,
  onMarkWorking,
  onOpenVerifyConfirm,
  onOpenDeleteConfirm,
  availableTags,
  onCreateTag,
  onUpdateTagColor,
  onDeleteTag,
  onToggleTaskTag,
}) => {
  const replySeqRef = useRef(0);
  const [replyRequest, setReplyRequest] = useState<{
    seq: number;
    message: WhatsAppMessageProps;
  } | null>(null);

  const handleReplyToTask = useCallback(() => {
    if (!selectedTask) return;
    const summary = buildTaskBriefSummary(selectedTask);
    const firstImg = summary.firstImageUrl ? resolveMediaUrl(summary.firstImageUrl) : undefined;
    const openingMsg = threadChat.messages.find(
      (m) =>
        m?.id &&
        !String(m.id).startsWith('legacy-') &&
        String(m.senderId || '').toLowerCase() !== 'system' &&
        String(m.senderName || '').toLowerCase() !== 'system'
    );
    const targetMsg: WhatsAppMessageProps = {
      id: openingMsg?.id || `task-brief-${selectedTask.id}`,
      senderId: openingMsg?.senderId || 'task',
      senderName: summary.creator || openingMsg?.senderName || 'Staff',
      content: summary.snippet,
      timestamp: openingMsg?.timestamp || '',
      isSelf: false,
      mediaUrl: firstImg,
      mediaType: firstImg ? 'image/jpeg' : undefined,
    };
    setReplyRequest({ seq: ++replySeqRef.current, message: targetMsg });
  }, [selectedTask, threadChat.messages]);

  const handleReplyQuoteFallback = useCallback((targetMsgId: string) => {
    if (!targetMsgId.startsWith('task-brief-') && !selectedTask) return false;
    const briefEl = document.querySelector('[data-testid="task-opening-brief-card"]') as HTMLElement | null;
    if (!briefEl) return false;
    briefEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    briefEl.classList.remove('task-brief-flash');
    void briefEl.offsetWidth;
    briefEl.classList.add('task-brief-flash');
    window.setTimeout(() => briefEl.classList.remove('task-brief-flash'), 1600);
    return true;
  }, [selectedTask]);

  if (!selectedTask) {
    return (
      <StaffTaskActionChat
        allTasks={allTasks}
        threadSummariesByTaskId={threadSummariesByTaskId}
        onSelectTask={onSelectTask}
        chatInput={chatInput}
        onChatInputChange={onChatInputChange}
        onCreateQuickTask={onCreateQuickTask}
        inlineCreateOpen={inlineCreateOpen}
        onSetInlineCreateOpen={onSetInlineCreateOpen}
        mobileShowDetail={mobileShowDetail}
        onBackToList={onBackToList}
        availableTags={availableTags}
        onCreateTag={onCreateTag}
        onUpdateTagColor={onUpdateTagColor}
        onDeleteTag={onDeleteTag}
      />
    );
  }

  const prog = computeTaskProgress(selectedTask);
  const creator = resolveTaskUserName(selectedTask.created_by);
  const location = selectedTask.metadata?.rec_at?.trim() || '';
  const participantCount = threadChat.members.length;
  const subtitleParts = [
    prog.label,
    location,
    creator ? `By ${creator}` : '',
    participantCount > 0 ? `${participantCount} participants` : '',
  ].filter(Boolean);

  const menuActions: WhatsAppChatMenuAction[] = [
    {
      id: 'edit-brief',
      label: 'Edit Brief',
      icon: <Edit3 size={15} />,
      onClick: () => onOpenEditModal(selectedTask),
    },
    ...(prog.colorState === 'slate'
      ? [
          {
            id: 'mark-working',
            label: 'Mark Working',
            icon: <Clock size={15} />,
            onClick: () => {
              void onMarkWorking(selectedTask);
            },
          },
        ]
      : []),
    ...(prog.colorState !== 'teal'
      ? [
          {
            id: 'mark-checked',
            label: 'Mark CHECKED',
            icon: <ShieldCheck size={15} />,
            onClick: onOpenVerifyConfirm,
          },
        ]
      : []),
    {
      id: 'delete-group-ticket',
      label: 'Delete Group Ticket',
      icon: <Trash2 size={15} />,
      variant: 'danger',
      onClick: onOpenDeleteConfirm,
    },
  ];

  const initials = (selectedTask.title || 'GT').slice(0, 2).toUpperCase();

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%', minWidth: 0 }}>
      <WhatsAppChatRoom
        key={selectedTask.id}
        channelId={threadChat.threadId || selectedTask.id}
        title={selectedTask.title}
        subtitle={subtitleParts.join(' • ')}
        avatarText={initials}
        isGroup={true}
        isAdmin={true}
        enableImageEditor={true}
        enableDocumentViewer={true}
        messages={threadChat.messages}
        currentUserId={threadChat.currentUserId || 'self'}
        members={threadChat.members}
        staffList={threadChat.staffList}
        onAddParticipants={threadChat.onAddParticipants}
        onRemoveMember={threadChat.onRemoveMember}
        onUpdateGroupInfo={threadChat.onUpdateGroupInfo}
        onUpdateGroupSettings={threadChat.onUpdateGroupSettings}
        onBack={onBackToList}
        onSendMessage={threadChat.onSendMessage}
        onSendImage={threadChat.onSendImage}
        onSendImages={threadChat.onSendImages}
        onSendDocument={threadChat.onSendDocument}
        onSendVoiceNote={threadChat.onSendVoiceNote}
        onDeleteMessage={threadChat.onDeleteMessage}
        onToggleDiscardMessage={threadChat.onToggleDiscardMessage}
        replyRequest={replyRequest}
        onReplyQuoteFallback={handleReplyQuoteFallback}
        menuActions={menuActions}
        customCardComponent={
          <TaskOpeningBriefCard
            task={selectedTask}
            saveStatus={saveStatus}
            availableTags={availableTags}
            onToggleTaskTag={onToggleTaskTag}
            onReplyToTask={handleReplyToTask}
          />
        }
      />
    </div>
  );
};
