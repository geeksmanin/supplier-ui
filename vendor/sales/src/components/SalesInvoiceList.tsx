import React from 'react';
import { SalesInvoiceListDesktop } from './SalesInvoiceList.desktop';
import { SalesInvoiceListMobile } from './SalesInvoiceList.mobile';
import { useSalesInvoiceList } from '../hooks/useSalesInvoiceList';

export interface SalesInvoice {
  id: number;
  invoice_number: string;
  sales_order_id?: number;
  customer_id: string;
  customer_name_snapshot?: string;
  pos_counter_id?: string;
  pos_shift_id?: number;
  metadata?: Record<string, any>;
  business_code?: string;
  customer_gstin?: string;
  invoice_date: string;
  due_date?: string;
  status: string;
  subtotal: number;
  discount_amount: number;
  tax_amount: number;
  total_amount: number;
  currency_code?: string;
  created_at?: string;
}

export interface SalesInvoiceLine {
  id?: number;
  product_id: string;
  variant_id?: string;
  product_name_snapshot?: string;
  sku?: string;
  quantity: number;
  unit_price: number;
  tax_amount: number;
  line_total: number;
}

export const SalesInvoiceList: React.FC = () => {
  const { isDesktop, ...sharedProps } = useSalesInvoiceList();

  if (isDesktop) {
    return <SalesInvoiceListDesktop {...sharedProps} />;
  }

  return <SalesInvoiceListMobile {...sharedProps} />;
};
