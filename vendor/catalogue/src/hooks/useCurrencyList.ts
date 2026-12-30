import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useToast, useRefreshOnVisible, fetchAllPaginated } from '@geeksman/core-ui';
import {
  fetchCatalogueCurrencies,
  createCatalogueCurrency,
  updateCatalogueCurrency,
  deleteCatalogueCurrency,
  setBaseCatalogueCurrency,
} from '../services/currencyService';

export interface CurrencyItem {
  id: number;
  code: string;
  symbol: string;
  name: string;
  is_active: boolean;
  is_base: boolean;
  exchange_rate: number;
}

export function useCurrencyList() {
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [currencies, setCurrencies] = useState<CurrencyItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQueryState] = useState(() => searchParams.get('search') || '');
  const [columnFilters, setColumnFilters] = useState<Record<string, string>>({});
  const [pageSize, setPageSize] = useState(() => Number(searchParams.get('limit')) || 10);
  const [currentPage, setCurrentPage] = useState(() => Number(searchParams.get('page')) || 1);
  const [totalItems, setTotalItems] = useState(0);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCurrency, setEditingCurrency] = useState<CurrencyItem | null>(null);
  const [formData, setFormData] = useState({ code: '', symbol: '', name: '', exchange_rate: '1.0', is_active: true });

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [currencyToDelete, setCurrencyToDelete] = useState<number | null>(null);
  const [setBaseModalOpen, setSetBaseModalOpen] = useState(false);
  const [currencyToSetBase, setCurrencyToSetBase] = useState<number | null>(null);

  const setSearchQuery = useCallback((val: string) => {
    setSearchQueryState(val);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (val) next.set('search', val);
      else next.delete('search');
      next.set('page', '1');
      return next;
    });
    setCurrentPage(1);
  }, [setSearchParams]);

  const fetchCurrencies = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const searchVal = columnFilters.code || columnFilters.name || searchQuery;
      const res = await fetchCatalogueCurrencies({ page: currentPage, limit: pageSize, search: searchVal });
      if (res && res.data) {
        setCurrencies(res.data);
        setTotalItems(res.pagination_data?.total_results || res.data.length);
      }
    } catch (err: any) {
      console.error(err);
      setError('Failed to fetch currencies');
    } finally {
      setLoading(false);
    }
  }, [currentPage, pageSize, searchQuery, columnFilters]);

  const handleExportAll = useCallback(async () => {
    const searchVal = columnFilters.code || columnFilters.name || searchQuery;
    return fetchAllPaginated(async (page, limit) => {
      const res = await fetchCatalogueCurrencies({ page, limit, search: searchVal });
      const items = res?.data || [];
      const totalCount = res?.pagination_data?.total_results;
      return { items, total: totalCount };
    });
  }, [searchQuery, columnFilters]);

  useEffect(() => {
    void fetchCurrencies();
  }, [fetchCurrencies]);

  useRefreshOnVisible(() => {
    void fetchCurrencies();
  });

  const handleOpenCreate = () => {
    setEditingCurrency(null);
    setFormData({ code: '', symbol: '', name: '', exchange_rate: '1.0', is_active: true });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (curr: CurrencyItem) => {
    setEditingCurrency(curr);
    setFormData({
      code: curr.code,
      symbol: curr.symbol,
      name: curr.name,
      exchange_rate: String(curr.exchange_rate),
      is_active: curr.is_active,
    });
    setIsModalOpen(true);
  };

  const handleDelete = (id: number) => {
    setCurrencyToDelete(id);
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (currencyToDelete === null) return;
    try {
      await deleteCatalogueCurrency(currencyToDelete);
      showToast('Currency deleted successfully', 'success');
      void fetchCurrencies();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to delete currency', 'error');
    } finally {
      setDeleteModalOpen(false);
      setCurrencyToDelete(null);
    }
  };

  const handleSetBase = (id: number) => {
    setCurrencyToSetBase(id);
    setSetBaseModalOpen(true);
  };

  const confirmSetBase = async () => {
    if (currencyToSetBase === null) return;
    try {
      await setBaseCatalogueCurrency(currencyToSetBase);
      showToast('Base currency updated successfully', 'success');
      void fetchCurrencies();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to set base currency', 'error');
    } finally {
      setSetBaseModalOpen(false);
      setCurrencyToSetBase(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        code: formData.code,
        symbol: formData.symbol,
        name: formData.name,
        exchange_rate: Number(formData.exchange_rate),
        is_active: formData.is_active,
      };
      if (editingCurrency) {
        await updateCatalogueCurrency(editingCurrency.id, payload);
        showToast('Currency updated successfully', 'success');
      } else {
        await createCatalogueCurrency(payload);
        showToast('Currency created successfully', 'success');
      }
      setIsModalOpen(false);
      void fetchCurrencies();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to save currency', 'error');
    }
  };

  return {
    currencies,
    loading,
    error,
    searchQuery,
    setSearchQuery,
    columnFilters,
    setColumnFilters,
    pageSize,
    setPageSize,
    currentPage,
    setCurrentPage,
    totalItems,
    isModalOpen,
    setIsModalOpen,
    editingCurrency,
    formData,
    setFormData,
    deleteModalOpen,
    setDeleteModalOpen,
    setCurrencyToDelete,
    setBaseModalOpen,
    setSetBaseModalOpen,
    setCurrencyToSetBase,
    fetchCurrencies,
    onExportAll: handleExportAll,
    handleOpenCreate,
    handleOpenEdit,
    handleDelete,
    confirmDelete,
    handleSetBase,
    confirmSetBase,
    handleSubmit,
  };
}
