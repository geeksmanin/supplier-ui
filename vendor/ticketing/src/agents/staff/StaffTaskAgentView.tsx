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
    saving,
    verifyConfirmOpen,
    setVerifyConfirmOpen,
    selectedTask,
    createTask,
    uploadTaskFiles,
    saveTaskUpdate,
    verifyTaskChecked,
    setMobileShowDetail,
  } = useStaffTaskAgentView(props);

  return (
    <>
      {isDesktop ? <StaffTaskAgentViewDesktop {...layoutProps} /> : <StaffTaskAgentViewMobile {...layoutProps} />}
      <TaskFormModal
        key={editingTask?.id || 'new'}
        isOpen={modalOpen}
        editingTask={editingTask}
        saving={saving}
        onClose={() => setModalOpen(false)}
        onSubmit={async (data) => {
          if (editingTask) {
            const uploaded = data.files?.length ? await uploadTaskFiles(data.files) : [];
            const nextImages = [...(data.images || []), ...uploaded];
            await saveTaskUpdate(editingTask.id, {
              title: data.title,
              description: data.description,
              images: nextImages,
              metadata: { ...(editingTask.metadata || {}), rec_at: data.description, items: data.items },
            });
          } else {
            await createTask(data);
            setMobileShowDetail(true);
          }
          setModalOpen(false);
        }}
      />
      <ConfirmModal
        isOpen={verifyConfirmOpen}
        title="Mark Task as CHECKED?"
        message="This will mark the task as verified and resolved."
        confirmText="Yes, Mark CHECKED"
        cancelText="Cancel"
        onConfirm={async () => {
          setVerifyConfirmOpen(false);
          if (selectedTask) await verifyTaskChecked(selectedTask);
        }}
        onCancel={() => setVerifyConfirmOpen(false)}
      />
    </>
  );
};
