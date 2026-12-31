import { useState, useCallback } from 'react';
import { apiClient, useToast } from '@geeksman/core-ui';

export interface PurchaseInvoiceLineItem {
  id?: number;
  product_id: string;
  variant_id?: string;
  sku?: string;
  item_code: string;
  item_name: string;
  hsn_code?: string;
  hsn_code_snapshot?: string;
  uom?: string;
  packaging_size?: number;
  quantity: number;
  free_qty?: number;
  unit_price: number;
  discount_type?: string;
  discount_value?: number;
  discount_amount: number;
  tax_group_id?: string;
  tax_rate?: number;
  taxable_amount?: number;
  tax_amount: number;
  tax_inclusive?: boolean;
  line_total: number;
  batch_number?: string;
  batch_code?: string;
  expiry_date?: string;
  serial_numbers?: string[];
  remarks?: string;
  notes?: string;
  purchase_order_line_id?: string;
}

export interface PurchaseInvoice {
  id: number;
  document_number: string;
  vendor_invoice_number: string;
  purchase_order_id?: string;
  purchase_order_number?: string;
  supplier_id: string;
  supplier_name: string;
  document_date: string;
  invoice_date?: string;
  due_date?: string;
  status: string;
  commercial_status: string;
  subtotal: number;
  discount_amount: number;
  tax_amount: number;
  shipping_amount?: number;
  other_charges?: number;
  rounding_amount?: number;
  total_amount: number;
  paid_amount: number;
  balance_amount: number;
  currency_code: string;
  notes?: string;
  lines?: PurchaseInvoiceLineItem[];
  created_at: string;
}

export interface PaymentSplitLinePayload {
  payment_mode: string;
  amount: number;
  branch_bank_account_id?: string;
  party_bank_account_id?: string;
  reference?: string;
}

export interface ImmediatePaymentInput {
  payment_mode: string;
  paid_amount: number;
  account_code?: string;
  branch_bank_account_id?: string;
  party_bank_account_id?: string;
  reference?: string;
  notes?: string;
  split_lines?: PaymentSplitLinePayload[];
}

export interface RecordPurchasePaymentPayload {
  payment_mode: string;
  paid_amount: number;
  account_code?: string;
  branch_bank_account_id?: string;
  party_bank_account_id?: string;
  reference?: string;
  notes?: string;
  split_lines?: PaymentSplitLinePayload[];
}

export interface InvoiceSettlementSummary {
  document_number: string;
  supplier_id: string;
  total_amount: number;
  paid_amount: number;
  balance_amount: number;
  settlement_status: 'PAID' | 'PARTIALLY_PAID' | 'UNPAID';
  last_payment_date?: string;
  payments_count: number;
}

export interface UnifiedVoucherPosting {
  id?: number;
  voucher_id: number;
  voucher_number: string;
  reference: string;
  ledger_target: string;
  account_code: string;
  account_name?: string;
  entry_type: 'DEBIT' | 'CREDIT';
  amount: number;
  narration?: string;
  transaction_date: string;
}

export interface CreatePurchaseInvoicePayload {
  vendor_invoice_number: string;
  series_id?: number;
  series_code?: string;
  purchase_order_id?: string;
  purchase_order_number?: string;
  supplier_id: string;
  supplier_name: string;
  document_date: string;
  invoice_date?: string;
  due_date?: string;
  currency_code?: string;
  exchange_rate?: number;
  warehouse_id?: string;
  notes?: string;
  payment_term?: string;
  discount_amount?: number;
  tax_amount?: number;
  shipping_amount?: number;
  other_charges?: number;
  rounding_amount?: number;
  immediate_payment?: ImmediatePaymentInput;
  auto_confirm?: boolean;
  metadata?: Record<string, any>;
  items: {
    purchase_order_line_id?: string;
    product_id: string;
    variant_id?: string;
    sku?: string;
    item_code: string;
    item_name: string;
    hsn_code?: string;
    uom?: string;
    quantity: number;
    unit_price: number;
    discount_type?: string;
    discount_value?: number;
    discount_amount?: number;
    tax_group_id?: string;
    tax_amount?: number;
    line_total?: number;
    batch_number?: string;
    batch_code?: string;
    expiry_date?: string;
    serial_numbers?: string[];
  }[];
}

export interface BuildPurchaseInvoicePayloadParams {
  supplierId: string | number;
  supplierName: string;
  vendorInvoiceNumber?: string;
  seriesId?: number;
  seriesCode?: string;
  invoiceDate?: string;
  entryDate?: string;
  dueDate?: string;
  purchaseOrderId?: string;
  purchaseOrderNumber?: string;
  warehouseId?: string;
  notes?: string;
  discountAmount?: number;
  taxAmount?: number;
  shippingAmount?: number;
  otherCharges?: number;
  roundingAmount?: number;
  immediatePayment?: ImmediatePaymentInput;
  autoConfirm?: boolean;
  metadata?: Record<string, any>;
  items: Array<{
    product_id?: string | number;
    variant_id?: string | number;
    sku_code?: string;
    product_name?: string;
    quantity?: number;
    unit_price?: number;
    discount_amount?: number;
    tax_amount?: number;
    line_total?: number;
    batch_code?: string;
    packaging_name?: string;
    uom?: string;
    expiry_date?: string;
    serial_numbers?: string[];
    [key: string]: any;
  }>;
}

export function buildCreatePurchaseInvoicePayload(params: BuildPurchaseInvoicePayloadParams): CreatePurchaseInvoicePayload {
  return {
    vendor_invoice_number: params.vendorInvoiceNumber ? params.vendorInvoiceNumber.trim() : '',
    series_id: params.seriesId || undefined,
    series_code: params.seriesCode || undefined,
    purchase_order_id: params.purchaseOrderId || undefined,
    purchase_order_number: params.purchaseOrderNumber || undefined,
    supplier_id: String(params.supplierId),
    supplier_name: params.supplierName,
    document_date: params.entryDate ? new Date(params.entryDate).toISOString() : new Date().toISOString(),
    invoice_date: params.invoiceDate ? new Date(params.invoiceDate).toISOString() : (params.entryDate ? new Date(params.entryDate).toISOString() : new Date().toISOString()),
    due_date: params.dueDate ? new Date(params.dueDate).toISOString() : undefined,
    discount_amount: params.discountAmount || 0,
    tax_amount: params.taxAmount || 0,
    shipping_amount: params.shippingAmount || 0,
    other_charges: params.otherCharges || 0,
    rounding_amount: params.roundingAmount || 0,
    warehouse_id: params.warehouseId || undefined,
    notes: params.notes?.trim() || undefined,
    immediate_payment: params.immediatePayment || undefined,
    auto_confirm: params.autoConfirm ?? true,
    metadata: {
      post_stock_entry: true,
      post_ledger_entry: true,
      ...(params.metadata || {}),
    },
    items: params.items.map((it) => {
      const baseAmt = Number(it.quantity || 1) * Number(it.unit_price || 0);
      const discAmt =
        Number(it.discount_amount) > 0
          ? Number(it.discount_amount)
          : Number(it.discount_percent) > 0
            ? Number(((baseAmt * Number(it.discount_percent)) / 100).toFixed(2))
            : 0;
      const taxableSubtotal = params.items.reduce((acc, row) => {
        const b = Number(row.quantity || 1) * Number(row.unit_price || 0);
        const d =
          Number(row.discount_amount) > 0
            ? Number(row.discount_amount)
            : Number(row.discount_percent) > 0
              ? (b * Number(row.discount_percent)) / 100
              : 0;
        const g = Math.max(0, b - d);
        const rTaxRate = Number(row.tax_percent || 0);
        const rTaxable = row.tax_inclusive && rTaxRate > 0 ? g / (1 + rTaxRate / 100) : g;
        return acc + rTaxable;
      }, 0);
      const headerDiscFactor =
        taxableSubtotal > 0 && Number(params.discountAmount) > 0
          ? Math.max(0, 1 - Math.min(taxableSubtotal, Number(params.discountAmount)) / taxableSubtotal)
          : 1;
      const grossAfterDisc = Math.max(0, baseAmt - discAmt);
      const taxRate = Number(it.tax_percent || 0);
      const isInclusive = Boolean(it.tax_inclusive);
      const lineTaxable =
        isInclusive && taxRate > 0
          ? Number((grossAfterDisc / (1 + taxRate / 100)).toFixed(2))
          : Number(grossAfterDisc.toFixed(2));
      const postDocTaxable = lineTaxable * headerDiscFactor;
      const lineTax =
        taxRate > 0
          ? Number(((postDocTaxable * taxRate) / 100).toFixed(2))
          : Number(((Number(it.tax_amount || 0)) * headerDiscFactor).toFixed(2));
      const lineTotal = isInclusive
        ? Number(grossAfterDisc.toFixed(2))
        : Number((grossAfterDisc + lineTax).toFixed(2));
      return {
        product_id: String(it.product_id || it.variant_id),
        variant_id: it.variant_id ? String(it.variant_id) : undefined,
        sku: it.sku_code,
        item_code: it.sku_code || '',
        item_name: it.product_name || 'Item',
        quantity: Number(it.quantity || 1),
        free_qty: Number(it.free_qty || 0),
        unit_price: Number(it.unit_price || 0),
        discount_type: it.discount_type || (Number(it.discount_percent) > 0 ? 'PERCENTAGE' : discAmt > 0 ? 'FIXED' : undefined),
        discount_value:
          it.discount_type === 'PERCENTAGE' || Number(it.discount_percent) > 0
            ? Number(it.discount_value ?? it.discount_percent ?? 0)
            : discAmt > 0
              ? Number(discAmt.toFixed(2))
              : undefined,
        discount_amount: Number(discAmt.toFixed(2)),
        tax_rate: taxRate,
        taxable_amount: lineTaxable,
        tax_amount: lineTax,
        tax_inclusive: isInclusive,
        hsn_code: it.hsn_code || undefined,
        line_total: lineTotal,
        uom: it.packaging_name || it.uom || 'Unit',
        packaging_size: Number(it.packaging_size) > 0 ? Number(it.packaging_size) : 1,
        batch_number: it.batch_code || it.batch_number || undefined,
        batch_code: it.batch_code || it.batch_number || undefined,
        expiry_date: it.expiry_date || undefined,
        mrp: Number(it.mrp || 0) || undefined,
        sales_price: Number(it.sales_price || 0) || undefined,
        sale_discount: Number(it.sale_discount || 0) || undefined,
        barcode: it.barcode ? String(it.barcode).trim() : undefined,
        notes: it.remarks || it.notes || undefined,
        last_edited_field: it.last_edited_field || undefined,
        allow_sale_price_above_mrp: it.allow_sale_price_above_mrp || undefined,
        serial_numbers: Array.isArray(it.serial_numbers) && it.serial_numbers.length > 0 ? it.serial_numbers : undefined,
      };
    }),
  };
}

export async function fetchPurchaseInvoicesApi(params?: Record<string, any>) {
  return apiClient.get('/purchaseinvoices', { params });
}

export function usePurchaseInvoices() {
  const [invoices, setInvoices] = useState<PurchaseInvoice[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const { showToast } = useToast();

  const fetchInvoices = useCallback(async (params?: Record<string, any>) => {
    setLoading(true);
    try {
      const res = await fetchPurchaseInvoicesApi(params);
      const data = res.data?.data || [];
      const pagination = res.data?.pagination_data;
      setInvoices(data);
      if (pagination?.total_results !== undefined) {
        setTotalCount(pagination.total_results);
      } else {
        setTotalCount(data.length);
      }
      return { data, total: pagination?.total_results ?? data.length };
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to fetch purchase invoices', 'error');
      return { data: [], total: 0 };
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  const getInvoiceById = useCallback(async (id: number | string) => {
    setLoading(true);
    try {
      const res = await apiClient.get(`/purchaseinvoices/${id}`);
      return res.data?.data as PurchaseInvoice;
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to fetch purchase invoice details', 'error');
      return null;
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  const createInvoice = useCallback(async (payload: CreatePurchaseInvoicePayload) => {
    setLoading(true);
    try {
      const res = await apiClient.post('/purchaseinvoices', payload);
      showToast('Purchase invoice created successfully', 'success');
      return res.data?.data as PurchaseInvoice;
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to create purchase invoice', 'error');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  const updateInvoice = useCallback(async (id: number | string, payload: Partial<CreatePurchaseInvoicePayload>) => {
    setLoading(true);
    try {
      const res = await apiClient.put(`/purchaseinvoices/${id}`, payload);
      showToast('Purchase invoice updated successfully', 'success');
      return res.data?.data as PurchaseInvoice;
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to update purchase invoice', 'error');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  const approveInvoice = useCallback(async (id: number | string) => {
    setLoading(true);
    try {
      const res = await apiClient.put(`/purchaseinvoices/${id}/approve`);
      showToast('Purchase invoice approved successfully', 'success');
      return res.data?.data as PurchaseInvoice;
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to approve purchase invoice', 'error');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  const cancelInvoice = useCallback(async (id: number | string) => {
    setLoading(true);
    try {
      const res = await apiClient.put(`/purchaseinvoices/${id}/cancel`);
      showToast('Purchase invoice cancelled', 'info');
      return res.data?.data as PurchaseInvoice;
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to cancel purchase invoice', 'error');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  const recordPayment = useCallback(async (id: number | string, payload: RecordPurchasePaymentPayload) => {
    setLoading(true);
    try {
      const res = await apiClient.post(`/purchaseinvoices/${id}/payment`, payload);
      showToast('Payment recorded successfully', 'success');
      return res.data?.data as PurchaseInvoice;
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to record payment', 'error');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  const getSettlementSummary = useCallback(async (id: number | string): Promise<InvoiceSettlementSummary | null> => {
    try {
      const res = await apiClient.get(`/purchaseinvoices/${id}/settlement`);
      return res.data?.data as InvoiceSettlementSummary;
    } catch (err: any) {
      return null;
    }
  }, []);

  const getUnifiedPostings = useCallback(async (id: number | string): Promise<UnifiedVoucherPosting[]> => {
    try {
      const res = await apiClient.get(`/purchaseinvoices/${id}/postings`);
      return (res.data?.data || []) as UnifiedVoucherPosting[];
    } catch (err: any) {
      return [];
    }
  }, []);

  return {
    invoices,
    totalCount,
    loading,
    fetchInvoices,
    getInvoiceById,
    createInvoice,
    updateInvoice,
    approveInvoice,
    cancelInvoice,
    recordPayment,
    getSettlementSummary,
    getUnifiedPostings,
  };
}
