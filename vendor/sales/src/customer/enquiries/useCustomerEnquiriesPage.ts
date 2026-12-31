import { useState, useEffect } from 'react';
import { useCustomerSales } from '../../hooks/useCustomerSales';
import { useCatalogue } from '@geeksman/catalogue';
import type { EnquiriesProps, Enquiry, EnquiryLine } from './Enquiries';

export function useCustomerEnquiriesPage(): EnquiriesProps {
  const { fetchCustomerEnquiries, fetchCustomerEnquiryDetail } = useCustomerSales();
  const { fetchCustomerVariant } = useCatalogue();

  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const [selectedEnquiry, setSelectedEnquiry] = useState<Enquiry | null>(null);
  const [enquiryLines, setEnquiryLines] = useState<EnquiryLine[]>([]);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const fetchEnquiries = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchCustomerEnquiries();
      setEnquiries(data || []);
    } catch (err: any) {
      console.error(err);
      setError('Failed to fetch enquiries from customer account.');
    } finally {
      setLoading(false);
    }
  };

  const fetchDetail = async (enquiry: Enquiry) => {
    setSelectedEnquiry(enquiry);
    setLoadingDetail(true);
    try {
      const detailRes = await fetchCustomerEnquiryDetail(enquiry.id);
      const rawLines = detailRes?.lines || [];

      const resolvedLines = await Promise.all(
        rawLines.map(async (line: any) => {
          if (line.variant_id) {
            try {
              const variant = await fetchCustomerVariant(line.variant_id);
              return {
                ...line,
                product_name: variant?.name || `Variant (${line.variant_id})`,
                price: variant?.sale_price || variant?.price || 0,
              };
            } catch {
              return { ...line, product_name: `Variant (${line.variant_id})`, price: 0 };
            }
          }
          return { ...line, product_name: `Product (${line.product_id})`, price: 0 };
        }),
      );

      setEnquiryLines(resolvedLines);
    } catch (err) {
      console.error('Failed to load enquiry details:', err);
    } finally {
      setLoadingDetail(false);
    }
  };

  useEffect(() => {
    fetchEnquiries();
  }, []);

  useEffect(() => {
    if (enquiries.length > 0) {
      const searchStr = window.location.hash.includes('?')
        ? window.location.hash.substring(window.location.hash.indexOf('?'))
        : window.location.search;
      const params = new URLSearchParams(searchStr);
      const enquiryId = params.get('enquiryId') || params.get('id');
      if (enquiryId) {
        const matched = enquiries.find((e) => String(e.id) === String(enquiryId));
        if (matched) {
          fetchDetail(matched);
        }
      }
    }
  }, [enquiries]);

  return {
    enquiries,
    loading,
    error,
    search,
    setSearch,
    selectedEnquiry,
    setSelectedEnquiry,
    enquiryLines,
    loadingDetail,
    fetchEnquiryDetail: fetchDetail,
    refreshEnquiries: fetchEnquiries,
  };
}
