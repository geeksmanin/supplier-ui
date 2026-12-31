export interface Pricelist {
  id: number;
  pricelist_code: string;
  name: string;
  type: string;
  company_id: number;
  currency_id: number;
  is_default: boolean;
  is_active: boolean;
  priority: number;
  valid_from: { Time: string; Valid: boolean } | string | null;
  valid_to: { Time: string; Valid: boolean } | string | null;
}

export interface PricelistFormData {
  pricelist_code: string;
  name: string;
  type: string;
  company_id: number;
  currency_id: number;
  is_default: boolean;
  is_active: boolean;
  priority: number;
  valid_from: string;
  valid_to: string;
}

export interface PricelistRevision {
  id: number;
  pricelist_id: number;
  revision_number: number;
  status: string;
  activated_at: { Time: string; Valid: boolean } | null;
  created_at: string;
}

export interface PricelistRule {
  id: number;
  pricelist_revision_id: number;
  product_variant_id: { Int64: number; Valid: boolean };
  price_level: { String: string; Valid: boolean };
  price_type: string;
  unit_price: { Float64: number; Valid: boolean };
  markup_percent: { Float64: number; Valid: boolean };
  min_quantity: { Float64: number; Valid: boolean } | null;
  max_quantity: { Float64: number; Valid: boolean } | null;
  sequence: number;
  product_variant_name?: string;
  sku_code?: string;
}

export interface PricingSettingsData {
  price_levels?: { String: string; Valid: boolean };
  fallback_to_max_batch_price?: { Bool: boolean; Valid: boolean };
}

export interface VariantSelectOption {
  value: string;
  label: string;
}
