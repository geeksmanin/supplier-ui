import { useState, useEffect, useCallback } from 'react';
import { apiClient } from '@geeksman/core-ui';
import { AgentStockSettings } from './useInventoryAgent';

// In-memory module-level cache for AgentStockSettings per branch (AGENTS.md Rule 15)
const settingsCache = new Map<string, AgentStockSettings>();
const inFlightRequests = new Map<string, Promise<AgentStockSettings | null>>();

export interface OperationPlaceholders {
  refPlaceholder: string;
  narrationPlaceholder: string;
}

export function useAgentStockSetting(branchCode?: string) {
  const effectiveBranch = branchCode || '';
  const [settings, setSettings] = useState<AgentStockSettings | null>(() => {
    return settingsCache.get(effectiveBranch) || null;
  });
  const [loading, setLoading] = useState<boolean>(!settingsCache.has(effectiveBranch));
  const [error, setError] = useState<string | null>(null);

  const fetchSettings = useCallback(async (force = false): Promise<AgentStockSettings | null> => {
    if (!force && settingsCache.has(effectiveBranch)) {
      const cached = settingsCache.get(effectiveBranch)!;
      setSettings(cached);
      setLoading(false);
      return cached;
    }

    // Deduplicate in-flight requests across concurrent component mounts
    if (inFlightRequests.has(effectiveBranch)) {
      return inFlightRequests.get(effectiveBranch)!;
    }

    setLoading(true);
    setError(null);

    const reqPromise = (async () => {
      try {
        const reqConfig = effectiveBranch ? { headers: { 'X-Branch-Code': effectiveBranch } } : undefined;
        const res = await apiClient.get('/inventory/agent-settings', reqConfig)
          .catch(() => apiClient.get('/api/v1/inventory/agent-settings', reqConfig))
          .catch(() => null);

        const data: AgentStockSettings | null = res?.data?.data || null;
        if (data) {
          settingsCache.set(effectiveBranch, data);
          setSettings(data);
        }
        return data;
      } catch (err: any) {
        const msg = err?.message || 'Failed to fetch agent stock settings';
        setError(msg);
        return null;
      } finally {
        inFlightRequests.delete(effectiveBranch);
        setLoading(false);
      }
    })();

    inFlightRequests.set(effectiveBranch, reqPromise);
    return reqPromise;
  }, [effectiveBranch]);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  // Silent sync event listener: listens for 'notification_received' events from NotificationContext
  useEffect(() => {
    const handleNotification = (event: any) => {
      const notif = event?.detail;
      if (!notif) return;

      let meta: any = notif.metadata;
      if (typeof meta === 'string') {
        try {
          meta = JSON.parse(meta);
        } catch {}
      }

      const isSilentSync =
        notif.type === 'silent_sync' ||
        meta?.type === 'silent_sync' ||
        meta?.silent_sync === true ||
        meta?.is_silent_sync === true;

      if (!isSilentSync) return;

      const isAgentSettingsEvent =
        meta?.action === 'agent_stock_settings_updated' ||
        meta?.event === 'agent_stock_settings_updated' ||
        (meta?.module === 'inventory' && meta?.settings);

      if (!isAgentSettingsEvent) return;

      // Extract new settings payload
      const incoming = meta?.settings?.settings || meta?.settings || null;
      if (incoming && typeof incoming === 'object') {
        const branch = meta?.branch_code || incoming?.branch_code || '';
        // If branch matches this hook's effectiveBranch or either is empty, apply update
        if (!effectiveBranch || !branch || effectiveBranch === branch) {
          settingsCache.set(effectiveBranch, incoming);
          setSettings(incoming);
        }
      } else {
        // If no payload is embedded, silently re-fetch in background
        fetchSettings(true);
      }
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('notification_received', handleNotification);
      return () => {
        window.removeEventListener('notification_received', handleNotification);
      };
    }
  }, [effectiveBranch, fetchSettings]);

  const updateSettings = useCallback(async (newSettings: AgentStockSettings): Promise<boolean> => {
    try {
      const reqConfig = effectiveBranch ? { headers: { 'X-Branch-Code': effectiveBranch } } : undefined;
      const res = await apiClient.put('/inventory/agent-settings', newSettings, reqConfig)
        .catch(() => apiClient.put('/api/v1/inventory/agent-settings', newSettings, reqConfig))
        .catch(() => null);

      if (res?.data) {
        settingsCache.set(effectiveBranch, newSettings);
        setSettings(newSettings);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }, [effectiveBranch]);

  const getPlaceholders = useCallback((operation: 'STOCK_IN' | 'STOCK_OUT' | 'STOCK_TRANSFER'): OperationPlaceholders => {
    switch (operation) {
      case 'STOCK_IN':
        return {
          refPlaceholder: settings?.stock_in_ref_placeholder || 'e.g. Vendor Invoice # / Challan #',
          narrationPlaceholder: settings?.stock_in_narration_placeholder || 'e.g. Inward consignment inspection notes',
        };
      case 'STOCK_OUT':
        return {
          refPlaceholder: settings?.stock_out_ref_placeholder || 'e.g. Sales Invoice # / Dispatch Memo #',
          narrationPlaceholder: settings?.stock_out_narration_placeholder || 'e.g. Customer delivery / sample issue notes',
        };
      case 'STOCK_TRANSFER':
        return {
          refPlaceholder: settings?.transfer_ref_placeholder || 'e.g. Transfer Challan # / Memo #',
          narrationPlaceholder: settings?.transfer_narration_placeholder || 'e.g. Inter-branch replenishment / bin relocation',
        };
      default:
        return {
          refPlaceholder: 'Reference # / Challan / Invoice',
          narrationPlaceholder: 'Add transaction notes, reason, or batch remarks...',
        };
    }
  }, [settings]);

  return {
    settings,
    loading,
    error,
    refreshSettings: () => fetchSettings(true),
    updateSettings,
    getPlaceholders,
  };
}

