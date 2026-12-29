import React from 'react';
import { useMediaQuery, Loader, Button } from '@geeksman/core-ui';
import { Customer360Desktop } from './Customer360.desktop';
import { Customer360Mobile } from './Customer360.mobile';
import { SetupPortalLoginModal } from '../common/SetupPortalLoginModal';
import { useCustomer360View } from './useCustomer360View';

export * from './useCustomer360View';

export const Customer360: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const view = useCustomer360View();

  if (view.loading) {
    return <Loader fullscreen />;
  }

  if (view.error || !view.data) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <div style={{ textAlign: 'center', maxWidth: '400px', padding: '2rem', borderRadius: '12px' }}>
          <h3>Error Loading Profile</h3>
          <p>{view.error || 'Customer profile not found'}</p>
          <Button variant="secondary" type="button" onClick={view.onBack}>
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  return (
    <>
      {isDesktop ? (
        <Customer360Desktop {...view} data={view.data} />
      ) : (
        <Customer360Mobile {...view} data={view.data} />
      )}
      {view.portalModalProps.person && (
        <SetupPortalLoginModal
          key={view.portalModalProps.person.id}
          person={view.portalModalProps.person}
          onClose={view.portalModalProps.onClose}
          onSaveCredentials={view.portalModalProps.onSaveCredentials}
        />
      )}
    </>
  );
};
