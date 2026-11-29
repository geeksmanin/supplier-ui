import { useState, useCallback, useEffect, useRef } from 'react';
import { apiClient } from '@geeksman/core-ui';

export interface ItemLocationSlotting {
  id?: number;
  variant_id: string;
  location_id: string;
  location_name?: string;
  location_code?: string;
  slot_type: 'PRIMARY' | 'OVERFLOW' | 'PICK_FACE' | 'STAGING';
  is_default_putaway: boolean;
  is_default_picking?: boolean;
  max_capacity?: number;
  priority?: number;
  source_integration?: string;
  remarks?: string;
  current_stock?: number;
}

export interface PutawayResolutionResult {
  location_id: string;
  location_name: string;
  location_code: string;
  tier: 'TIER_1_ITEM_DEFAULT' | 'TIER_2_ACTIVE_STOCK' | 'TIER_3_BRANCH_STORAGE';
  slot_type?: string;
  remarks?: string;
  current_stock: number;
}

// Module-level cache & in-flight deduplication for item locations
const locationCache = new Map<string, ItemLocationSlotting[]>();
const putawayResolutionCache = new Map<string, PutawayResolutionResult>();
const inFlightLocations = new Map<string, Promise<ItemLocationSlotting[]>>();
const inFlightPutaway = new Map<string, Promise<PutawayResolutionResult | null>>();
const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

export function invalidateItemLocationsCache(variantId?: string | number) {
  if (variantId !== undefined && variantId !== null && String(variantId).trim()) {
    const key = String(variantId).trim();
    locationCache.delete(key);
    inFlightLocations.delete(key);
    Array.from(putawayResolutionCache.keys()).forEach((k) => {
      if (k === key || k.startsWith(`${key}::`)) putawayResolutionCache.delete(k);
    });
    Array.from(inFlightPutaway.keys()).forEach((k) => {
      if (k === key || k.startsWith(`${key}::`)) inFlightPutaway.delete(k);
    });
  } else {
    locationCache.clear();
    putawayResolutionCache.clear();
    inFlightLocations.clear();
    inFlightPutaway.clear();
  }
  notifyListeners();
}

export async function upsertItemLocationApi(variantId: string | number, payload: Partial<ItemLocationSlotting>) {
  const targetId = String(variantId);
  const res = await apiClient.post(`/inventory/items/${encodeURIComponent(targetId)}/locations`, payload);
  return res.data?.data;
}

export async function deleteItemLocationApi(variantId: string | number, locationId: string) {
  const targetId = String(variantId);
  await apiClient.delete(`/inventory/items/${encodeURIComponent(targetId)}/locations/${encodeURIComponent(locationId)}`);
}

export function useItemLocations(variantId?: string | number, skuCode?: string) {
  const cleanVariantId = variantId !== undefined && variantId !== null ? String(variantId) : undefined;
  const cleanSku = skuCode ? String(skuCode).trim() : undefined;
  const [locations, setLocations] = useState<ItemLocationSlotting[]>(() => {
    return cleanVariantId ? locationCache.get(cleanVariantId) || (cleanSku ? locationCache.get(cleanSku) || [] : []) : [];
  });
  const [resolvedPutaway, setResolvedPutaway] = useState<PutawayResolutionResult | null>(() => {
    return cleanVariantId ? putawayResolutionCache.get(cleanVariantId) || (cleanSku ? putawayResolutionCache.get(cleanSku) || null : null) : null;
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isMountedRef = useRef(true);

  const fetchLocations = useCallback(async (vId?: string | number, options?: { force?: boolean }) => {
    const targetId = vId !== undefined && vId !== null ? String(vId) : cleanVariantId;
    if (!targetId && !cleanSku) return [];

    const primaryId = targetId || cleanSku || '';
    if (!options?.force) {
      const cached = locationCache.get(primaryId) || (cleanSku ? locationCache.get(cleanSku) : undefined);
      if (cached) {
        if (isMountedRef.current) setLocations(cached);
        return cached;
      }
      const existingReq = inFlightLocations.get(primaryId);
      if (existingReq) return existingReq;
    }

    setLoading(true);
    setError(null);
    const req = (async () => {
      try {
        const res = await apiClient.get(`/inventory/items/${encodeURIComponent(primaryId)}/locations`);
        let data: ItemLocationSlotting[] = res.data?.data || [];
        if (data.length === 0 && cleanSku && cleanSku !== primaryId) {
          try {
            const altRes = await apiClient.get(`/inventory/items/${encodeURIComponent(cleanSku)}/locations`);
            if (altRes.data?.data && Array.isArray(altRes.data.data) && altRes.data.data.length > 0) {
              data = altRes.data.data;
            }
          } catch { }
        }
        locationCache.set(primaryId, data);
        if (cleanSku) locationCache.set(cleanSku, data);
        if (isMountedRef.current) {
          setLocations(data);
        }
        notifyListeners();
        return data;
      } catch (err: any) {
        const msg = err.response?.data?.message || 'Failed to fetch assigned locations';
        if (isMountedRef.current) {
          setError(msg);
        }
        return [];
      } finally {
        inFlightLocations.delete(primaryId);
        if (isMountedRef.current) {
          setLoading(false);
        }
      }
    })();

    inFlightLocations.set(primaryId, req);
    return req;
  }, [cleanVariantId, cleanSku]);

  const resolvePutaway = useCallback(async (vId?: string | number, branchCode?: string, options?: { force?: boolean }) => {
    const targetId = vId !== undefined && vId !== null ? String(vId) : cleanVariantId;
    if (!targetId && !cleanSku) return null;

    const primaryId = targetId || cleanSku || '';
    const cacheKey = branchCode ? `${primaryId}::${branchCode}` : primaryId;
    if (!options?.force) {
      const cached = putawayResolutionCache.get(cacheKey);
      if (cached) {
        if (isMountedRef.current) setResolvedPutaway(cached);
        return cached;
      }
      const existingReq = inFlightPutaway.get(cacheKey);
      if (existingReq) return existingReq;
    }

    const req = (async () => {
      try {
        const buildUrl = (id: string) =>
          branchCode
            ? `/inventory/items/${encodeURIComponent(id)}/resolve-putaway?branch_code=${encodeURIComponent(branchCode)}`
            : `/inventory/items/${encodeURIComponent(id)}/resolve-putaway`;

        const res = await apiClient.get(buildUrl(primaryId));
        let data: PutawayResolutionResult = res.data?.data;
        if ((!data || data.tier === 'TIER_3_BRANCH_STORAGE') && cleanSku && cleanSku !== primaryId) {
          try {
            const altRes = await apiClient.get(buildUrl(cleanSku));
            if (altRes.data?.data && altRes.data.data.tier !== 'TIER_3_BRANCH_STORAGE') {
              data = altRes.data.data;
            }
          } catch { }
        }
        if (data) {
          putawayResolutionCache.set(cacheKey, data);
          if (!branchCode) {
            putawayResolutionCache.set(primaryId, data);
            if (cleanSku) putawayResolutionCache.set(cleanSku, data);
          }
          if (isMountedRef.current) {
            setResolvedPutaway(data);
          }
          notifyListeners();
        }
        return data;
      } catch (err) {
        console.warn('Failed to resolve default putaway location:', err);
        return null;
      } finally {
        inFlightPutaway.delete(cacheKey);
      }
    })();

    inFlightPutaway.set(cacheKey, req);
    return req;
  }, [cleanVariantId, cleanSku]);

  const upsertLocation = useCallback(async (vId: string | number, payload: Partial<ItemLocationSlotting>) => {
    const targetId = String(vId);
    try {
      const data = await upsertItemLocationApi(targetId, payload);
      await fetchLocations(targetId, { force: true });
      await resolvePutaway(targetId, undefined, { force: true });
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('inventory_item_locations_updated', { detail: { variant_id: targetId } }));
      }
      return data;
    } catch (err: any) {
      throw new Error(err.response?.data?.message || 'Failed to assign location');
    }
  }, [fetchLocations, resolvePutaway]);

  const deleteLocation = useCallback(async (vId: string | number, locationId: string) => {
    const targetId = String(vId);
    try {
      await deleteItemLocationApi(targetId, locationId);
      await fetchLocations(targetId, { force: true });
      await resolvePutaway(targetId, undefined, { force: true });
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('inventory_item_locations_updated', { detail: { variant_id: targetId } }));
      }
    } catch (err: any) {
      throw new Error(err.response?.data?.message || 'Failed to remove location assignment');
    }
  }, [fetchLocations, resolvePutaway]);

  useEffect(() => {
    isMountedRef.current = true;
    const handleUpdate = () => {
      if (isMountedRef.current && cleanVariantId) {
        const cached = locationCache.get(cleanVariantId);
        if (cached) setLocations(cached);
        const cachedPutaway = putawayResolutionCache.get(cleanVariantId);
        if (cachedPutaway) setResolvedPutaway(cachedPutaway);
      }
    };
    listeners.add(handleUpdate);

    const handleGlobalUpdate = (e: any) => {
      const vId = e?.detail?.variant_id ? String(e.detail.variant_id) : undefined;
      if (!vId || vId === cleanVariantId || vId === cleanSku) {
        invalidateItemLocationsCache(vId);
        if (cleanVariantId && isMountedRef.current) {
          fetchLocations(cleanVariantId, { force: true });
          resolvePutaway(cleanVariantId, undefined, { force: true });
        }
      }
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('inventory_item_locations_updated', handleGlobalUpdate);
    }

    if (cleanVariantId) {
      fetchLocations(cleanVariantId);
      resolvePutaway(cleanVariantId);
    }

    return () => {
      isMountedRef.current = false;
      listeners.delete(handleUpdate);
      if (typeof window !== 'undefined') {
        window.removeEventListener('inventory_item_locations_updated', handleGlobalUpdate);
      }
    };
  }, [cleanVariantId, cleanSku, fetchLocations, resolvePutaway]);

  return {
    locations,
    resolvedPutaway,
    loading,
    error,
    fetchLocations,
    resolvePutaway,
    upsertLocation,
    deleteLocation,
    refetch: () => fetchLocations(cleanVariantId),
  };
}
