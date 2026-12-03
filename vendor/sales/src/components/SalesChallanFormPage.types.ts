import type { useDocumentSeries } from '@geeksman/core-ui';

export interface SalesChallanLine {
  id?: number;
  product_id: string;
  variant_id?: string;
  product_name_snapshot?: string;
  quantity: number;
  uom: string;
  container_variant_id?: string;
  container_product_id?: string;
  issued_container_qty?: number;
  returned_container_qty?: number;
  is_refillable?: boolean;
}

export interface SalesChallanFormData {
  challan_number: string;
  company_id: string;
  customer_id: string;
  customer_gstin?: string;
  customer_pan?: string;
  customer_reg_type?: string;
  place_of_supply?: string;
  billing_address?: string;
  shipping_address?: string;
  customer_snapshot_json?: string;
  billing_address_snapshot_json?: string;
  shipping_address_snapshot_json?: string;
  source_location_id?: string;
  sales_order_id?: string | number;
  challan_date: string;
  status: string;
  notes?: string;
  lines: SalesChallanLine[];
}

export interface SalesChallanFormPageProps {
  isEdit: boolean;
  isView: boolean;
  id?: string;
  formData: SalesChallanFormData;
  setFormData: React.Dispatch<React.SetStateAction<SalesChallanFormData>>;
  updateField: <K extends keyof SalesChallanFormData>(field: K, value: SalesChallanFormData[K]) => void;
  organisations: any[];
  orgAddresses?: any[];
  variants: any[];
  locations: Array<{ label: string; value: string }>;
  salesOrders: any[];
  saving: boolean;
  loading: boolean;
  handleSave: (e?: React.FormEvent) => Promise<void>;
  handleClearForm: () => void;
  hasDraft: boolean;
  draftTime: string | null;
  handleRestoreDraft: () => void;
  handleDismissDraft: () => void;
  handleAddLine: () => void;
  handleRemoveLine: (index: number) => void;
  handleLineChange: (index: number, field: keyof SalesChallanLine, value: any) => void;
  handleSelectSalesOrder: (orderId: string) => Promise<void>;
  documentSeries?: ReturnType<typeof useDocumentSeries>;
  onBack: () => void;
}

