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
  // Enriched by backend in a single response
  variant_name?: string;
  on_hand_quantity?: number;
  image_path?: string;
}
