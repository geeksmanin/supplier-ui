export interface DockStockItem {
  id: number;
  gate_entry_id?: string;
  grn_id?: string;
  variant_id: string;
  batch_id: number;
  batch_code: string;
  staged_qty: number;
  carrier_info?: string;
  unloaded_at?: string;
  tenant_code: string;
}

export interface PutawayFormData {
  dock_stock_id: number;
  variant_id: string;
  batch_code: string;
  quantity: number;
  target_location_id: string;
  notes?: string;
}

export interface PutawayRenderProps {
  dockStocks: DockStockItem[];
  loading: boolean;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedItem: DockStockItem | null;
  setSelectedItem: (item: DockStockItem | null) => void;
  formData: PutawayFormData;
  setFormData: React.Dispatch<React.SetStateAction<PutawayFormData>>;
  onPutawaySubmit: (e: React.FormEvent) => Promise<void>;
  submitting: boolean;
  locationsList: Array<{ id: string; name: string }>;
  onRefresh: () => void;
}
