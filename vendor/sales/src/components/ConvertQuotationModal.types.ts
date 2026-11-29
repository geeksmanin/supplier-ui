import { Quotation } from './QuotationList';

export interface ConvertLineItem {
  id: number;
  product_id: string;
  variant_id?: string;
  product_name_snapshot?: string;
  sku?: string;
  quantity: number;
  converted_quantity: number;
  unit_price: number;
  line_total: number;
  selected: boolean;
  convertQuantity: number;
}

export interface ConvertQuotationModalProps {
  isOpen: boolean;
  onClose: () => void;
  quotation: Quotation | null;
  onConverted?: (salesOrder: any) => void;
  onRefresh?: () => void;
}

export interface ConvertQuotationModalSubProps {
  isOpen: boolean;
  onClose: () => void;
  quotation: Quotation;
  loading: boolean;
  submitting: boolean;
  lines: ConvertLineItem[];
  expectedDeliveryDate: string;
  setExpectedDeliveryDate: (val: string) => void;
  notes: string;
  setNotes: (val: string) => void;
  onToggleLine: (id: number) => void;
  onChangeConvertQty: (id: number, qty: number) => void;
  onQuickFillMax: (id: number) => void;
  onConvert: () => void;
  totalSelectedItems: number;
  totalConvertAmount: number;
}
