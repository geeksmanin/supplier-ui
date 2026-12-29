import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { ContactListDesktop } from './ContactList.desktop';
import { ContactListMobile } from './ContactList.mobile';
import { ContactListDrawers } from './ContactListDrawers';
import { SetupPortalLoginModal } from '../../common/SetupPortalLoginModal';
import { useContactList, ContactListProps } from './useContactList';

export * from './useContactList';

export const ContactList: React.FC<ContactListProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const { viewProps, drawerProps, portalModalProps } = useContactList(props);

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
      {isDesktop ? (
        <ContactListDesktop {...viewProps} />
      ) : (
        <ContactListMobile {...viewProps} />
      )}
      <ContactListDrawers {...drawerProps} />
      {portalModalProps.person && (
        <SetupPortalLoginModal
          key={portalModalProps.person.id}
          person={portalModalProps.person}
          onClose={portalModalProps.onClose}
          onSaveCredentials={portalModalProps.onSaveCredentials}
        />
      )}
    </>
  );
};

export default ContactList;
