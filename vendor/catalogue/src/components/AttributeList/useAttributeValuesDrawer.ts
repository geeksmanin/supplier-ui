import { useState, useEffect, useCallback } from 'react';
import { AttributeItem, AttributeValueItem, PaginatedValuesResult } from './useAttributes';

export const useAttributeValuesDrawer = (
  attribute: AttributeItem,
  fetchValues: (attributeId: string | number, page: number, limit: number, search: string) => Promise<PaginatedValuesResult>,
  onAddValues: (attributeId: string | number, rawValue: string) => Promise<boolean>,
  onDeleteValue: (id: string | number) => Promise<boolean>
) => {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const limit = 50;
  const [items, setItems] = useState<AttributeValueItem[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [newVal, setNewVal] = useState('');

  const loadPage = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchValues(attribute.id, page, limit, search);
      setItems(res.items || []);
      setTotal(res.total || 0);
      setTotalPages(res.total_pages || 1);
    } finally {
      setLoading(false);
    }
  }, [attribute.id, fetchValues, limit, page, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadPage();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadPage]);

  const handleAdd = async () => {
    if (!newVal.trim()) return;
    const ok = await onAddValues(attribute.id, newVal);
    if (ok) {
      setNewVal('');
      setPage(1);
      loadPage();
    }
  };

  const handleDelete = async (id: string | number) => {
    const ok = await onDeleteValue(id);
    if (ok) loadPage();
  };

  return {
    search,
    onSearchChange: (val: string) => {
      setSearch(val);
      setPage(1);
    },
    newVal,
    onNewValChange: setNewVal,
    onAdd: handleAdd,
    onDelete: handleDelete,
    items,
    loading,
    page,
    totalPages,
    total,
    limit,
    onPrevPage: () => setPage((p) => Math.max(1, p - 1)),
    onNextPage: () => setPage((p) => Math.min(totalPages, p + 1)),
  };
};
