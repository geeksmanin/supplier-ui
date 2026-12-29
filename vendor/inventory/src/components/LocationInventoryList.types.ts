import type { SelectOption } from '@geeksman/core-ui';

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

export const parseNullableInt = (val: NullableInt): number | null => {
  if (val === null || val === undefined) return null;
  if (typeof val === 'object' && 'Valid' in val) {
    if (!val.Valid) return null;
    return Number(val.Int64);
  }
  return Number(val);
};

export interface CatalogueVariant {
  id?: string | number;
  sku_code?: string;
  name?: string;
}

export const buildVariantSkuOption = (variant: CatalogueVariant): SelectOption | null => {
  const sku = (variant.sku_code || '').trim();
  if (!sku) return null;
  const name = variant.name || '';
  const label = name ? `${sku} — ${name}` : sku;
  return { value: sku, label };
};
