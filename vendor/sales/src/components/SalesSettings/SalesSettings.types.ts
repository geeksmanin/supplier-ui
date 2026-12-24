export interface SalesSettingsFormData {
  default_source_location_id: string;
  auto_post_stock_ledger: boolean;
  auto_post_financial_ledger: boolean;
  stock_out_trigger: 'ON_PAYMENT' | 'ON_CREATE';
  reverse_stock_on_cancel: boolean;
  voided_serial_restore_status: 'AVAILABLE' | 'INSPECTION';
  so_conversion_tracked_status: 'DRAFT' | 'UNPAID';
  default_currency: string;
  default_payment_terms: string;
  challan_prefix: string;
  order_prefix: string;
  quotation_prefix: string;
  enquiry_prefix: string;
  container_holding_account: string;
  terms_and_conditions?: string;
  voucher_search_products_first?: boolean;
}

export interface SalesSettingsProps {
  formData: SalesSettingsFormData;
  setFormData: React.Dispatch<React.SetStateAction<SalesSettingsFormData>>;
  updateField: <K extends keyof SalesSettingsFormData>(field: K, value: SalesSettingsFormData[K]) => void;
  locations: Array<{ label: string; value: string }>;
  loading: boolean;
  saving: boolean;
  handleSave: (e?: React.FormEvent) => Promise<void>;
  onBack: () => void;
}
