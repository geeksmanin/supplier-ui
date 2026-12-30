import { useState, useEffect, useCallback } from 'react';
import { apiClient } from '../api/client';
import { getCurrentUser } from '../utils/auth';
import { useMediaQuery } from './useMediaQuery';

export async function triggerRuntimeUpdate() {
  return apiClient.post('/runtime/trigger-update');
}

export function useProfileView() {
  const isMobile = useMediaQuery('(max-width: 768px)');
  const [appVersion, setAppVersion] = useState<string>('1.0.3');
  const [checking, setChecking] = useState<boolean>(false);
  const [updating, setUpdating] = useState<boolean>(false);
  const [updateResult, setUpdateResult] = useState<any>(null);
  const [error, setError] = useState<string>('');
  const [updateSuccessMsg, setUpdateSuccessMsg] = useState<string>('');

  const currentUser = getCurrentUser();
  const userEmail = currentUser.userEmail || localStorage.getItem('user_email') || 'admin@geeksman.com';
  const tenantCode = currentUser.tenantCode || localStorage.getItem('tenant_code') || '';

  useEffect(() => {
    const cfgVersion = (window as any)?.__APP_CONFIG__?.appVersion;
    if (cfgVersion) {
      setAppVersion(cfgVersion);
    }
  }, []);

  const showNotification = useCallback((latestVersion: string) => {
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
        if (permission === 'granted') trigger();
      });
    }
  }, []);

  const handleCheckUpdates = useCallback(async () => {
    setChecking(true);
    setError('');
    setUpdateResult(null);
    try {
      const baseUrl = apiClient.defaults.baseURL || '';
      const apiRoot = baseUrl.replace(/\/v1$/, '');
      const res = await apiClient.get(`${apiRoot}/check-updates`);
      if (res.data && res.data.data) {
        setUpdateResult(res.data.data);
        if (res.data.data.update_available) {
          showNotification(res.data.data.latest_version);
        }
      }
    } catch (err: any) {
      console.error('Update check failed', err);
      setError('Could not connect to update server. Please try again later.');
    } finally {
      setChecking(false);
    }
  }, [showNotification]);

  const handleTriggerUpdate = useCallback(async () => {
    setUpdating(true);
    setError('');
    const safetyTimer = setTimeout(() => {
      setUpdating(false);
      setError('Update is taking longer than expected. Please try again or reload manually.');
    }, 15000);
    try {
      const res = await triggerRuntimeUpdate();
      if (res.data && res.data.data) {
        setUpdateSuccessMsg(res.data.data.message || 'Update started.');
      } else {
        setUpdateSuccessMsg('Update process started. The application will close and install the update.');
      }
      setTimeout(() => {
        clearTimeout(safetyTimer);
        setUpdating(false);
      }, 3000);
    } catch (err: any) {
      clearTimeout(safetyTimer);
      console.error('Update failed to trigger', err);
      const errMsg = err.response?.data?.message || err.response?.data?.error?.message || err.message;
      setError(`Failed to trigger update: ${errMsg}`);
      setUpdating(false);
    }
  }, []);

  return {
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
  };
}
