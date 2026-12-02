import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { apiClient, SelectOption, useRefreshOnVisible } from '@geeksman/core-ui';
import { LedgerListDesktop } from './LedgerList.desktop';
import { LedgerListMobile } from './LedgerList.mobile';

export type LedgerMode = 'by-item' | 'by-location';

const LEDGER_SOURCE_GRN = 'grn' as const;
const LEDGER_SOURCE_INVENTORY_ORDER = 'inventory_order' as const;

export const formatLedgerSourceLabel = (source: string): string => {
  switch (source) {
    case LEDGER_SOURCE_GRN:
      return 'GRN';
    case LEDGER_SOURCE_INVENTORY_ORDER:
      return 'Inventory Order';
    default:
      return source || '-';
  }
};

export const formatLedgerSourceDisplayId = (row: {
  metadata?: Record<string, unknown>;
  Metadata?: Record<string, unknown>;
}): string => {
  const meta = row.metadata || row.Metadata || {};
  const num = meta.source_number;
  if (typeof num === 'string' && num.trim()) return num.trim();
  return '-';
};

export interface TransactionLedgerLine {
  id: number;
  variant_id: string;
  batch_id: number | null;
  qc_status: string;
  current_location_id: string | null;
  prev_location_id: string | null;
  current_location_root_id: string | null;
  prev_location_root_id: string | null;
  prev_qty: number;
  after_qty: number;
  source: string;
  source_id: string;
  transaction_type: string;
  created_by: string | null;
  updated_by?: string | null;
  created_at: string;
  metadata?: Record<string, unknown>;
  /** Legacy JSON key before Audit.Metadata gained a lowercase json tag */
  Metadata?: Record<string, unknown>;
  variant_name?: string;
}

const buildVariantSelectLabel = (v: { id?: string | number; name?: string; sku_code?: string }): string => {
  const sku = v.sku_code || '';
  const name = v.name || '';
  if (sku && name) return `${sku} — ${name}`;
  return sku || name || String(v.id ?? '');
};

export const LedgerList: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const variantId = searchParams.get('variant_id') || '';
  const locationId = searchParams.get('location_id') || '';
  const batchCode = searchParams.get('batch_code') || '';
  const includeSubtree = searchParams.get('include_subtree') === 'true';
  const startDate = searchParams.get('start_date') || '';
  const endDate = searchParams.get('end_date') || '';
  const approverId = searchParams.get('approver_id') || '';
  const direction = searchParams.get('direction') || '';
  const source = searchParams.get('source') || '';
  const qcStatus = searchParams.get('qc_status') || '';
  const sourceId = searchParams.get('source_id') || '';
  const currentPage = Number(searchParams.get('page')) || 1;
  const pageSize = Number(searchParams.get('limit')) || 10;

  const [data, setData] = useState<TransactionLedgerLine[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [locations, setLocations] = useState<SelectOption[]>([]);
  const [users, setUsers] = useState<SelectOption[]>([]);
  const [selectedVariantOptions, setSelectedVariantOptions] = useState<SelectOption[]>([]);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 1024);
  const [totalStock, setTotalStock] = useState<number | null>(null);

  const canFetch = true;

  const columnFilters = {
    variant_id: variantId,
    current_location_id: locationId,
    batch_code: batchCode,
    qc_status: qcStatus,
    transaction_type: direction,
    created_by: approverId,
    source: source,
    source_id: sourceId
  };

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 1024);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const fetchLocations = async () => {
    try {
      const res = await apiClient.get('/locations?limit=1000');
      if (res.data?.data) {
        setLocations(res.data.data.map((l: any) => ({ value: l.id, label: `${l.name} (${l.code})` })));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await apiClient.get('/tenant/users?limit=1000');
      if (res.data?.data) {
        const list = Array.isArray(res.data.data) ? res.data.data : [];
        setUsers(list.map((u: any) => ({
          value: u.id,
          label: u.display_name || u.email || u.id
        })));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchData = async () => {
    if (!canFetch) {
      setData([]);
      setTotal(0);
      return;
    }
    setLoading(true);
    try {
      const endpoint = '/inventory/ledger/by-item';
      const params: Record<string, string | number | boolean> = {
        page: currentPage,
        limit: pageSize,
      };
      if (variantId.trim()) params.variant_id = variantId.trim();
      if (locationId.trim()) params.location_id = locationId.trim();
      if (batchCode.trim()) params.batch_code = batchCode.trim();
      if (includeSubtree && locationId.trim()) params.include_subtree = true;

      if (startDate.trim()) params.start_date = startDate.trim();
      if (endDate.trim()) params.end_date = endDate.trim();
      if (approverId.trim()) params.approver_id = approverId.trim();
      if (direction.trim()) params.direction = direction.trim();
      if (source.trim()) params.source = source.trim();
      if (qcStatus.trim()) params.qc_status = qcStatus.trim();
      if (sourceId.trim()) params.source_id = sourceId.trim();

      const res = await apiClient.get(endpoint, { params });
      if (res.data?.data) {
        const ledgerLines: TransactionLedgerLine[] = Array.isArray(res.data.data) ? res.data.data : [res.data.data];

        // Enrich variant names
        const variantIds = ledgerLines.map(line => line.variant_id).filter(Boolean);
        if (variantIds.length > 0) {
          try {
            const uniqueIds = Array.from(new Set(variantIds));
            const variantsRes = await apiClient.get('/catalogue/variants', {
              params: { ids: uniqueIds.join(','), limit: 100 }
            });
            const variantsList = variantsRes.data?.data || [];
            const variantMap = new Map<string, string>();
            variantsList.forEach((v: any) => {
              variantMap.set(String(v.id), v.name);
            });
            ledgerLines.forEach(line => {
              line.variant_name = variantMap.get(String(line.variant_id)) || '';
            });
          } catch (enrichErr) {
            console.error('Failed to enrich ledger variant names', enrichErr);
          }
        }

        setData(ledgerLines);
        setTotal(
          res.data.pagination_data?.total_results ||
            res.data.pagination?.total_results ||
            ledgerLines.length
        );
      } else {
        setData([]);
        setTotal(0);
      }
    } catch (err) {
      console.error(err);
      setData([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLocations();
    fetchUsers();
  }, []);

  useEffect(() => {
    let cancelled = false;
    const resolveSelectedVariant = async () => {
      const id = variantId.trim();
      if (!id) {
        setSelectedVariantOptions([]);
        return;
      }
      setSelectedVariantOptions((prev) => {
        if (prev.length === 1 && prev[0].value === id) return prev;
        return prev.filter((o) => o.value === id);
      });
      try {
        const res = await apiClient.get('/catalogue/variants', {
          params: { ids: id, limit: 1 }
        });
        const list = res.data?.data
          ? (Array.isArray(res.data.data) ? res.data.data : [res.data.data])
          : [];
        const v = list[0];
        if (cancelled) return;
        if (v) {
          setSelectedVariantOptions([
            { value: String(v.id), label: buildVariantSelectLabel(v) }
          ]);
        } else {
          setSelectedVariantOptions([{ value: id, label: id }]);
        }
      } catch (err) {
        console.error(err);
        if (!cancelled) {
          setSelectedVariantOptions([{ value: id, label: id }]);
        }
      }
    };
    resolveSelectedVariant();
    return () => {
      cancelled = true;
    };
  }, [variantId]);

  useEffect(() => {
    fetchData();
  }, [variantId, locationId, batchCode, includeSubtree, startDate, endDate, approverId, direction, source, qcStatus, currentPage, pageSize]);

  // Fetch total stock across all locations whenever variant or batch filter changes
  useEffect(() => {
    const fetchTotalStock = async () => {
      if (!variantId.trim()) {
        setTotalStock(null);
        return;
      }
      try {
        const params: Record<string, string> = { variant_id: variantId.trim() };
        if (batchCode.trim()) params.batch_code = batchCode.trim();
        const res = await apiClient.get('/inventory/stock-ledgers/total', { params });
        const result = res.data?.data;
        setTotalStock(typeof result?.total_stock === 'number' ? result.total_stock : null);
      } catch {
        setTotalStock(null);
      }
    };
    fetchTotalStock();
  }, [variantId, batchCode]);

  useRefreshOnVisible(() => {
    fetchData();
    fetchLocations();
    fetchUsers();
  });

  const updateParams = (patch: Record<string, string | null>) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      Object.entries(patch).forEach(([key, value]) => {
        if (value === null || value === '') next.delete(key);
        else next.set(key, value);
      });
      return next;
    }, { replace: true });
  };

  const setColumnFilters = (newFilters: Record<string, string>) => {
    updateParams({
      variant_id: newFilters.variant_id || null,
      location_id: newFilters.current_location_id || null,
      batch_code: newFilters.batch_code || null,
      qc_status: newFilters.qc_status || null,
      direction: newFilters.transaction_type || null,
      approver_id: newFilters.created_by || null,
      source: newFilters.source || null,
      page: '1'
    });
  };

  const setIncludeSubtree = (val: boolean) => {
    updateParams({ include_subtree: val ? 'true' : null, page: '1' });
  };

  const setStartDate = (val: string) => updateParams({ start_date: val || null, page: '1' });
  const setEndDate = (val: string) => updateParams({ end_date: val || null, page: '1' });

  const setCurrentPage = (val: number) => updateParams({ page: String(val) });
  const setPageSize = (val: number) => updateParams({ limit: String(val), page: '1' });

  const sharedProps = {
    data,
    total,
    loading,
    canFetch,
    variantId,
    selectedVariantOptions,
    locationId,
    batchCode,
    totalStock,
    includeSubtree,
    setIncludeSubtree,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    locations,
    users,
    fetchData,
    columnFilters,
    setColumnFilters
  };

  return isMobile ? <LedgerListMobile {...sharedProps} /> : <LedgerListDesktop {...sharedProps} />;
};
