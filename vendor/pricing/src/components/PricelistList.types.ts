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
