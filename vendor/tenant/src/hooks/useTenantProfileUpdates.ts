import { useEffect, useState } from 'react';
import { apiClient } from '@geeksman/core-ui';
import { fetchTenantSetupStatus } from './useTenantWorkspaceInit';

export async function checkTenantUpdatesApi() {
  const res = await apiClient.get('/tenant/check-updates');
  return res.data?.data || null;
}

export interface UseTenantProfileUpdatesResult {
  appVersion: string;
  checking: boolean;
  updateResult: any;
  error: string;
  updatesEnabled: boolean;
  handleCheckUpdates: () => Promise<void>;
}

const showUpdateNotification = (latestVersion: string) => {
  if (!('Notification' in window)) return;

  const trigger = () => {
    new Notification('Geeksman OS Update Available', {
      body: `A new version ${latestVersion} is ready to install. Click here to view release details.`,
      icon: '/favicon.png',
    });
  };

  if (Notification.permission === 'granted') {
    trigger();
  } else if (Notification.permission !== 'denied') {
    Notification.requestPermission().then((permission) => {
      if (permission === 'granted') {
        trigger();
      }
    });
  }
};

/**
 * Encapsulates version, update-settings, and update-check API calls for Profile.
 */
export const useTenantProfileUpdates = (): UseTenantProfileUpdatesResult => {
  const [appVersion, setAppVersion] = useState<string>('1.0.3');
  const [checking, setChecking] = useState<boolean>(false);
  const [updateResult, setUpdateResult] = useState<any>(null);
  const [error, setError] = useState<string>('');
  const [updatesEnabled, setUpdatesEnabled] = useState<boolean>(false);

  useEffect(() => {
    const fetchVersion = async () => {
      try {
        const data = await fetchTenantSetupStatus();
        if (data) {
          setAppVersion(data.app_version || '1.0.3');
        }
      } catch (err) {
        console.error('Failed to fetch app version', err);
        setAppVersion('1.0.3 (Fallback)');
      }
    };
    const fetchUpdateSettings = async () => {
      try {
        const res = await apiClient.get('/tenant/update-settings');
        if (res.data && res.data.data) {
          setUpdatesEnabled(res.data.data.updates_enabled);
        }
      } catch (err) {
        console.error('Failed to fetch update settings', err);
      }
    };
    fetchVersion();
    fetchUpdateSettings();
  }, []);

  const handleCheckUpdates = async () => {
    setChecking(true);
    setError('');
    setUpdateResult(null);
    try {
      const data = await checkTenantUpdatesApi();
      if (data) {
        setUpdateResult(data);
        if (data.update_available) {
          showUpdateNotification(data.latest_version);
        }
      }
    } catch (err: any) {
      console.error('Update check failed', err);
      setError('Could not connect to update server. Please try again later.');
    } finally {
      setChecking(false);
    }
  };

  return {
    appVersion,
    checking,
    updateResult,
    error,
    updatesEnabled,
    handleCheckUpdates,
  };
};
