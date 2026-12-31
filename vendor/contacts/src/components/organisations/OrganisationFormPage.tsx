import React from 'react';
import { useMediaQuery, Loader, ConfirmModal } from '@geeksman/core-ui';
import { GstCaptchaModal } from '../gst/GstCaptchaModal';
import { OrganisationFormPageDesktop } from './OrganisationFormPage.desktop';
import { OrganisationFormPageMobile } from './OrganisationFormPage.mobile';
import { useOrganisationFormPage } from './hooks/useOrganisationFormPage';
import { useOrganisationFormDesktopDrafts } from './hooks/useOrganisationFormDesktopDrafts';

export const OrganisationFormPage: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const {
    loading,
    props,
    showCaptchaModal,
    setShowCaptchaModal,
    gstin,
    pan,
    handleOfficialGstSuccess,
    showSharedConfirmModal,
    setShowSharedConfirmModal,
    sharedConflictMessage,
    handleConfirmSharedStatutory,
  } = useOrganisationFormPage();
  const desktopDrafts = useOrganisationFormDesktopDrafts(props);

  if (loading) {
    return (
      <div style={{ padding: '4rem 2rem', textAlign: 'center' }}>
        <Loader fullscreen message="Loading Organisation Profile..." size="sm" variant="spinner" />
      </div>
    );
  }

  return (
    <>
      {isDesktop ? (
        <OrganisationFormPageDesktop {...props} desktopDrafts={desktopDrafts} />
      ) : (
        <OrganisationFormPageMobile {...props} />
      )}
      <GstCaptchaModal
        isOpen={showCaptchaModal}
        gstin={gstin}
        onClose={() => setShowCaptchaModal(false)}
        onSuccess={handleOfficialGstSuccess}
      />
      <ConfirmModal
        key={gstin || pan || 'shared-statutory-page'}
        isOpen={showSharedConfirmModal}
        title="Shared GSTIN / PAN Confirmation"
        message={sharedConflictMessage}
        confirmText="Save Anyway"
        cancelText="Cancel"
        onConfirm={handleConfirmSharedStatutory}
        onCancel={() => setShowSharedConfirmModal(false)}
      />
    </>
  );
};
