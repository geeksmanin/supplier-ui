import React from 'react';
import { FastPaymentBankAccount, FastPaymentValue, UseDocumentSeriesResult } from '@geeksman/core-ui';

export interface SalesInvoiceLineItem {
  id?: number;
  product_id: string;
  variant_id?: string;
  product_name_snapshot?: string;
  sku?: string;
  hsn_code_snapshot?: string;
  quantity: number;
  free_qty?: number;
  mrp?: number;
  unit_price: number;
  discount_type?: string;
  discount_value?: number;
  discount_percent?: number;
  discount_amount?: number;
  tax_percent?: number;
  tax_amount: number;
  line_total: number;
  batch_code?: string;
  batch_number?: string;
  location_id?: string;
  serial_numbers?: string[];
}

export interface SalesInvoiceFormData {
  invoice_number: string;
  auto_generate_invoice_number: boolean;
  series_id?: number;
  series_code?: string;
  offline_bill_number?: string;
  company_id: string;
  customer_id: string;
  customer_name_snapshot?: string;
  customer_gstin?: string;
  customer_pan?: string;
  customer_reg_type?: string;
  place_of_supply?: string;
  billing_address?: string;
  shipping_address?: string;
  customer_snapshot_json?: string;
  billing_address_snapshot_json?: string;
  shipping_address_snapshot_json?: string;
  sales_order_id?: string | number;
  invoice_date: string;
  due_date?: string;
  status: string;
  currency_code: string;
  subtotal: number;
  discount_amount: number;
  tax_amount: number;
  shipping_amount?: number;
  other_charges?: number;
  rounding_amount?: number;
  total_amount: number;
  notes?: string;
  payment_terms?: string;
  auto_post_stock?: boolean;
  lines: SalesInvoiceLineItem[];
}

export interface SalesInvoiceFormPageProps {
  isEdit: boolean;
  isView: boolean;
  id?: string;
  formData: SalesInvoiceFormData;
  setFormData: React.Dispatch<React.SetStateAction<SalesInvoiceFormData>>;
  updateField: <K extends keyof SalesInvoiceFormData>(field: K, value: SalesInvoiceFormData[K]) => void;
  organisations: any[];
  setOrganisations?: React.Dispatch<React.SetStateAction<any[]>>;
  orgAddresses?: any[];
  variants: any[];
  setVariants?: React.Dispatch<React.SetStateAction<any[]>>;
  salesOrders: any[];
  currencies: any[];
  saving: boolean;
  loading: boolean;
  handleSave: (e?: React.FormEvent) => Promise<void>;
  handleClearForm: () => void;
  hasDraft: boolean;
  draftTime: string | null;
  handleRestoreDraft: () => void;
  handleDismissDraft: () => void;
  handleAddLine: () => void;
  handleOpenAddModal?: () => void;
  handleOpenEditModal?: (index: number) => void;
  handleRemoveLine: (index: number) => void;
  handleLineChange: (index: number, field: keyof SalesInvoiceLineItem, value: any, extraMeta?: any) => void;
  handleSelectSalesOrder: (orderId: string) => Promise<void>;
  onBack: () => void;
  onEditNavigate?: () => void;
  onSwitchToFast?: () => void;
  branchBankAccounts?: FastPaymentBankAccount[];
  branchBanksLoading?: boolean;
  customerBankAccounts?: FastPaymentBankAccount[];
  customerBanksLoading?: boolean;
  onFastPaymentChange?: (val: FastPaymentValue) => void;
  onPaymentRecorded?: () => void;
  documentSeries?: UseDocumentSeriesResult;
}

