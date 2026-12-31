import { useState, useEffect, useCallback } from 'react';
import { apiClient, saveFormDraft, getFormDraft, useToast } from '@geeksman/core-ui';

const MAXX_SYNC_COOLDOWN_KEY = 'maxxerp_product_sync_cooldown';
const COOLDOWN_MS = 5 * 60 * 1000;

export async function fetchMaxxSyncStatus() {
  const res = await apiClient.get('/integrations/sync/maxxerp/status');
  return res.data?.data || res.data;
}

export interface UseMaxxSyncOptions {
  onSyncTriggered?: () => void;
}

export function useMaxxSync(options?: UseMaxxSyncOptions) {
  const [isMaxxEnabled, setIsMaxxEnabled] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncCooldownSec, setSyncCooldownSec] = useState(0);
  const { showToast } = useToast();

  const checkCooldownStatus = useCallback(async (): Promise<number> => {
    try {
      const draft = await getFormDraft<{ data: number }>(MAXX_SYNC_COOLDOWN_KEY);
      if (draft && draft.data) {
        const lastTime = typeof draft.data === 'number' ? draft.data : Number(draft.data);
        const elapsed = Date.now() - lastTime;
        if (elapsed < COOLDOWN_MS) {
          return Math.ceil((COOLDOWN_MS - elapsed) / 1000);
        }
      }
    } catch (err) {
      console.warn('Error checking IndexedDB sync cooldown:', err);
    }
    return 0;
  }, []);

  useEffect(() => {
    const checkMaxxStatus = async () => {
      try {
        const data = await fetchMaxxSyncStatus();
        if (data?.enabled) {
          setIsMaxxEnabled(true);
        }
      } catch (err) {
        // Silently catch if integrations service is unreachable or not configured
      }

      const remainingSec = await checkCooldownStatus();
      if (remainingSec > 0) {
        setSyncCooldownSec(remainingSec);
      }
    };
    checkMaxxStatus();
  }, [checkCooldownStatus]);

  useEffect(() => {
    if (syncCooldownSec <= 0) return;

    const timer = setInterval(() => {
      setSyncCooldownSec((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [syncCooldownSec]);

  const triggerSync = useCallback(
    async (force: boolean, syncDefaultLocations: boolean) => {
      setIsSyncing(true);
      try {
        const queryParams = new URLSearchParams();
        if (force) queryParams.set('force', 'true');
        if (syncDefaultLocations) queryParams.set('sync_default_locations', 'true');
        const queryString = queryParams.toString();
        const endpoint = queryString
          ? `/integrations/sync/maxxerp/products?${queryString}`
          : '/integrations/sync/maxxerp/products';

        await apiClient.post(endpoint, {
          event: 'product_sync',
          force,
          sync_default_locations: syncDefaultLocations,
        });

        const now = Date.now();
        await saveFormDraft(MAXX_SYNC_COOLDOWN_KEY, now);
        setSyncCooldownSec(300);

        const successMsg = force
          ? 'Force product sync initiated (ignoring cache comparison)'
          : 'MaxxERP product sync initiated in background';
        showToast(successMsg, 'success');

        if (options?.onSyncTriggered) {
          setTimeout(() => {
            options.onSyncTriggered?.();
          }, 2500);
        }
      } catch (err: any) {
        showToast(
          err.response?.data?.message || 'Failed to trigger MaxxERP product sync',
          'error'
        );
      } finally {
        setIsSyncing(false);
      }
    },
    [options, showToast]
  );

  return {
    isMaxxEnabled,
    isSyncing,
    syncCooldownSec,
    checkCooldownStatus,
    triggerSync,
  };
}

