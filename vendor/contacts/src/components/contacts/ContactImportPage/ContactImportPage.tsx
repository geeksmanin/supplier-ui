import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { ContactImportPageDesktop } from './ContactImportPage.desktop';
import { ContactImportPageMobile } from './ContactImportPage.mobile';
import { useContactImportPage, ContactImportPageProps } from './useContactImportPage';

export * from './useContactImportPage';

export const ContactImportPage: React.FC<ContactImportPageProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 769px)');
  const commonProps = useContactImportPage(props);

  return isDesktop ? (
    <ContactImportPageDesktop {...(commonProps as any)} />
  ) : (
    <ContactImportPageMobile {...(commonProps as any)} />
  );
};

export default ContactImportPage;
