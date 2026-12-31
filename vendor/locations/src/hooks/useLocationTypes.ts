import { useState, useCallback } from 'react';
import { apiClient, fetchAllPaginated } from '@geeksman/core-ui';
import { fetchLocationTypes } from '../services/locationService';

export type LocationTypeRole =
  | 'FACILITY'
  | 'SELLABLE_STORAGE'
  | 'QC_INSPECTION'
  | 'DAMAGED_SCRAP'
  | 'GATE_ENTRY';

export interface LocationType {
  id: string;
  code: string;
  name: string;
  description?: string;
  parent_id?: string | null;
  path?: string;
  allow_self_nesting: boolean;
  role: LocationTypeRole;
  is_sellable: boolean;
  tier: number;
  can_receive: boolean;
  can_store: boolean;
  can_pick: boolean;
  can_ship: boolean;
  is_active: boolean;
}

export interface LocationTypeTreeNode extends LocationType {
  children?: LocationTypeTreeNode[];
}

export interface LocationTypeFormData {
  code: string;
  name: string;
  description: string;
  parent_id: string | null;
  allow_self_nesting: boolean;
  role: LocationTypeRole;
  is_sellable: boolean;
  tier: number;
  can_receive: boolean;
  can_store: boolean;
  can_pick: boolean;
  can_ship: boolean;
  is_active: boolean;
}

export function useLocationTypes() {
  const [listData, setListData] = useState<LocationType[]>([]);
  const [treeData, setTreeData] = useState<LocationTypeTreeNode[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [treeLoading, setTreeLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchLocationTypesPage = useCallback(async (page = 1, limit = 50, search = '') => {
    return fetchLocationTypes({ page, limit, search });
  }, []);

  const fetchList = useCallback(async (page = 1, limit = 50, search = '') => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchLocationTypesPage(page, limit, search);
      if (res.data?.data) {
        setListData(res.data.data);
        const totalCount =
          res.data.pagination_data?.total_results ||
          res.data.pagination?.total_results ||
          res.data.data.length;
        setTotal(totalCount);
      }
    } catch (err: any) {
      console.error('Failed to fetch location types list', err);
      setError(err?.response?.data?.error?.message || err?.message || 'Error fetching location types');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchTree = useCallback(async () => {
    setTreeLoading(true);
    setError(null);
    try {
      const res = await apiClient.get('/locations/location-types/tree');
      if (res.data?.data) {
        setTreeData(res.data.data);
      }
    } catch (err: any) {
      console.error('Failed to fetch location types tree', err);
      setError(err?.response?.data?.error?.message || err?.message || 'Error fetching location types tree');
    } finally {
      setTreeLoading(false);
    }
  }, []);

  const fetchAllowedChildren = useCallback(async (parentTypeId: string): Promise<LocationType[]> => {
    try {
      const res = await apiClient.get(`/locations/location-types/${parentTypeId}/allowed-children`);
      return res.data?.data || [];
    } catch (err) {
      console.error('Failed to fetch allowed child types', err);
      return [];
    }
  }, []);

  const createLocationType = useCallback(async (data: LocationTypeFormData): Promise<LocationType> => {
    const payload = {
      ...data,
      parent_id: data.parent_id && data.parent_id.trim() !== '' ? data.parent_id : null
    };
    const res = await apiClient.post('/locations/location-types', payload);
    return res.data?.data;
  }, []);

  const updateLocationType = useCallback(async (id: string, data: LocationTypeFormData): Promise<LocationType> => {
    const payload = {
      ...data,
      parent_id: data.parent_id && data.parent_id.trim() !== '' ? data.parent_id : null
    };
    const res = await apiClient.put(`/locations/location-types/${id}`, payload);
    return res.data?.data;
  }, []);

  const deleteLocationType = useCallback(async (id: string): Promise<void> => {
    await apiClient.delete(`/locations/location-types/${id}`);
  }, []);

  const exportAllLocationTypes = useCallback(async (search = '') => {
    return fetchAllPaginated(async (page, limit) => {
      const res = await fetchLocationTypesPage(page, limit, search);
      const items = res.data?.data || [];
      const totalCount = res.data?.pagination_data?.total_results ?? res.data?.pagination?.total_results;
      return { items, total: totalCount };
    });
  }, [fetchLocationTypesPage]);

  return {
    listData,
    treeData,
    total,
    loading,
    treeLoading,
    error,
    fetchList,
    fetchTree,
    fetchAllowedChildren,
    createLocationType,
    updateLocationType,
    deleteLocationType,
    exportAllLocationTypes,
  };
}
