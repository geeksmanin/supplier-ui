import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { usePurchaseInvoices } from './usePurchaseInvoices';

export function usePurchaseInvoiceListMobile() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { invoices, loading, fetchInvoices, approveInvoice } = usePurchaseInvoices();

  const searchParam = searchParams.get('search') || '';
  const [searchVal, setSearchVal] = useState(searchParam);

  useEffect(() => {
    fetchInvoices({ search: searchParam, page: 1, limit: 50 });
  }, [fetchInvoices, searchParam]);

  const handleSearchChange = (term: string) => {
    setSearchVal(term);
    const newParams = new URLSearchParams(searchParams);
    if (term.trim()) {
      newParams.set('search', term.trim());
    } else {
      newParams.delete('search');
    }
    setSearchParams(newParams);
  };

  const handleApprove = async (id: number | string) => {
    await approveInvoice(id);
    fetchInvoices({ search: searchParam, page: 1, limit: 50 });
  };

  return {
    navigate,
    invoices,
    loading,
    searchVal,
    handleSearchChange,
    handleApprove,
  };
}
