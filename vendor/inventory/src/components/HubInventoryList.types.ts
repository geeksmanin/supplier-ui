export type NullableString = string | { String: string; Valid: boolean } | null;

export interface HubInventoryRow {
  id: number;
  variant_id: string;
  sku_code: NullableString;
  variant_name?: string;
  on_hand_quantity: number;
  reserved_quantity: number;
  pass_available_quantity: number;
  fail_available_quantity: number;
  incoming_quantity: number;
}
