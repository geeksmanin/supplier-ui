export interface Quotation {
  id: number;
  quotation_number: string;
  version: number;
  enquiry_id?: number;
  customer_id: string;
  business_code?: string;
  customer_name_snapshot?: string;
  quotation_date: string;
  expiry_date?: string;
  status: string;
  is_active: boolean;
  subtotal: number;
  discount_amount: number;
  tax_amount: number;
  total_amount: number;
}

export interface QuotationLine {
  product_id: string;
  variant_id?: string;
  quantity: number;
  unit_price: number;
  line_total: number;
}

