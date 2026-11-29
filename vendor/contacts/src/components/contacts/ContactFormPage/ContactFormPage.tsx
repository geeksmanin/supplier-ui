import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { ContactFormPageDesktop } from './ContactFormPage.desktop';
import { ContactFormPageMobile } from './ContactFormPage.mobile';
import { useContactFormPage } from './useContactFormPage';

export * from './useContactFormPage';

export const ContactFormPage: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const { desktopProps, mobileProps, cancelModal } = useContactFormPage();

  return (
    <>
      {cancelModal}
      {isDesktop ? (
        <ContactFormPageDesktop {...desktopProps} />
      ) : (
        <ContactFormPageMobile {...mobileProps} />
      )}
    </>
  );
};

export default ContactFormPage;
