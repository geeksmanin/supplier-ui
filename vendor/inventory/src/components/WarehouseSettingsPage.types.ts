export interface WarehouseSettings {
  id?: number;
  company_id?: string | number;
  inbound_workflow_mode?: 'SIMPLE' | 'FULL_WMS' | 'CUSTOM';
  enable_gate_entry?: boolean;
  enable_dock_grn?: boolean;
  enable_qc_inspection?: boolean;
  enable_bin_putaway?: boolean;
  require_gate_entry_photos?: boolean;
  require_grn_photos?: boolean;
  require_damaged_item_photos?: boolean;
  require_putaway_photos?: boolean;
  enforce_gate_entry_before_grn?: boolean;
  auto_post_stock_on_grn_approval?: boolean;
  default_inward_qc_location_id?: string | number;
  // Serial Tracking & Outbound Dispatch
  enable_serial_tracking?: boolean;
  allow_bulk_serial_import?: boolean;
  serial_uniqueness_scope?: 'TENANT' | 'GLOBAL' | 'WAREHOUSE';
  enable_dispatch_challan?: boolean;
  require_picklist_before_dispatch?: boolean;
  enable_van_loading?: boolean;
  // Stock Adjustments & Cycle Count
  allow_negative_stock?: boolean;
  require_approval_for_adjustments?: boolean;
  enable_cycle_count?: boolean;
  cycle_count_frequency_days?: number;
  auto_reject_variance_threshold?: number;
  // Additional Default Locations
  default_gate_location_id?: string | number;
  default_outward_location_id?: string | number;
  default_return_location_id?: string | number;
}

export interface WarehouseSettingsFormProps {
  settings: WarehouseSettings;
  loading: boolean;
  saving: boolean;
  locations: Array<{ id: string | number; name: string }>;
  onChange: (key: keyof WarehouseSettings, value: any) => void;
  onSave: () => void;
  onReset: () => void;
}
