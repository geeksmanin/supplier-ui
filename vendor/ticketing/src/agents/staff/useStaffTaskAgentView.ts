import { useState, useMemo, useEffect } from 'react';
import { useStaffTaskAgent, TaskTicket } from '../hooks/useStaffTaskAgent';
import { useTaskTags } from '../hooks/useTaskTags';
import {
  getRegisteredTaskParsers,
  getEnabledTaskParserIds,
  setEnabledTaskParserIds,
} from '../../utils/taskMessageParserRegistry';
import type { TaskTag } from '../../utils/taskTagsStore';
import { StaffTaskAgentViewProps } from './StaffTaskAgentView.types';

export function useStaffTaskAgentView({
  leftHeader,
  messages = [],
  onPostMessage,
  tagsClient,
}: StaffTaskAgentViewProps) {
  const {
    tasks,
    filteredTasks,
    selectedTask,
    selectedTaskId,
    setSelectedTaskId,
    selectedLocation,
    setSelectedLocation,
    loading,
    saving,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    fetchTasks,
    uploadTaskFiles,
    createTask,
    createTaskFromParsed,
    saveTaskUpdate,
    toggleItemDone,
    setItemQty,
    attachItemPhoto,
    attachTaskPhotos,
    postTaskChatUpdate,
    commitOperationalUpdate,
    toggleTaskTag,
    verifyTaskChecked,
  } = useStaffTaskAgent();

  const [chatInput, setChatInput] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [inlineCreateOpen, setInlineCreateOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskTicket | null>(null);
  const [verifyConfirmOpen, setVerifyConfirmOpen] = useState(false);
  const [mobileShowDetail, setMobileShowDetail] = useState(false);
  const [enabledParserIds, setEnabledParserIds] = useState<string[]>(() => getEnabledTaskParserIds());
  const registeredParsers = useMemo(() => getRegisteredTaskParsers(), []);
  const { availableTags, createTag, updateTagColor, deleteTag } = useTaskTags(tagsClient);
  const [selectedTagFilter, setSelectedTagFilter] = useState<string | null>(null);

  const visibleFilteredTasks = useMemo(() => {
    if (!selectedTagFilter) return filteredTasks;
    return filteredTasks.filter((t) =>
      (t.metadata?.tags || []).some((tg) => tg.id === selectedTagFilter)
    );
  }, [filteredTasks, selectedTagFilter]);

  const handleToggleParser = (id: string) => {
    setEnabledParserIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      setEnabledTaskParserIds(next);
      return next;
    });
  };

  const selectedItems = useMemo(
    () => (Array.isArray(selectedTask?.metadata?.items) ? selectedTask!.metadata!.items! : []),
    [selectedTask]
  );

  const locationCounts = useMemo(() => {
    const map = new Map<string, number>();
    selectedItems.forEach((it) => {
      map.set(it.location, (map.get(it.location) || 0) + 1);
    });
    return Array.from(map.entries());
  }, [selectedItems]);

  const visibleItems = useMemo(() => {
    if (selectedLocation === 'ALL') return selectedItems;
    return selectedItems.filter((it) => it.location === selectedLocation);
  }, [selectedItems, selectedLocation]);

  const handleSendCommonChat = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed || !onPostMessage) return;
    setChatInput('');
    await onPostMessage(trimmed);
  };

  const layoutProps = {
    leftHeader,
    search,
    onSearchChange: setSearch,
    statusFilter,
    onStatusFilterChange: setStatusFilter,
    loading,
    saving,
    allTasks: tasks,
    filteredTasks: visibleFilteredTasks,
    selectedTask,
    selectedTaskId,
    onSelectTask: (id: string | null) => {
      setSelectedTaskId(id);
      setMobileShowDetail(true);
    },
    selectedLocation,
    onSelectLocation: setSelectedLocation,
    locationCounts,
    visibleItems,
    totalItemsCount: selectedItems.length,
    messages,
    chatInput,
    onChatInputChange: setChatInput,
    onSendCommonChat: handleSendCommonChat,
    onRefresh: () => fetchTasks(true),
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
    onOpenVerifyConfirm: () => setVerifyConfirmOpen(true),
    onConvertToTask: (p: any, files?: File[], tags?: TaskTag[]) => createTaskFromParsed(p, files, tags),
    onCreateQuickTask: (input: { title: string; description?: string; rawText?: string; files?: File[]; tags?: TaskTag[] }) => createTask(input),
    onAttachTaskPhotos: attachTaskPhotos,
    onPostTaskChatUpdate: postTaskChatUpdate,
    onCommitOperationalUpdate: commitOperationalUpdate,
    onToggleItemDone: toggleItemDone,
    onSetItemQty: setItemQty,
    onAttachItemPhoto: attachItemPhoto,
    mobileShowDetail,
    onBackToList: () => setMobileShowDetail(false),
    registeredParsers,
    enabledParserIds,
    onToggleParser: handleToggleParser,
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

  useEffect(() => {
    const active = Boolean(mobileShowDetail && selectedTask);
    window.dispatchEvent(
      new CustomEvent('samwad_agent_mobile_detail_header', { detail: { active } }),
    );
    return () => {
      window.dispatchEvent(
        new CustomEvent('samwad_agent_mobile_detail_header', { detail: { active: false } }),
      );
    };
  }, [mobileShowDetail, selectedTask]);

  return {
    layoutProps,
    modalOpen,
    setModalOpen,
    editingTask,
    saving,
    verifyConfirmOpen,
    setVerifyConfirmOpen,
    selectedTask,
    createTask,
    uploadTaskFiles,
    saveTaskUpdate,
    verifyTaskChecked,
    setMobileShowDetail,
  };
}

