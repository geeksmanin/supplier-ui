import React from 'react';
import { ConfirmModal, useMediaQuery } from '@geeksman/core-ui';
import { TaskFormModal } from './TaskFormModal';
import { StaffTaskAgentViewProps } from './StaffTaskAgentView.types';
import { StaffTaskAgentViewDesktop } from './StaffTaskAgentView.desktop';
import { StaffTaskAgentViewMobile } from './StaffTaskAgentView.mobile';
import { useStaffTaskAgentView } from './useStaffTaskAgentView';

export const StaffTaskAgentView: React.FC<StaffTaskAgentViewProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const {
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
  } = useStaffTaskAgentView(props);

  return (
    <>
      {isDesktop ? <StaffTaskAgentViewDesktop {...layoutProps} /> : <StaffTaskAgentViewMobile {...layoutProps} />}
      <TaskFormModal
        key={editingTask?.id || 'new'}
        isOpen={modalOpen}
        editingTask={editingTask}
        saving={saving}
        availableTags={availableTags}
        onClose={() => setModalOpen(false)}
        onSubmit={handleModalSubmit}
      />
      <ConfirmModal
        key={selectedTask ? `verify-${selectedTask.id}` : 'verify-none'}
        isOpen={verifyConfirmOpen}
        title="Mark Group Ticket as CHECKED?"
        message="This will mark the Group Ticket as verified and resolved."
        confirmText="Yes, Mark CHECKED"
        cancelText="Cancel"
        onConfirm={handleConfirmVerify}
        onCancel={() => setVerifyConfirmOpen(false)}
      />
      <ConfirmModal
        key={selectedTask ? `delete-${selectedTask.id}` : 'delete-none'}
        isOpen={deleteConfirmOpen}
        title="Delete Group Ticket?"
        message={`Are you sure you want to delete "${selectedTask?.title || 'this Group Ticket'}"? This action cannot be undone.`}
        confirmText="Yes, Delete"
        cancelText="Cancel"
        variant="danger"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteConfirmOpen(false)}
      />
    </>
  );
};
