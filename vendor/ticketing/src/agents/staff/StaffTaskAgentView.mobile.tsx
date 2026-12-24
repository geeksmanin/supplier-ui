import React from 'react';
import { StaffTaskAgentLayoutProps } from './StaffTaskAgentView.types';
import { StaffTaskListPane } from './StaffTaskListPane';
import { StaffTaskDetailPane } from './StaffTaskDetailPane';
import './TaskAgent.css';

export const StaffTaskAgentViewMobile: React.FC<StaffTaskAgentLayoutProps> = ({
  leftHeader,
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  loading,
  saving,
  allTasks,
  filteredTasks,
  selectedTask,
  selectedTaskId,
  onSelectTask,
  selectedLocation,
  onSelectLocation,
  locationCounts,
  visibleItems,
  totalItemsCount,
  messages,
  chatInput,
  onChatInputChange,
  onSendCommonChat,
  onRefresh,
  onOpenNewModal,
  onOpenEditModal,
  onOpenVerifyConfirm,
  onConvertToTask,
  onCreateQuickTask,
  inlineCreateOpen,
  onSetInlineCreateOpen,
  onAttachTaskPhotos,
  onPostTaskChatUpdate,
  onCommitOperationalUpdate,
  onToggleItemDone,
  onSetItemQty,
  onAttachItemPhoto,
  mobileShowDetail,
  onBackToList,
  registeredParsers,
  enabledParserIds,
  onToggleParser,
  availableTags,
  selectedTagFilter,
  onSelectTagFilter,
  onCreateTag,
  onUpdateTagColor,
  onDeleteTag,
  onToggleTaskTag,
}) => (
  <div className="task-agent-shell task-agent-shell--mobile">
    {!mobileShowDetail ? (
      <StaffTaskListPane
        leftHeader={leftHeader}
        hiddenMobile={false}
        search={search}
        onSearchChange={onSearchChange}
        statusFilter={statusFilter}
        onStatusFilterChange={onStatusFilterChange}
        loading={loading}
        allTasks={allTasks}
        filteredTasks={filteredTasks}
        selectedTaskId={selectedTaskId}
        onRefresh={onRefresh}
        onOpenNewModal={onOpenNewModal}
        onSelectTask={onSelectTask}
        registeredParsers={registeredParsers}
        enabledParserIds={enabledParserIds}
        onToggleParser={onToggleParser}
        availableTags={availableTags}
        selectedTagFilter={selectedTagFilter}
        onSelectTagFilter={onSelectTagFilter}
      />
    ) : (
      <StaffTaskDetailPane
        allTasks={allTasks}
        onSelectTask={onSelectTask}
        selectedTask={selectedTask}
        selectedLocation={selectedLocation}
        onSelectLocation={onSelectLocation}
        locationCounts={locationCounts}
        visibleItems={visibleItems}
        totalItemsCount={totalItemsCount}
        messages={messages}
        chatInput={chatInput}
        onChatInputChange={onChatInputChange}
        onSendCommonChat={onSendCommonChat}
        onConvertToTask={onConvertToTask}
        onCreateQuickTask={onCreateQuickTask}
        inlineCreateOpen={inlineCreateOpen}
        onSetInlineCreateOpen={onSetInlineCreateOpen}
        onAttachTaskPhotos={onAttachTaskPhotos}
        onPostTaskChatUpdate={onPostTaskChatUpdate}
        onCommitOperationalUpdate={onCommitOperationalUpdate}
        mobileShowDetail={true}
        onBackToList={onBackToList}
        saving={saving}
        onOpenEditModal={onOpenEditModal}
        onOpenNewModal={onOpenNewModal}
        onOpenVerifyConfirm={onOpenVerifyConfirm}
        onToggleItemDone={onToggleItemDone}
        onSetItemQty={onSetItemQty}
        onAttachItemPhoto={onAttachItemPhoto}
        registeredParsers={registeredParsers}
        enabledParserIds={enabledParserIds}
        onToggleParser={onToggleParser}
        availableTags={availableTags}
        onCreateTag={onCreateTag}
        onUpdateTagColor={onUpdateTagColor}
        onDeleteTag={onDeleteTag}
        onToggleTaskTag={onToggleTaskTag}
      />
    )}
  </div>
);

