import React from 'react';
import { useProfileView } from '../hooks/useProfileView';
import { ProfileMobile } from './ProfileMobile';
import { ProfileDesktop } from './Profile.desktop';

export const Profile: React.FC = () => {
  const {
    isMobile,
    appVersion,
    checking,
    updating,
    updateResult,
    error,
    updateSuccessMsg,
    userEmail,
    tenantCode,
    handleCheckUpdates,
    handleTriggerUpdate,
  } = useProfileView();

  if (isMobile) {
    return <ProfileMobile />;
  }

  return (
    <ProfileDesktop
      appVersion={appVersion}
      checking={checking}
      updating={updating}
      updateResult={updateResult}
      error={error}
      updateSuccessMsg={updateSuccessMsg}
      userEmail={userEmail}
      tenantCode={tenantCode}
      handleCheckUpdates={handleCheckUpdates}
      handleTriggerUpdate={handleTriggerUpdate}
    />
  );
};
