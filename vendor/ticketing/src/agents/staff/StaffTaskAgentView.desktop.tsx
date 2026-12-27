import React from 'react';
import { StaffTaskAgentLayoutProps } from './StaffTaskAgentView.types';
import { StaffTaskListPane } from './StaffTaskListPane';
import { StaffTaskDetailPane } from './StaffTaskDetailPane';
import './TaskAgent.css';

export const StaffTaskAgentViewDesktop: React.FC<StaffTaskAgentLayoutProps> = ({
  leftHeader,
  hideHeader,
  onBack,
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  loading,
  loadingMore,
  hasMore,
  onLoadMore,
  saveStatus,
  allTasks,
  filteredTasks,
  selectedTask,
  selectedTaskId,
  onSelectTask,
  threadSummariesByTaskId,
  threadChat,
  chatInput,
  onChatInputChange,
  onRefresh,
  onOpenNewModal,
  onOpenEditModal,
  onMarkWorking,
  onOpenVerifyConfirm,
  onOpenDeleteConfirm,
  onCreateQuickTask,
  inlineCreateOpen,
  onSetInlineCreateOpen,
  availableTags,
  selectedTagFilter,
  onSelectTagFilter,
  onCreateTag,
  onUpdateTagColor,
  onDeleteTag,
  onToggleTaskTag,
}) => (
  <div className="task-agent-shell">
    <StaffTaskListPane
      leftHeader={leftHeader}
      hideHeader={hideHeader}
      onBack={onBack}
      isMobile={false}
      hiddenMobile={false}
      search={search}
      onSearchChange={onSearchChange}
      statusFilter={statusFilter}
      onStatusFilterChange={onStatusFilterChange}
      loading={loading}
      loadingMore={loadingMore}
      hasMore={hasMore}
      onLoadMore={onLoadMore}
      allTasks={allTasks}
      filteredTasks={filteredTasks}
      selectedTaskId={selectedTaskId}
      threadSummariesByTaskId={threadSummariesByTaskId}
      onRefresh={onRefresh}
      onOpenNewModal={onOpenNewModal}
      onSelectTask={onSelectTask}
      availableTags={availableTags}
      selectedTagFilter={selectedTagFilter}
      onSelectTagFilter={onSelectTagFilter}
    />

    <StaffTaskDetailPane
      allTasks={allTasks}
      threadSummariesByTaskId={threadSummariesByTaskId}
      onSelectTask={onSelectTask}
      selectedTask={selectedTask}
      threadChat={threadChat}
      chatInput={chatInput}
      onChatInputChange={onChatInputChange}
      onCreateQuickTask={onCreateQuickTask}
      inlineCreateOpen={inlineCreateOpen}
      onSetInlineCreateOpen={onSetInlineCreateOpen}
      mobileShowDetail={false}
      onBackToList={() => {}}
      saveStatus={saveStatus}
      onOpenEditModal={onOpenEditModal}
      onMarkWorking={onMarkWorking}
      onOpenVerifyConfirm={onOpenVerifyConfirm}
      onOpenDeleteConfirm={onOpenDeleteConfirm}
      availableTags={availableTags}
      onCreateTag={onCreateTag}
      onUpdateTagColor={onUpdateTagColor}
      onDeleteTag={onDeleteTag}
      onToggleTaskTag={onToggleTaskTag}
    />
  </div>
);
