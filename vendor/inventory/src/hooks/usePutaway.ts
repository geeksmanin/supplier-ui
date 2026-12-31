import React, { useState, useEffect, useCallback } from 'react';
import { apiClient, useToast } from '@geeksman/core-ui';
import { fetchLocationsList } from '@geeksman/locations';
import { DockStockItem, PutawayFormData, PutawayRenderProps } from '../components/PutawayPage.types';

export function usePutaway(): PutawayRenderProps {
  const { showToast } = useToast();
  const [dockStocks, setDockStocks] = useState<DockStockItem[]>([]);
  const [locationsList, setLocationsList] = useState<Array<{ id: string; name: string }>>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState<DockStockItem | null>(null);
  const [formData, setFormData] = useState<PutawayFormData>({
    dock_stock_id: 0,
    variant_id: '',
    batch_code: 'DEFAULT',
    quantity: 0,
    target_location_id: ''
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const dockRes = await apiClient.get('/inventory/dock-stocks');
      if (dockRes.data && dockRes.data.data) {
        setDockStocks(dockRes.data.data);
      } else {
        setDockStocks([]);
      }

      const rawLocs = await fetchLocationsList();
      if (rawLocs.length > 0) {
        const locs = rawLocs.map((l: any) => ({
          id: l.id || l.code,
          name: l.name || l.title || l.id
        }));
        setLocationsList(locs);
        setFormData(prev => (prev.target_location_id ? prev : { ...prev, target_location_id: locs[0].id }));
      }
    } catch (err: any) {
      console.error('Failed to load putaway dock stocks:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handlePutawaySubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem || !formData.target_location_id || formData.quantity <= 0) {
      showToast('Please provide a valid location and quantity', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      await apiClient.post('/api/v1/inventory/receiving/putaway', {
        gate_entry_id: selectedItem.gate_entry_id || undefined,
        grn_id: selectedItem.grn_id || undefined,
        variant_id: formData.variant_id,
        batch_code: formData.batch_code,
        destination_location_id: formData.target_location_id,
        quantity: formData.quantity
      });

      showToast(`Putaway completed successfully for ${formData.quantity} units!`, 'success');
      setSelectedItem(null);
      await loadData();
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to complete putaway', 'error');
    } finally {
      setSubmitting(false);
    }
  }, [selectedItem, formData, showToast, loadData]);

  return {
    dockStocks,
    loading,
    searchQuery,
    setSearchQuery,
    selectedItem,
    setSelectedItem,
    formData,
    setFormData,
    onPutawaySubmit: handlePutawaySubmit,
    submitting,
    locationsList,
    onRefresh: loadData
  };
}
