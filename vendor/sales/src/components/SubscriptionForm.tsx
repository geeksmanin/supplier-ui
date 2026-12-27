import React from 'react';
import { useMediaQuery, ConfirmModal } from '@geeksman/core-ui';
import { SubscriptionFormDesktop } from './SubscriptionForm.desktop';
import { SubscriptionFormMobile } from './SubscriptionForm.mobile';
import { useSubscriptionForm } from '../hooks/useSubscriptionForm';

export { generateRandomLicenseKey } from './SubscriptionForm.types';
export type { SubscriptionAddonItem, SubscriptionFormProps } from './SubscriptionForm.types';

export const SubscriptionForm: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const {
    formProps,
    isDeleteModalOpen,
    setIsDeleteModalOpen,
    handleDeleteConfirm,
  } = useSubscriptionForm();

  return (
    <>
      {isDesktop ? <SubscriptionFormDesktop {...formProps} /> : <SubscriptionFormMobile {...formProps} />}
      <ConfirmModal
        isOpen={isDeleteModalOpen}
        title="Delete Subscription"
        message={`Are you sure you want to delete subscription "${formProps.subscriptionName}" (License: ${formProps.licenseNumber})? This action will soft-delete the subscription and remove it from all searches and listings.`}
        confirmText="Confirm Delete"
        variant="danger"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setIsDeleteModalOpen(false)}
      />
    </>
  );
};
