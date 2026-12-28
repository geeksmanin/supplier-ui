import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Contact } from './contactListHelpers';

export function useContactListQuery(
  data: Contact[],
  fetchContacts: (endpoint: string, params: any) => Promise<any>,
  endpoint: string,
  role: string,
  contactType?: string,
  total?: number
) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [isExporting, setIsExporting] = useState(false);

  const currentPage = Number(searchParams.get('page')) || 1;
  const pageSize = Number(searchParams.get('limit')) || 10;
  const searchVal = searchParams.get('search') || '';
  const highlightedId = searchParams.get('highlightedId');

  const columnFilters = useMemo(() => {
    const filters: Record<string, string> = {};
    for (const [key, value] of searchParams.entries()) {
      if (key.startsWith('col_')) filters[key.substring(4)] = value;
    }
    return filters;
  }, [searchParams]);

  const setCurrentPage = (val: number) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set('page', String(val));
        return next;
      },
      { replace: true }
    );
  };

  const setPageSize = (val: number) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set('limit', String(val));
        next.set('page', '1');
        return next;
      },
      { replace: true }
    );
  };

  const setSearchVal = (val: string) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (val) next.set('search', val);
        else next.delete('search');
        next.set('page', '1');
        return next;
      },
      { replace: true }
    );
  };

  const setColumnFilters = (filters: any) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        for (const key of Array.from(next.keys())) {
          if (key.startsWith('col_')) next.delete(key);
        }
        const resolved = typeof filters === 'function' ? filters(columnFilters) : filters;
        for (const [key, value] of Object.entries(resolved)) {
          if (value) next.set(`col_${key}`, String(value));
        }
        next.set('page', '1');
        return next;
      },
      { replace: true }
    );
  };

  const handleResetAll = () => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams();
        const limit = prev.get('limit');
        if (limit) next.set('limit', limit);
        next.set('page', '1');
        return next;
      },
      { replace: true }
    );
  };

  useEffect(() => {
    if (highlightedId && data.length > 0) {
      const element = document.getElementById(`row-${highlightedId}`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        element.classList.add('row-flash-highlight');
        const timer = setTimeout(() => {
          element.classList.remove('row-flash-highlight');
          setSearchParams(
            (prev) => {
              const next = new URLSearchParams(prev);
              next.delete('highlightedId');
              return next;
            },
            { replace: true }
          );
        }, 2000);
        return () => clearTimeout(timer);
      }
    }
  }, [highlightedId, data, setSearchParams]);

  const fetchAllContacts = async (): Promise<Contact[]> => {
    const limit = total && total > 0 ? total : 5000;
    const activeContactType =
      columnFilters['contact_type'] ||
      contactType ||
      (role === 'CUSTOMER' ? 'CUSTOMER' : role === 'EMPLOYEE' ? 'STAFF' : role === 'SUPPLIER' ? 'SUPPLIER' : 'VENDOR');
    const res = await fetchContacts(endpoint, {
      page: 1,
      limit,
      search: searchVal,
      code: columnFilters['code'] || '',
      display_name: columnFilters['display_name'] || '',
      legal_name: columnFilters['legal_name'] || '',
      email: columnFilters['email'] || '',
      phone: columnFilters['phone'] || '',
      status: columnFilters['status'] || '',
      organisation: columnFilters['organisation'] || '',
      contact_type: activeContactType,
    });
    return res.data || [];
  };

  return {
    currentPage,
    pageSize,
    searchVal,
    columnFilters,
    setCurrentPage,
    setPageSize,
    setSearchVal,
    setColumnFilters,
    handleResetAll,
    isExporting,
    setIsExporting,
    fetchAllContacts,
  };
}
