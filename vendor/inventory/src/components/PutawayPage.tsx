import React, { useState, useEffect } from 'react';
import { apiClient, useToast } from '@geeksman/core-ui';
import { DockStockItem, PutawayFormData } from './PutawayPage.types';
import { PutawayPageDesktop } from './PutawayPage.desktop';
import { PutawayPageMobile } from './PutawayPage.mobile';

export const PutawayPage: React.FC = () => {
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
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      // 1. Fetch dock stocks
      const dockRes = await apiClient.get('/inventory/dock-stocks');
      if (dockRes.data && dockRes.data.data) {
        setDockStocks(dockRes.data.data);
      } else {
        setDockStocks([]);
      }

      // 2. Fetch locations
      const locRes = await apiClient.get('/locations');
      if (locRes.data && locRes.data.data) {
        const locs = locRes.data.data.map((l: any) => ({
          id: l.id || l.code,
          name: l.name || l.title || l.id
        }));
        setLocationsList(locs);
        if (locs.length > 0 && !formData.target_location_id) {
          setFormData(prev => ({ ...prev, target_location_id: locs[0].id }));
        }
      }
    } catch (err: any) {
      console.error('Failed to load putaway dock stocks:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handlePutawaySubmit = async (e: React.FormEvent) => {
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
  };

  const props = {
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

  return isMobile ? <PutawayPageMobile {...props} /> : <PutawayPageDesktop {...props} />;
};

export default PutawayPage;
