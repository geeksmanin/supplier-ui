import { useState, useMemo, useEffect } from 'react';
import { useToast } from '@geeksman/core-ui';
import { useStaffTaskAgent, TaskTicket } from '../hooks/useStaffTaskAgent';
import { useStaffTaskThreadChat } from '../hooks/useStaffTaskThreadChat';
import { useTaskTags } from '../hooks/useTaskTags';
import { StaffTaskAgentLayoutProps, StaffTaskAgentViewProps } from './StaffTaskAgentView.types';
import type { TaskFormSubmitData } from './TaskFormModal.types';

export function useStaffTaskAgentView({
  leftHeader,
  hideHeader = false,
  onBack,
  messages = [],
  onPostMessage,
  tagsClient,
  threadClient,
}: StaffTaskAgentViewProps) {
  const { showToast } = useToast();
  const {
    tasks,
    filteredTasks,
    selectedTask,
    selectedTaskId,
    setSelectedTaskId,
    loading,
    loadingMore,
    hasMore,
    saving,
    saveStatus,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    threadSummariesByTaskId,
    clearTaskUnread,
    applyThreadActivity,
    fetchTasks,
    loadMoreTasks,
    uploadTaskFiles,
    createTask,
    saveTaskUpdate,
    toggleTaskTag,
    markTaskWorking,
    verifyTaskChecked,
    deleteTask,
  } = useStaffTaskAgent(threadClient);

  const threadChat = useStaffTaskThreadChat({
    selectedTask,
    threadClient,
    onUnreadCleared: clearTaskUnread,
    onThreadActivity: applyThreadActivity,
    showToast,
  });

  const [chatInput, setChatInput] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [inlineCreateOpen, setInlineCreateOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskTicket | null>(null);
  const [verifyConfirmOpen, setVerifyConfirmOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [mobileShowDetail, setMobileShowDetail] = useState(false);

  const { availableTags, createTag, updateTagColor, deleteTag } = useTaskTags(tagsClient);
  const [selectedTagFilter, setSelectedTagFilter] = useState<string | null>(null);

  const visibleFilteredTasks = useMemo(() => {
    if (!selectedTagFilter) return filteredTasks;
    return filteredTasks.filter((t) =>
      (t.metadata?.tags || []).some((tg) => tg.id === selectedTagFilter)
    );
  }, [filteredTasks, selectedTagFilter]);

  const handleSendCommonChat = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed || !onPostMessage) return;
    setChatInput('');
    await onPostMessage(trimmed);
  };

  useEffect(() => {
    const active = Boolean(mobileShowDetail && (selectedTask || inlineCreateOpen));
    window.dispatchEvent(
      new CustomEvent('samwad_agent_mobile_detail_header', { detail: { active } })
    );
    return () => {
      window.dispatchEvent(
        new CustomEvent('samwad_agent_mobile_detail_header', { detail: { active: false } })
      );
    };
  }, [mobileShowDetail, selectedTask, inlineCreateOpen]);

  const layoutProps: StaffTaskAgentLayoutProps = {
    leftHeader,
    hideHeader,
    onBack,
    search,
    onSearchChange: setSearch,
    statusFilter,
    onStatusFilterChange: setStatusFilter,
    loading,
    loadingMore,
    hasMore,
    onLoadMore: () => { void loadMoreTasks(); },
    saving,
    saveStatus,
    allTasks: tasks,
    filteredTasks: visibleFilteredTasks,
    selectedTask,
    selectedTaskId,
    onSelectTask: (id: string | null) => {
      setSelectedTaskId(id);
      setMobileShowDetail(true);
    },
    threadSummariesByTaskId,
    threadChat,
    messages,
    chatInput,
    onChatInputChange: setChatInput,
    onSendCommonChat: handleSendCommonChat,
    onRefresh: () => { void fetchTasks(true); },
    onOpenNewModal: () => {
      setSelectedTaskId(null);
      setInlineCreateOpen(true);
      setMobileShowDetail(true);
    },
    inlineCreateOpen,
    onSetInlineCreateOpen: setInlineCreateOpen,
    onOpenEditModal: (task: TaskTicket) => {
      setEditingTask(task);
      setModalOpen(true);
    },
    onMarkWorking: markTaskWorking,
    onOpenVerifyConfirm: () => setVerifyConfirmOpen(true),
    onOpenDeleteConfirm: () => setDeleteConfirmOpen(true),
    onCreateQuickTask: createTask,
    mobileShowDetail,
    onBackToList: () => setMobileShowDetail(false),
    availableTags,
    selectedTagFilter,
    onSelectTagFilter: setSelectedTagFilter,
    onCreateTag: (name: string, color: string) => { void createTag(name, color); },
    onUpdateTagColor: (id: string, color: string) => { void updateTagColor(id, color); },
    onDeleteTag: (id: string) => {
      void deleteTag(id);
      if (selectedTagFilter === id) setSelectedTagFilter(null);
    },
    onToggleTaskTag: toggleTaskTag,
  };

  const handleModalSubmit = async (data: TaskFormSubmitData) => {
    if (editingTask) {
      const uploadedRes = data.files?.length ? await uploadTaskFiles(data.files) : { uploaded: [] };
      const nextImages = [...(data.images || []), ...uploadedRes.uploaded];
      const nextMeta = {
        ...(editingTask.metadata || {}),
        ...(data.recAt !== undefined ? { rec_at: data.recAt } : {}),
        ...(data.tags ? { tags: data.tags } : {}),
      };
      const updated = await saveTaskUpdate(editingTask.id, {
        title: data.title,
        description: data.description,
        images: nextImages,
        metadata: nextMeta,
      });
      if (updated) setModalOpen(false);
    } else {
      const created = await createTask({
        title: data.title,
        description: data.description,
        recAt: data.recAt,
        rawText: data.description,
        images: data.images,
        files: data.files,
        tags: data.tags,
      });
      if (created) {
        setMobileShowDetail(true);
        setModalOpen(false);
      }
    }
  };

  const handleConfirmVerify = async () => {
    setVerifyConfirmOpen(false);
    if (selectedTask) await verifyTaskChecked(selectedTask);
  };

  const handleConfirmDelete = async () => {
    setDeleteConfirmOpen(false);
    if (selectedTask) {
      const ok = await deleteTask(selectedTask);
      if (ok) setMobileShowDetail(false);
    }
  };

  return {
    layoutProps,
    modalOpen,
    setModalOpen,
    editingTask,
    availableTags,
    saving,
    verifyConfirmOpen,
    setVerifyConfirmOpen,
    deleteConfirmOpen,
    setDeleteConfirmOpen,
    selectedTask,
    handleModalSubmit,
    handleConfirmVerify,
    handleConfirmDelete,
  };
}
