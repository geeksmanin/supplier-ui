import React, { useEffect } from 'react';
import { useMediaQuery, useShortcutAction, useShortcutScope } from '@geeksman/core-ui';
import type { PicklistManagerFormModalProps } from './PicklistManager.types';
import { PicklistManagerFormModalDesktop } from './PicklistManagerFormModal.desktop';
import { PicklistManagerFormModalMobile } from './PicklistManagerFormModal.mobile';

export const PicklistManagerFormModal: React.FC<PicklistManagerFormModalProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const { showModal, setShowModal, isViewOnly, nameInputRef } = props;

  useEffect(() => {
    if (showModal && !isViewOnly) {
      setTimeout(() => {
        nameInputRef.current?.focus();
        nameInputRef.current?.select();
      }, 50);
    }
  }, [showModal, isViewOnly, nameInputRef]);

  useShortcutScope('modal:picklist-manager', showModal);
  useShortcutAction('modal.picklist_manager.close', () => setShowModal(false), {
    scope: 'modal:picklist-manager',
    defaultShortcut: 'escape',
    label: 'Close Picklist Modal',
    allowInInput: true,
    enabled: showModal,
  });

  return isDesktop ? <PicklistManagerFormModalDesktop {...props} /> : <PicklistManagerFormModalMobile {...props} />;
};
