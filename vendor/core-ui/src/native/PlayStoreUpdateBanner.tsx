import React, { useEffect, useState } from 'react';
import { checkPlayStoreUpdate, triggerPlayStoreUpdate } from './appInstallSource';
import { GooglePlayStyleUpdateSheet } from './GooglePlayStyleUpdateSheet';

export interface PlayStoreUpdateBannerProps {
  appName?: string;
  appIconUrl?: string;
  bottomOffset?: number;
}

export const PlayStoreUpdateBanner: React.FC<PlayStoreUpdateBannerProps> = ({
  appName = 'App',
  appIconUrl,
}) => {
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    let active = true;
    const check = async () => {
      const status = await checkPlayStoreUpdate();
      if (active && status.updateAvailable) {
        setUpdateAvailable(true);
      }
    };
    void check();
    return () => {
      active = false;
    };
  }, []);

  if (!updateAvailable || dismissed) return null;

  const handleUpdate = async () => {
    setUpdating(true);
    try {
      await triggerPlayStoreUpdate();
    } finally {
      setUpdating(false);
    }
  };

  return (
    <GooglePlayStyleUpdateSheet
      isOpen={true}
      source="playstore"
      appName={appName}
      appIconUrl={appIconUrl}
      primaryLabel={updating ? 'Updating…' : 'Update'}
      secondaryLabel="Later"
      updating={updating}
      onPrimaryAction={() => {
        void handleUpdate();
      }}
      onDismiss={() => setDismissed(true)}
      testId="play-store-update-banner"
    />
  );
};
