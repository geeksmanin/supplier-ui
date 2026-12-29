import React from 'react';
import { useMediaQuery, ConfirmModal } from '@geeksman/core-ui';
import { SubscriptionViewPageDesktop } from './SubscriptionViewPage.desktop';
import { SubscriptionViewPageMobile } from './SubscriptionViewPage.mobile';
import { SubscriptionViewLoadingState, SubscriptionViewErrorState } from './SubscriptionViewSections';
import { RenewSubscriptionModal } from './RenewSubscriptionModal';
import { AssignSubscriptionModal } from './AssignSubscriptionModal';
import { useSubscriptionViewPage } from '../hooks/useSubscriptionViewPage';

export const SubscriptionViewPage: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const {
    loading, error, subscription, organisations, teams, staffList, copied,
    showMoreActions, setShowMoreActions, isRenewModalOpen, setIsRenewModalOpen,
    isAssignModalOpen, setIsAssignModalOpen, isCancelModalOpen, setIsCancelModalOpen,
    isDeleteModalOpen, setIsDeleteModalOpen, handleBack, handleEdit, handleNavigate,
    handleCopyLicense, fetchSubscription, handleConfirmCancel, handleConfirmDelete,
  } = useSubscriptionViewPage();

  if (loading) return <SubscriptionViewLoadingState isDesktop={isDesktop} />;
  if (error || !subscription) {
    return <SubscriptionViewErrorState error={error} onBack={handleBack} onRetry={fetchSubscription} />;
  }

  const commonProps = {
    subscription, organisations, teams, staffList, copied, showMoreActions,
    onToggleMoreActions: () => setShowMoreActions(prev => !prev),
    onCopyLicense: handleCopyLicense,
    onNavigate: handleNavigate,
    onEdit: handleEdit,
    onRenew: () => setIsRenewModalOpen(true),
    onAssign: () => setIsAssignModalOpen(true),
    onCancel: () => setIsCancelModalOpen(true),
    onDelete: () => setIsDeleteModalOpen(true),
    onBack: handleBack,
  };

  return (
    <>
      {isDesktop ? <SubscriptionViewPageDesktop {...commonProps} /> : <SubscriptionViewPageMobile {...commonProps} />}
      {isRenewModalOpen && (
        <RenewSubscriptionModal
          isOpen={isRenewModalOpen}
          onClose={() => setIsRenewModalOpen(false)}
          subscription={subscription}
          onSuccess={() => { setIsRenewModalOpen(false); fetchSubscription(); }}
        />
      )}
      {isAssignModalOpen && (
        <AssignSubscriptionModal
          isOpen={isAssignModalOpen}
          onClose={() => setIsAssignModalOpen(false)}
          subscription={subscription}
          teams={teams}
          staffList={staffList}
          onSuccess={() => { setIsAssignModalOpen(false); fetchSubscription(); }}
        />
      )}
      <ConfirmModal
        isOpen={isCancelModalOpen}
        title="Cancel Subscription License"
        message={`Are you sure you want to cancel subscription "${subscription.subscription_name}" (License: ${subscription.license_number})?`}
        confirmText="Confirm Cancel"
        variant="danger"
        onConfirm={handleConfirmCancel}
        onCancel={() => setIsCancelModalOpen(false)}
      />
      <ConfirmModal
        isOpen={isDeleteModalOpen}
        title="Delete Subscription"
        message={`Are you sure you want to delete subscription "${subscription.subscription_name}" (License: ${subscription.license_number})?`}
        confirmText="Confirm Delete"
        variant="danger"
        onConfirm={handleConfirmDelete}
        onCancel={() => setIsDeleteModalOpen(false)}
      />
    </>
  );
};
