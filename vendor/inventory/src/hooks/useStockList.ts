import { useState, useCallback } from 'react';
import { apiClient, SelectOption } from '@geeksman/core-ui';
import { fetchLocationsList } from '@geeksman/locations';
import { fetchStocksList } from './useInventoryStock';

export interface StockLevel {
  id: number;
  inventory_item_id: number;
  batch_id: number;
  location_id: string;
  on_hand_quantity: number;
  reserved_quantity: number;
  available_quantity: number;
  incoming_quantity: number;
  damaged_quantity: number;
  in_transit_quantity: number;
}

export interface AdjustStockPayload {
  inventory_item_id: number;
  batch_id: number;
  location_id: string;
  quantity: number;
  transaction_type: string;
  remarks: string;
}

export interface FetchStockPageParams {
  page: number;
  limit: number;
  location_id: string;
  search: string;
}

export function useStockList() {
  const [data, setData] = useState<StockLevel[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [locations, setLocations] = useState<SelectOption[]>([]);

  const fetchLocations = useCallback(async () => {
    try {
      const list = await fetchLocationsList({ limit: 1000 });
      if (Array.isArray(list)) {
        setLocations(
          list.map((l) => ({
            value: l.id,
            label: `${l.name || l.code || l.id} (${l.code || l.id})`,
          }))
        );
      }
    } catch (err) {
      console.error(err);
    }
  }, []);

  const fetchData = useCallback(async (params: FetchStockPageParams) => {
    setLoading(true);
    try {
      const res = await fetchStocksList(params);
      if (res?.data?.data) {
        setData(res.data.data);
        setTotal(
          res.data.pagination_data?.total_results ||
            res.data.pagination?.total_results ||
            res.data.data.length
        );
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  const submitAdjustment = useCallback(async (payload: AdjustStockPayload) => {
    await apiClient.post('/inventory/adjust', payload);
  }, []);

  return {
    data,
    total,
    loading,
    locations,
    fetchLocations,
    fetchData,
    submitAdjustment,
  };
}
