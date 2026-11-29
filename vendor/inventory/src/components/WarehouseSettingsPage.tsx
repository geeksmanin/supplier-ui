import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient, useToast, useMediaQuery } from '@geeksman/core-ui';
import { WarehouseSettings } from './WarehouseSettingsPage.types';
import { WarehouseSettingsPageDesktop } from './WarehouseSettingsPage.desktop';
import { WarehouseSettingsPageMobile } from './WarehouseSettingsPage.mobile';

const DEFAULT_SETTINGS: WarehouseSettings = {
  inbound_workflow_mode: 'SIMPLE',
  enable_gate_entry: false,
  enable_dock_grn: false,
  enable_qc_inspection: false,
  enable_bin_putaway: false,
  require_gate_entry_photos: true,
  require_grn_photos: true,
  require_damaged_item_photos: true,
  require_putaway_photos: false,
  enforce_gate_entry_before_grn: false,
  auto_post_stock_on_grn_approval: true,
  enable_serial_tracking: true,
  allow_bulk_serial_import: true,
  serial_uniqueness_scope: 'TENANT',
  enable_dispatch_challan: true,
  require_picklist_before_dispatch: false,
  enable_van_loading: false,
  allow_negative_stock: false,
  require_approval_for_adjustments: true,
  enable_cycle_count: true,
  cycle_count_frequency_days: 30,
  auto_reject_variance_threshold: 5,
};

export const WarehouseSettingsPage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const isDesktop = useMediaQuery('(min-width: 768px)');

  const [settings, setSettings] = useState<WarehouseSettings>(DEFAULT_SETTINGS);
  const [locations, setLocations] = useState<Array<{ id: number; name: string }>>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const [settingsRes, locationsRes] = await Promise.all([
        apiClient.get('/inventory/settings').catch(() => null),
        apiClient.get('/inventory/locations', { params: { limit: 100 } }).catch(() => null),
      ]);

      if (settingsRes?.data?.data) {
        setSettings({
          ...DEFAULT_SETTINGS,
          ...settingsRes.data.data,
        });
      }

      if (Array.isArray(locationsRes?.data?.data)) {
        setLocations(locationsRes.data.data);
      }
    } catch (err) {
      console.error('Failed to load warehouse settings:', err);
      showToast('Failed to load warehouse settings', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleChange = (key: keyof WarehouseSettings, value: any) => {
    setSettings((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        inbound_workflow_mode: settings.inbound_workflow_mode || 'SIMPLE',
        enable_gate_entry: Boolean(settings.enable_gate_entry),
        enable_dock_grn: Boolean(settings.enable_dock_grn),
        enable_qc_inspection: Boolean(settings.enable_qc_inspection),
        enable_bin_putaway: Boolean(settings.enable_bin_putaway),
        require_gate_entry_photos: Boolean(settings.require_gate_entry_photos),
        require_grn_photos: Boolean(settings.require_grn_photos),
        require_damaged_item_photos: Boolean(settings.require_damaged_item_photos),
        require_putaway_photos: Boolean(settings.require_putaway_photos),
        enforce_gate_entry_before_grn: Boolean(settings.enforce_gate_entry_before_grn),
        auto_post_stock_on_grn_approval: Boolean(settings.auto_post_stock_on_grn_approval),
        default_inward_qc_location_id: settings.default_inward_qc_location_id || '',
        enable_serial_tracking: Boolean(settings.enable_serial_tracking),
        allow_bulk_serial_import: Boolean(settings.allow_bulk_serial_import),
        serial_uniqueness_scope: settings.serial_uniqueness_scope || 'TENANT',
        enable_dispatch_challan: Boolean(settings.enable_dispatch_challan),
        require_picklist_before_dispatch: Boolean(settings.require_picklist_before_dispatch),
        enable_van_loading: Boolean(settings.enable_van_loading),
        allow_negative_stock: Boolean(settings.allow_negative_stock),
        require_approval_for_adjustments: Boolean(settings.require_approval_for_adjustments),
        enable_cycle_count: Boolean(settings.enable_cycle_count),
        cycle_count_frequency_days: Number(settings.cycle_count_frequency_days) || 30,
        auto_reject_variance_threshold: Number(settings.auto_reject_variance_threshold) || 5,
        default_gate_location_id: settings.default_gate_location_id || '',
        default_outward_location_id: settings.default_outward_location_id || '',
        default_return_location_id: settings.default_return_location_id || '',
      };

      const res = await apiClient.put('/inventory/settings', payload);
      if (res?.data?.data) {
        setSettings({
          ...DEFAULT_SETTINGS,
          ...res.data.data,
        });
      }
      showToast('Warehouse policies updated successfully', 'success');
    } catch (err: any) {
      console.error('Failed to update warehouse settings:', err);
      showToast(err?.response?.data?.message || 'Failed to update warehouse settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setSettings(DEFAULT_SETTINGS);
    showToast('Reset to default warehouse policies. Click Save to persist.', 'info');
  };

  const handleBack = () => {
    navigate(-1);
  };

  const commonProps = {
    settings,
    loading,
    saving,
    locations,
    onChange: handleChange,
    onSave: handleSave,
    onReset: handleReset,
    onBack: handleBack,
  };

  return isDesktop ? (
    <WarehouseSettingsPageDesktop {...commonProps} />
  ) : (
    <WarehouseSettingsPageMobile {...commonProps} />
  );
};
