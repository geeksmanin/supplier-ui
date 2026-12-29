export type NullableString = string | { String: string; Valid: boolean } | null;
export type NullableInt = number | { Int64: number; Valid: boolean } | null;

export interface LocationInventoryRow {
  id: number;
  variant_id: string;
  sku_code: NullableString;
  batch_id: NullableInt;
  location_id: string;
  passed_quantity: number;
  failed_quantity: number;
}
