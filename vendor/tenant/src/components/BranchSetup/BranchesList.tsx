import React from 'react';
import { ConfirmModal } from '@geeksman/core-ui';
import { BranchesListDesktop } from './BranchesList.desktop';
import { BranchesListMobile } from './BranchesList.mobile';
import { useBranchesList } from './useBranchesList';

export const BranchesList: React.FC = () => {
  const {
    isDesktop,
    branches,
    loading,
    deleteTargetId,
    setDeleteTargetId,
    onRefresh,
    onDelete,
    handleConfirmDelete,
    onCreate,
    onEdit,
  } = useBranchesList();

  const props = {
    branches,
    loading,
    onRefresh,
    onDelete,
    onCreate,
    onEdit,
  };

  return (
    <>
      {isDesktop ? <BranchesListDesktop {...props} /> : <BranchesListMobile {...props} />}
      <ConfirmModal
        isOpen={!!deleteTargetId}
        title="Delete Branch"
        message="Are you sure you want to delete this branch? Orders and staff associated with this branch may be impacted."
        confirmText="Delete"
        variant="danger"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTargetId(null)}
      />
    </>
  );
};
