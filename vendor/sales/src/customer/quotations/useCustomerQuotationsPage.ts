import { useState, useEffect } from 'react';
import { useCustomerSales } from '../../hooks/useCustomerSales';
import { useCatalogue } from '@geeksman/catalogue';
import type { Quotation, QuotationLine, QuotationsProps } from './Quotations';

export function useCustomerQuotationsPage(): QuotationsProps {
  const { fetchCustomerQuotations, fetchCustomerQuotationDetail } = useCustomerSales();
  const { fetchCustomerVariant } = useCatalogue();

  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const [selectedQuotation, setSelectedQuotation] = useState<Quotation | null>(null);
  const [quotationLines, setQuotationLines] = useState<QuotationLine[]>([]);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const fetchQuotations = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchCustomerQuotations();
      setQuotations(data || []);
    } catch (err: any) {
      console.error(err);
      setError('Failed to fetch quotations from customer account.');
    } finally {
      setLoading(false);
    }
  };

  const fetchDetail = async (quotation: Quotation) => {
    setSelectedQuotation(quotation);
    setLoadingDetail(true);
    try {
      const detailRes = await fetchCustomerQuotationDetail(quotation.id);
      const rawLines = detailRes?.lines || [];

      const resolvedLines = await Promise.all(
        rawLines.map(async (line: any) => {
          if (line.variant_id) {
            try {
              const vData = await fetchCustomerVariant(line.variant_id);
              return {
                ...line,
                product_name: vData?.name || `Variant (${line.variant_id})`,
              };
            } catch {
              return { ...line, product_name: `Variant (${line.variant_id})` };
            }
          }
          return { ...line, product_name: `Product (${line.product_id})` };
        }),
      );

      setQuotationLines(resolvedLines);
    } catch (err) {
      console.error('Failed to load quotation details:', err);
    } finally {
      setLoadingDetail(false);
    }
  };

  useEffect(() => {
    fetchQuotations();
  }, []);

  return {
    quotations,
    loading,
    error,
    search,
    setSearch,
    selectedQuotation,
    setSelectedQuotation,
    quotationLines,
    loadingDetail,
    fetchQuotationDetail: fetchDetail,
  };
}
