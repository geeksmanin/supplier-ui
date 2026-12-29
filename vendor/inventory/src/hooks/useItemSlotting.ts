import { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { apiClient, SelectOption, useToast, fetchAllPaginated } from '@geeksman/core-ui';
import { invalidateItemLocationsCache, upsertItemLocationApi, deleteItemLocationApi } from './useItemLocations';

export interface ItemSlottingRecord {
  id: number;
  variant_id: string;
  sku_code?: string;
  variant_name?: string;
  location_id: string;
  location_code?: string;
  location_name?: string;
  slot_type: 'PRIMARY' | 'OVERFLOW' | 'PICK_FACE' | 'STAGING';
  is_default_putaway: boolean;
  is_default_picking?: boolean;
  max_capacity?: number;
  priority?: number;
  source_integration?: string;
  remarks?: string;
  current_stock: number;
  created_at?: string;
  updated_at?: string;
}

export function useItemSlotting() {
  const { showToast } = useToast();
  const [slottings, setSlottings] = useState<ItemSlottingRecord[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Filters and Pagination
  const [locationFilter, setLocationFilter] = useState<string>('');
  const [slotTypeFilter, setSlotTypeFilter] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(50);

  // Known storage rooms accumulated across queries
  const [knownRooms, setKnownRooms] = useState<Map<string, string>>(new Map());
  const isMountedRef = useRef(true);

  // Fetch slotting records from the inventory module
  const fetchSlottings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (locationFilter) params.set('location_id', locationFilter);
      if (slotTypeFilter) params.set('slot_type', slotTypeFilter);
      if (searchQuery) params.set('search', searchQuery.trim());
      params.set('page', String(currentPage));
      params.set('limit', String(pageSize));

      const res = await apiClient.get(`/inventory/slotting?${params.toString()}`);
      const data: ItemSlottingRecord[] = res.data?.data || [];
      const pagination = res.data?.pagination_data;
      const totalCount = pagination?.total_results ?? data.length;

      if (isMountedRef.current) {
        setSlottings(data);
        setTotal(totalCount);

        // Accumulate distinct room labels
        setKnownRooms((prev) => {
          const next = new Map(prev);
          data.forEach((s) => {
            if (s.location_id) {
              const name = s.location_name || s.location_code || s.location_id;
              next.set(s.location_id, name);
            }
          });
          return next;
        });
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Failed to fetch item slottings';
      if (isMountedRef.current) {
        setError(msg);
        showToast(msg, 'error');
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  }, [locationFilter, slotTypeFilter, searchQuery, currentPage, pageSize, showToast]);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    fetchSlottings();
  }, [fetchSlottings]);

  // Derived room options for filter picklist
  const roomOptions = useMemo(() => {
    const opts: SelectOption[] = [{ value: '', label: 'All Storage Rooms' }];
    knownRooms.forEach((name, id) => {
      opts.push({
        value: id,
        label: `📍 ${name}`,
      });
    });
    return opts;
  }, [knownRooms]);

  // Re-assign or create slotting
  const assignSlotting = useCallback(
    async (
      variantId: string,
      locationId: string,
      slotType: string,
      isDefault: boolean,
      remarks?: string
    ): Promise<boolean> => {
      try {
        await upsertItemLocationApi(variantId, {
          location_id: locationId,
          slot_type: slotType as any,
          is_default_putaway: isDefault,
          remarks: remarks || '',
        });
        showToast('Storage location assigned successfully', 'success');
        invalidateItemLocationsCache(variantId);
        if (typeof window !== 'undefined') {
          window.dispatchEvent(
            new CustomEvent('inventory_item_locations_updated', {
              detail: { variant_id: variantId },
            })
          );
        }
        fetchSlottings();
        return true;
      } catch (err: any) {
        const msg = err.response?.data?.message || err.message || 'Failed to assign location';
        showToast(msg, 'error');
        return false;
      }
    },
    [fetchSlottings, showToast]
  );

  // Delete slotting
  const deleteSlotting = useCallback(
    async (variantId: string, locationId: string): Promise<boolean> => {
      try {
        await deleteItemLocationApi(variantId, locationId);
        showToast('Storage location allotment removed', 'success');
        invalidateItemLocationsCache(variantId);
        if (typeof window !== 'undefined') {
          window.dispatchEvent(
            new CustomEvent('inventory_item_locations_updated', {
              detail: { variant_id: variantId },
            })
          );
        }
        fetchSlottings();
        return true;
      } catch (err: any) {
        const msg = err.response?.data?.message || err.message || 'Failed to remove location allotment';
        showToast(msg, 'error');
        return false;
      }
    },
    [fetchSlottings, showToast]
  );

  const handleExportAll = useCallback(async (): Promise<ItemSlottingRecord[]> => {
    return fetchAllPaginated<ItemSlottingRecord>(async (page, limit) => {
      const params = new URLSearchParams();
      if (locationFilter) params.set('location_id', locationFilter);
      if (slotTypeFilter) params.set('slot_type', slotTypeFilter);
      if (searchQuery) params.set('search', searchQuery.trim());
      params.set('page', String(page));
      params.set('limit', String(limit));
      const res = await apiClient.get(`/inventory/slotting?${params.toString()}`);
      const items: ItemSlottingRecord[] = res.data?.data || [];
      const totalCount = res.data?.pagination_data?.total_results;
      return { items, total: totalCount };
    });
  }, [locationFilter, slotTypeFilter, searchQuery]);

  return {
    slottings,
    total,
    loading,
    error,
    roomOptions,
    locationFilter,
    setLocationFilter,
    slotTypeFilter,
    setSlotTypeFilter,
    searchQuery,
    setSearchQuery,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    fetchSlottings,
    onExportAll: handleExportAll,
    assignSlotting,
    deleteSlotting,
    refresh: fetchSlottings,
  };
}
