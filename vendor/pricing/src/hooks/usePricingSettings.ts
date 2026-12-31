import React, { useState, useEffect, useCallback } from 'react';
import { apiClient, useToast, useRefreshOnVisible } from '@geeksman/core-ui';
import type { PricingSettingsData } from '../components/PricelistList.types';

export async function fetchPricingSettingsData(): Promise<PricingSettingsData | null> {
  const res = await apiClient.get('/pricing/pricelists/settings');
  return res.data?.data ?? null;
}

export function usePricingSettings() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [priceLevels, setPriceLevels] = useState('PriceA,PriceB,PriceC');
  const [fallbackToMaxBatchPrice, setFallbackToMaxBatchPrice] = useState(false);

  const fetchSettings = useCallback(async () => {
    try {
      const data = await fetchPricingSettingsData();
      if (data) {
        setPriceLevels(data.price_levels?.String || 'PriceA,PriceB,PriceC');
        setFallbackToMaxBatchPrice(Boolean(data.fallback_to_max_batch_price?.Bool));
      }
    } catch {
      // Ignore transient fetch errors on initial load
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  useRefreshOnVisible(() => {
    fetchSettings();
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiClient.put('/pricing/pricelists/settings', {
        price_levels: { String: priceLevels, Valid: true },
        fallback_to_max_batch_price: { Bool: fallbackToMaxBatchPrice, Valid: true },
      });
      showToast('Settings updated successfully', 'success');
    } catch {
      showToast('Failed to update settings', 'error');
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    priceLevels,
    setPriceLevels,
    fallbackToMaxBatchPrice,
    setFallbackToMaxBatchPrice,
    handleSubmit,
  };
}
