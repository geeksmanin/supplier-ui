import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { EnquiriesDesktop } from './Enquiries.desktop';
import { EnquiriesMobile } from './Enquiries.mobile';
import { useCustomerEnquiriesPage } from './useCustomerEnquiriesPage';

export interface EnquiryLine {
  id: string;
  product_id: string;
  variant_id: string;
  quantity: number;
  product_name?: string;
  price?: number;
}

export interface Enquiry {
  id: string;
  enquiry_number: string;
  enquiry_date: string;
  status: 'DRAFT' | 'SUBMITTED' | 'CONVERTED' | 'CLOSED' | 'CANCELLED';
  remarks: string;
}

export interface EnquiriesProps {
  enquiries: Enquiry[];
  loading: boolean;
  error: string | null;
  search: string;
  setSearch: (val: string) => void;
  selectedEnquiry: Enquiry | null;
  setSelectedEnquiry: (enquiry: Enquiry | null) => void;
  enquiryLines: EnquiryLine[];
  loadingDetail: boolean;
  fetchEnquiryDetail: (enquiry: Enquiry) => Promise<void>;
  refreshEnquiries: () => Promise<void>;
}

export const Enquiries: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const props = useCustomerEnquiriesPage();

  return isDesktop ? <EnquiriesDesktop {...props} /> : <EnquiriesMobile {...props} />;
};
