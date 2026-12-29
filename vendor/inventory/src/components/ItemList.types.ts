export interface InventoryItem {
  id: number;
  external_variant_id: number;
  external_source: string;
  sku_code: { String: string; Valid: boolean } | string | null;
  barcode: { String: string; Valid: boolean } | string | null;
  is_batch_tracking_enabled: boolean;
  is_serial_tracking_enabled: boolean;
  is_expiry_enabled: boolean;
  status: string;
  variant_name?: string;
  on_hand_quantity?: number;
  image_path?: string;
}

export interface ItemListMobileProps {
  data: InventoryItem[];
  total: number;
  loading: boolean;
  searchVal: string;
  setSearchVal: (val: string) => void;
  currentPage: number;
  setCurrentPage: (val: number) => void;
  pageSize: number;
  setPageSize: (val: number) => void;
  fetchData: () => void;
  handleSyncCatalogue: () => void;
  syncing: boolean;
  onRegisterItem: () => void;
  onItemClick: (item: InventoryItem) => void;
}
