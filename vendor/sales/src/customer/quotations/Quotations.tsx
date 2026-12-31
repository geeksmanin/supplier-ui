import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { QuotationsDesktop } from './Quotations.desktop';
import { QuotationsMobile } from './Quotations.mobile';
import { useCustomerQuotationsPage } from './useCustomerQuotationsPage';

export interface QuotationLine {
  id: string;
  product_id: string;
  variant_id: string;
  quantity: number;
  unit_price: number;
  line_total: number;
  product_name?: string;
}

export interface Quotation {
  id: string;
  quotation_number: string;
  quotation_date: string;
  valid_until: string;
  status: 'DRAFT' | 'SENT' | 'ACCEPTED' | 'REJECTED' | 'EXPIRED';
  remarks: string;
  total_amount: number;
}

export interface QuotationsProps {
  quotations: Quotation[];
  loading: boolean;
  error: string | null;
  search: string;
  setSearch: (val: string) => void;
  selectedQuotation: Quotation | null;
  setSelectedQuotation: (quotation: Quotation | null) => void;
  quotationLines: QuotationLine[];
  loadingDetail: boolean;
  fetchQuotationDetail: (quotation: Quotation) => Promise<void>;
}

export const Quotations: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const props = useCustomerQuotationsPage();

  return isDesktop ? <QuotationsDesktop {...props} /> : <QuotationsMobile {...props} />;
};
