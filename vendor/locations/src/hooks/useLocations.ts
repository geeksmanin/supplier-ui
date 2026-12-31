import { useState, useCallback } from 'react';
import { SelectOption } from '@geeksman/core-ui';
import {
  fetchLocationTree,
  fetchLocationTypes,
  fetchLocationsList,
  searchLocations,
  deleteLocationById,
} from '../services/locationService';

export interface LocationNode {
  id: string;
  code: string;
  name: string;
  location_type_id: string;
  location_type_name?: string;
  role?: 'FACILITY' | 'SELLABLE_STORAGE' | 'QC_INSPECTION' | 'DAMAGED_SCRAP' | 'GATE_ENTRY';
  is_sellable?: boolean;
  parent_id: string | null;
  path?: string;
  is_active: boolean;
  children?: LocationNode[];
}

export function useLocations() {
  const [treeData, setTreeData] = useState<LocationNode[]>([]);
  const [types, setTypes] = useState<SelectOption[]>([]);
  const [allLocations, setAllLocations] = useState<SelectOption[]>([]);
  const [loading, setLoading] = useState(false);

  // List view state
  const [listData, setListData] = useState<any[]>([]);
  const [listTotal, setListTotal] = useState(0);
  const [listLoading, setListLoading] = useState(false);

  const fetchTree = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchLocationTree();
      if (res.data?.data) {
        setTreeData(res.data.data);
      }
    } catch {
      // handled silently
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchTypesAndLocations = useCallback(async () => {
    try {
      const typeRes = await fetchLocationTypes({ limit: 100 });
      if (typeRes.data?.data) {
        setTypes(typeRes.data.data.map((t: any) => ({ value: t.id, label: `${t.name} (${t.code})` })));
      }
      const locItems = await fetchLocationsList({ limit: 1000 });
      if (Array.isArray(locItems)) {
        setAllLocations(locItems.map((l: any) => ({ value: l.id, label: `${l.name} (${l.code})` })));
      }
    } catch {
      // handled silently
    }
  }, []);

  const fetchList = useCallback(async (params: {
    q?: string;
    page: number;
    limit: number;
    code?: string;
    name?: string;
    location_type_id?: string;
    is_active?: string;
  }) => {
    setListLoading(true);
    try {
      const res = await searchLocations(params);
      if (res.data?.data) {
        setListData(res.data.data);
        setListTotal((res.data.pagination_data?.total_results || res.data.pagination?.total_results) || res.data.data.length);
      }
    } catch {
      // handled silently
    } finally {
      setListLoading(false);
    }
  }, []);

  const deleteLocation = useCallback(async (id: string) => {
    await deleteLocationById(id);
  }, []);

  return {
    treeData,
    types,
    allLocations,
    loading,
    listData,
    listTotal,
    listLoading,
    fetchTree,
    fetchTypesAndLocations,
    fetchList,
    deleteLocation
  };
}
