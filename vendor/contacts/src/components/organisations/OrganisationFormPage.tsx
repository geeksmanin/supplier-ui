import React from 'react';
import { useMediaQuery, Loader } from '@geeksman/core-ui';
import { GstCaptchaModal } from '../gst/GstCaptchaModal';
import { OrganisationFormPageDesktop } from './OrganisationFormPage.desktop';
import { OrganisationFormPageMobile } from './OrganisationFormPage.mobile';
import { useOrganisationFormPage } from './hooks/useOrganisationFormPage';

export const OrganisationFormPage: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const {
    loading,
    props,
    showCaptchaModal,
    setShowCaptchaModal,
    gstin,
    handleOfficialGstSuccess,
  } = useOrganisationFormPage();

  if (loading) {
    return (
      <div style={{ padding: '4rem 2rem', textAlign: 'center' }}>
        <Loader message="Loading Organisation Profile..." size="sm" variant="spinner" />
      </div>
    );
  }

  return (
    <>
      {isDesktop ? (
        <OrganisationFormPageDesktop {...props} />
      ) : (
        <OrganisationFormPageMobile {...props} />
      )}
      <GstCaptchaModal
        isOpen={showCaptchaModal}
        gstin={gstin}
        onClose={() => setShowCaptchaModal(false)}
        onSuccess={handleOfficialGstSuccess}
      />
    </>
  );
};
