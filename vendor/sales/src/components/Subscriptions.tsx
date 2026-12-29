import React from 'react';
import { useMediaQuery, ImportWizard, ConfirmModal } from '@geeksman/core-ui';
import { useSubscriptionsPage } from '../hooks/useSubscriptionsPage';
import { SubscriptionsDesktop } from './Subscriptions.desktop';
import { SubscriptionsMobile } from './Subscriptions.mobile';
import { RenewSubscriptionModal } from './RenewSubscriptionModal';
import { AssignSubscriptionModal } from './AssignSubscriptionModal';
import { SubscriptionViewModal } from './SubscriptionViewModal';

export * from './Subscriptions.types';

export const Subscriptions: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const {
    props,
    subToCancel, setSubToCancel, handleConfirmCancel,
    subToDelete, setSubToDelete, handleConfirmDelete,
    selectedSubForRenew, setSelectedSubForRenew,
    selectedSubForAssign, setSelectedSubForAssign,
    selectedViewSub, setSelectedViewSub,
    isImportOpen, setIsImportOpen,
    organisations, teams, staffList,
    fetchSubscriptions,
    handleRequestCancel,
    navigate,
  } = useSubscriptionsPage();

  return (
    <>
      {isDesktop ? <SubscriptionsDesktop {...props} /> : <SubscriptionsMobile {...props} />}
      <ConfirmModal
        isOpen={!!subToCancel}
        title="Cancel Subscription License"
        message={`Are you sure you want to cancel subscription "${subToCancel?.subscription_name}" (License: ${subToCancel?.license_number})? All associated add-on sub-licenses will also be cancelled.`}
        confirmText="Confirm Cancel"
        variant="danger"
        onConfirm={handleConfirmCancel}
        onCancel={() => setSubToCancel(null)}
      />
      <ConfirmModal
        isOpen={!!subToDelete}
        title="Delete Subscription"
        message={`Are you sure you want to delete subscription "${subToDelete?.subscription_name}" (License: ${subToDelete?.license_number})? This action will soft-delete the subscription and remove it from all searches and listings.`}
        confirmText="Confirm Delete"
        variant="danger"
        onConfirm={handleConfirmDelete}
        onCancel={() => setSubToDelete(null)}
      />
      {selectedSubForRenew && (
        <RenewSubscriptionModal
          isOpen={!!selectedSubForRenew}
          onClose={() => setSelectedSubForRenew(null)}
          subscription={selectedSubForRenew}
          onSuccess={fetchSubscriptions}
        />
      )}
      {selectedSubForAssign && (
        <AssignSubscriptionModal
          isOpen={!!selectedSubForAssign}
          onClose={() => setSelectedSubForAssign(null)}
          subscription={selectedSubForAssign}
          teams={teams}
          staffList={staffList}
          onSuccess={fetchSubscriptions}
        />
      )}
      <ImportWizard
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        entityType="subscriptions"
        onImportComplete={fetchSubscriptions}
      />
      <SubscriptionViewModal
        isOpen={!!selectedViewSub}
        onClose={() => setSelectedViewSub(null)}
        subscription={selectedViewSub}
        organisations={organisations}
        teams={teams}
        staffList={staffList}
        onEdit={(sub) => {
          setSelectedViewSub(null);
          navigate(`/subscriptions/${sub.id}/edit${window.location.search}`);
        }}
        onRenew={(sub) => {
          setSelectedViewSub(null);
          setSelectedSubForRenew(sub);
        }}
        onAssign={(sub) => {
          setSelectedViewSub(null);
          setSelectedSubForAssign(sub);
        }}
        onCancel={(sub) => {
          setSelectedViewSub(null);
          handleRequestCancel(sub.id);
        }}
      />
    </>
  );
};
