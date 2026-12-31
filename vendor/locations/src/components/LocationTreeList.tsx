import React from 'react';
import { ConfirmModal } from '@geeksman/core-ui';
import { LocationTreeListDesktop } from './LocationTreeList.desktop';
import { LocationTreeListMobile } from './LocationTreeList.mobile';
import { useLocationTreeListPage } from '../hooks/useLocationTreeListPage';

export const LocationTreeList: React.FC = () => {
  const { isDesktop, deleteId, setDeleteId, handleConfirmDelete, viewProps } = useLocationTreeListPage();

  return (
    <>
      <style>{`
        @keyframes rowFlash {
          0% { background-color: rgba(59, 130, 246, 0.25); }
          100% { background-color: transparent; }
        }
        .row-flash-highlight {
          animation: rowFlash 2s ease-out;
        }
      `}</style>
      {isDesktop ? <LocationTreeListDesktop {...viewProps} /> : <LocationTreeListMobile {...viewProps} />}

      <ConfirmModal
        isOpen={!!deleteId}
        title="Delete Location?"
        message="Are you sure you want to delete this location? Ensure it has no child locations or active inventory."
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteId(null)}
        confirmText="Delete"
        variant="danger"
      />
    </>
  );
};

export default LocationTreeList;
