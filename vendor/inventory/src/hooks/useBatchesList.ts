import { useState, useEffect, useCallback } from 'react';
import { SetURLSearchParams } from 'react-router-dom';
import { apiClient, useToast, useRefreshOnVisible, fetchAllPaginated } from '@geeksman/core-ui';
import { fetchCatalogueVariants } from '@geeksman/catalogue';
import { fetchStockSummary } from './useInventoryStock';

export interface LedgerBatchRow {
  rowKey: string;
  batch_id: number;
  batch_code: string;
  variant_id: string;
  variant_name?: string;
  sku_code?: string;
  location_id: string;
  location_name?: string;
  net_balance: number;
  expiry_date?: string;
  purchase_invoice_id?: string;
  purchase_invoice_number?: string;
  supplier_id?: string;
  supplier_name?: string;
}

export interface BatchDetailPayload {
  batch: {
    id: number;
    inventory_item_id: string;
    batch_code: string;
    expiry_date?: string | { Time: string; Valid: boolean } | null;
    manufacturing_date?: string | { Time: string; Valid: boolean } | null;
    purchase_invoice_id?: string | { String: string; Valid: boolean } | null;
    purchase_invoice_number?: string | { String: string; Valid: boolean } | null;
    supplier_id?: string | { String: string; Valid: boolean } | null;
    supplier_name?: string | { String: string; Valid: boolean } | null;
  };
  variant?: {
    id?: string | number;
    name?: string;
    sku_code?: string;
  } | null;
  locations?: any[];
  serial_units?: any[];
  ledger?: any[];
}

export interface CatalogueVariantOption {
  id: number | string;
  name?: string;
  sku_code?: string;
}

export function unwrapNullString(val: unknown): string {
  if (!val) return '';
  if (typeof val === 'object' && val !== null && 'Valid' in val) {
    const obj = val as { String?: string; Valid?: boolean };
    return obj.Valid ? String(obj.String || '') : '';
  }
  return String(val);
}

export function unwrapNullDate(val: unknown): string {
  if (!val) return '';
  if (typeof val === 'object' && val !== null && 'Valid' in val) {
    const obj = val as { Time?: string; Valid?: boolean };
    return obj.Valid && obj.Time ? String(obj.Time).slice(0, 10) : '';
  }
  const s = String(val);
  return s ? s.slice(0, 10) : '';
}

const buildVariantDisplayName = (variant: CatalogueVariantOption): string => {
  const sku = variant.sku_code || '';
  const name = variant.name || '';
  if (sku && name) return `${sku} — ${name}`;
  return sku || name || '-';
};

export function useBatchesList(searchParams: URLSearchParams, setSearchParams: SetURLSearchParams) {
  const { showToast } = useToast();
  const searchValFromUrl = searchParams.get('search') || '';
  const expiryFilter = searchParams.get('expiry_status') || '';
  const currentPage = Number(searchParams.get('page')) || 1;
  const pageSize = Number(searchParams.get('limit')) || 15;

  const [searchVal, setSearchVal] = useState(searchValFromUrl);
  const [data, setData] = useState<LedgerBatchRow[]>([]);
  const [variantsList, setVariantsList] = useState<CatalogueVariantOption[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const [selectedBatch, setSelectedBatch] = useState<LedgerBatchRow | null>(null);
  const [batchDetail, setBatchDetail] = useState<BatchDetailPayload | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    entity_id: '',
    entity_display_name: '',
    manufacturing_date: '',
    expiry_date: '',
  });

  const fetchVariants = useCallback(async (): Promise<CatalogueVariantOption[]> => {
    try {
      const list = await fetchCatalogueVariants({ page: 1, limit: 100 });
      setVariantsList(list || []);
      return (list || []) as CatalogueVariantOption[];
    } catch {
      showToast('Failed to load catalogue variants', 'error');
      return [];
    }
  }, [showToast]);

  const mapAndFilterBatches = useCallback((rawRows: any[]) => {
    const mapped: LedgerBatchRow[] = rawRows.map((row: any, idx: number) => ({
      rowKey: `${row.batch_id || 0}-${row.variant_id || ''}-${row.batch_code || 'DEFAULT'}-${row.account_code || idx}`,
      batch_id: Number(row.batch_id || 0),
      batch_code: row.batch_code || 'DEFAULT',
      variant_id: String(row.variant_id || ''),
      variant_name: row.variant_name || row.item_name || '',
      sku_code: row.sku_code || '',
      location_id: row.account_code || row.location_id || '',
      location_name: row.account_name || row.account_code || '',
      net_balance: Number(row.net_balance ?? row.available_quantity ?? 0),
      expiry_date: unwrapNullDate(row.expiry_date),
      purchase_invoice_id: unwrapNullString(row.purchase_invoice_id),
      purchase_invoice_number: unwrapNullString(row.purchase_invoice_number),
      supplier_id: unwrapNullString(row.supplier_id),
      supplier_name: unwrapNullString(row.supplier_name),
    }));

    mapped.sort((a, b) => {
      if (!a.expiry_date) return 1;
      if (!b.expiry_date) return -1;
      return new Date(a.expiry_date).getTime() - new Date(b.expiry_date).getTime();
    });

    return expiryFilter
      ? mapped.filter((row) => {
          if (!row.expiry_date) return expiryFilter === 'no_expiry';
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          const exp = new Date(row.expiry_date);
          exp.setHours(0, 0, 0, 0);
          const diffDays = Math.ceil((exp.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
          if (expiryFilter === 'expired') return diffDays < 0;
          if (expiryFilter === 'expiring_soon') return diffDays >= 0 && diffDays <= 30;
          if (expiryFilter === 'safe') return diffDays > 30;
          return true;
        })
      : mapped;
  }, [expiryFilter]);

  const handleExportAll = useCallback(async () => {
    const allRaw = await fetchAllPaginated(async (page, limit) => {
      const params: Record<string, any> = {
        category: 'LOCATIONS',
        target: 'LOCATION_BIN',
        only_positive: 'true',
        page,
        limit,
      };
      if (searchValFromUrl) params.search = searchValFromUrl;
      const res = await fetchStockSummary(params);
      const rawRows = Array.isArray(res?.data?.data?.rows)
        ? res.data.data.rows
        : Array.isArray(res?.data?.data)
        ? res.data.data
        : [];
      const totalRes = res?.data?.data?.total_count ?? res?.data?.pagination_data?.total_results;
      return { items: rawRows, total: totalRes !== undefined ? Number(totalRes) : undefined };
    });
    return mapAndFilterBatches(allRaw);
  }, [searchValFromUrl, mapAndFilterBatches]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, any> = {
        category: 'LOCATIONS',
        target: 'LOCATION_BIN',
        only_positive: 'true',
        page: currentPage,
        limit: pageSize,
      };
      if (searchValFromUrl) params.search = searchValFromUrl;

      const res = await fetchStockSummary(params);
      const rawRows = Array.isArray(res?.data?.data?.rows)
        ? res.data.data.rows
        : Array.isArray(res?.data?.data)
        ? res.data.data
        : [];

      const filtered = mapAndFilterBatches(rawRows);

      setData(filtered);
      const totalRes = res?.data?.data?.total_count ?? res?.data?.pagination_data?.total_results ?? filtered.length;
      setTotal(Number(totalRes));
    } catch (err) {
      console.error(err);
      showToast('Failed to load lots & batches from stock ledger', 'error');
    } finally {
      setLoading(false);
    }
  }, [currentPage, pageSize, searchValFromUrl, expiryFilter, showToast]);

  const openBatchDetail = useCallback(
    async (row: LedgerBatchRow) => {
      setSelectedBatch(row);
      setBatchDetail(null);
      setDetailLoading(true);
      try {
        const params: Record<string, any> = {
          variant_id: row.variant_id,
          batch_code: row.batch_code,
        };
        if (row.batch_id > 0) params.id = row.batch_id;
        const res = await apiClient.get('/inventory/batches/detail', { params });
        setBatchDetail(res?.data?.data || null);
      } catch (err) {
        console.error(err);
        showToast('Failed to load batch provenance details', 'error');
      } finally {
        setDetailLoading(false);
      }
    },
    [showToast]
  );

  const closeBatchDetail = useCallback(() => {
    setSelectedBatch(null);
    setBatchDetail(null);
  }, []);

  useEffect(() => {
    setSearchVal(searchValFromUrl);
  }, [searchValFromUrl]);

  useEffect(() => {
    const handler = setTimeout(() => {
      if (searchVal !== searchValFromUrl) {
        setSearchParams(
          (prev) => {
            const next = new URLSearchParams(prev);
            if (searchVal) next.set('search', searchVal);
            else next.delete('search');
            next.set('page', '1');
            return next;
          },
          { replace: true }
        );
      }
    }, 300);
    return () => clearTimeout(handler);
  }, [searchVal, searchValFromUrl, setSearchParams]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useRefreshOnVisible(() => {
    fetchData();
  });

  const setCurrentPage = useCallback(
    (val: number) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.set('page', String(val));
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  const setPageSize = useCallback(
    (val: number) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.set('limit', String(val));
          next.set('page', '1');
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  const setExpiryFilter = useCallback(
    (val: string) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (val) next.set('expiry_status', val);
          else next.delete('expiry_status');
          next.set('page', '1');
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  const handleOpenCreate = useCallback(async () => {
    const list = await fetchVariants();
    const firstVariant = list[0];
    setFormData({
      name: '',
      entity_id: firstVariant ? String(firstVariant.id) : '',
      entity_display_name: firstVariant ? buildVariantDisplayName(firstVariant) : '',
      manufacturing_date: '',
      expiry_date: '',
    });
    setShowModal(true);
  }, [fetchVariants]);

  const handleVariantSelect = useCallback(
    (variantId: string) => {
      const variant = variantsList.find((v) => String(v.id) === variantId);
      setFormData((prev) => ({
        ...prev,
        entity_id: variantId,
        entity_display_name: variant ? buildVariantDisplayName(variant) : '',
      }));
    },
    [variantsList]
  );

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!formData.entity_id || !formData.name.trim()) {
        showToast('Please enter batch code and select a catalogue variant', 'error');
        return;
      }
      try {
        const payload: Record<string, unknown> = {
          inventory_item_id: formData.entity_id,
          batch_code: formData.name.trim(),
        };
        if (formData.manufacturing_date) {
          payload.manufacturing_date = { Time: new Date(formData.manufacturing_date).toISOString(), Valid: true };
        }
        if (formData.expiry_date) {
          payload.expiry_date = { Time: new Date(formData.expiry_date).toISOString(), Valid: true };
        }

        await apiClient.post('/inventory/batches', payload);
        setShowModal(false);
        showToast('Batch created successfully', 'success');
        fetchData();
      } catch (err: any) {
        console.error(err);
        showToast(err?.response?.data?.message || 'Failed to create batch', 'error');
      }
    },
    [formData, showToast, fetchData]
  );

  return {
    data,
    total,
    loading,
    searchVal,
    setSearchVal,
    expiryFilter,
    setExpiryFilter,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    fetchData,
    onExportAll: handleExportAll,
    selectedBatch,
    batchDetail,
    detailLoading,
    openBatchDetail,
    closeBatchDetail,
    showModal,
    setShowModal,
    formData,
    setFormData,
    variantsList,
    handleOpenCreate,
    handleVariantSelect,
    handleSubmit,
  };
}
