import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { InvoicesDesktop } from './Invoices.desktop';
import { InvoicesMobile } from './Invoices.mobile';
import { useCustomerInvoicesPage } from './useCustomerInvoicesPage';

export interface InvoiceLine {
  id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  line_total: number;
}

export interface Invoice {
  id: string;
  invoice_number: string;
  invoice_date: string;
  due_date: string;
  total_amount: number;
  paid_amount?: number;
  balance_due?: number;
  customer_id?: string;
  party_id?: string;
  organisation_id?: string;
  status: 'DRAFT' | 'UNPAID' | 'PAID' | 'OVERDUE' | 'CANCELLED';
}

export interface CustomerInvoicesProps {
  onPayOnline?: (invoice: Invoice) => void;
  refreshTrigger?: number;
}

export interface InvoicesProps {
  invoices: Invoice[];
  loading: boolean;
  error: string | null;
  search: string;
  setSearch: (val: string) => void;
  selectedInvoice: Invoice | null;
  setSelectedInvoice: (invoice: Invoice | null) => void;
  invoiceLines: InvoiceLine[];
  loadingDetail: boolean;
  fetchInvoiceDetail: (invoice: Invoice) => Promise<void>;
  triggerDownload: (invoice: Invoice) => void;
  refreshInvoices: () => Promise<void>;
  onPayOnline?: (invoice: Invoice) => void;
}

export const Invoices: React.FC<CustomerInvoicesProps> = ({ onPayOnline, refreshTrigger }) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const props = useCustomerInvoicesPage({ onPayOnline, refreshTrigger });

  return isDesktop ? <InvoicesDesktop {...props} /> : <InvoicesMobile {...props} />;
};
