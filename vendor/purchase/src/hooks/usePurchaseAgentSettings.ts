import { useState, useEffect, useCallback } from 'react';
import { apiClient, useToast } from '@geeksman/core-ui';

export interface PurchaseAgentSettings {
  branch_code: string;
  default_storage_location_id: string;
  default_warehouse_name?: string;
  auto_stock_in_on_invoice: boolean;
  auto_stock_in_on_arrival: boolean;
  default_payment_mode: string;
  is_photo_mandatory: boolean;
  is_reference_mandatory: boolean;
  fast_desk_default_mode: string; // "PO" | "INVOICE"
  is_round_off_enabled: boolean;
  voucher_search_products_first?: boolean;
}

const DEFAULT_SETTINGS: PurchaseAgentSettings = {
  branch_code: 'HQ',
  default_storage_location_id: '',
  default_warehouse_name: 'Main Storage',
  auto_stock_in_on_invoice: true,
  auto_stock_in_on_arrival: true,
  default_payment_mode: 'CREDIT',
  is_photo_mandatory: false,
  is_reference_mandatory: false,
  fast_desk_default_mode: 'PO',
  is_round_off_enabled: true,
  voucher_search_products_first: false,
};

// In-memory module-level cache for PurchaseAgentSettings per branch (AGENTS.md Rule 15)
const settingsCache = new Map<string, PurchaseAgentSettings>();
const inFlightRequests = new Map<string, Promise<PurchaseAgentSettings | null>>();

export function usePurchaseAgentSettings(branchCode?: string) {
  const effectiveBranch = branchCode || '';
  const { showToast } = useToast();

  const [settings, setSettings] = useState<PurchaseAgentSettings>(() => {
    return settingsCache.get(effectiveBranch) || { ...DEFAULT_SETTINGS, branch_code: effectiveBranch || 'HQ' };
  });
  const [loading, setLoading] = useState<boolean>(!settingsCache.has(effectiveBranch));
  const [saving, setSaving] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSettings = useCallback(async (force = false): Promise<PurchaseAgentSettings | null> => {
    if (!force && settingsCache.has(effectiveBranch)) {
      const cached = settingsCache.get(effectiveBranch)!;
      setSettings(cached);
      setLoading(false);
      return cached;
    }

    if (inFlightRequests.has(effectiveBranch)) {
      return inFlightRequests.get(effectiveBranch)!;
    }

    setLoading(true);
    setError(null);

    const reqPromise = (async () => {
      try {
        const reqConfig = effectiveBranch ? { headers: { 'X-Branch-Code': effectiveBranch } } : undefined;
        const res = await apiClient.get('/purchase/agent-settings', reqConfig)
          .catch(() => apiClient.get('/purchaseorders/agent-settings', reqConfig))
          .catch(() => null);

        const data: PurchaseAgentSettings | null = res?.data?.data || null;
        if (data) {
          settingsCache.set(effectiveBranch, data);
          setSettings(data);
          if (typeof window !== 'undefined') {
            localStorage.setItem('purchase_voucher_search_products_first', String(Boolean(data.voucher_search_products_first)));
          }
          return data;
        }
        return null;
      } catch (err: any) {
        const msg = err?.message || 'Failed to fetch purchase agent settings';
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

  const updateSettings = useCallback(async (newSettings: PurchaseAgentSettings): Promise<boolean> => {
    setSaving(true);
    try {
      const reqConfig = effectiveBranch ? { headers: { 'X-Branch-Code': effectiveBranch } } : undefined;
      const res = await apiClient.put('/purchase/agent-settings', newSettings, reqConfig)
        .catch(() => apiClient.put('/purchaseorders/agent-settings', newSettings, reqConfig));

      const updated: PurchaseAgentSettings = res?.data?.data || newSettings;
      settingsCache.set(effectiveBranch, updated);
      setSettings(updated);
      if (typeof window !== 'undefined') {
        localStorage.setItem('purchase_voucher_search_products_first', String(Boolean(updated.voucher_search_products_first)));
      }
      showToast({ title: 'Settings Saved', message: 'Purchase Agent settings updated successfully', type: 'success' });
      return true;
    } catch (err: any) {
      const msg = err?.response?.data?.error || err?.message || 'Failed to save settings';
      showToast({ title: 'Error', message: msg, type: 'error' });
      return false;
    } finally {
      setSaving(false);
    }
  }, [effectiveBranch, showToast]);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  return {
    settings,
    loading,
    saving,
    error,
    fetchSettings,
    updateSettings,
  };
}
