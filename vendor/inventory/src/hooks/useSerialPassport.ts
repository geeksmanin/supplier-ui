import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { apiClient, useRefreshOnVisible, fetchAllPaginated } from '@geeksman/core-ui';

export interface SerialListItem {
  id: number;
  barcode: string;
  sku_code: string;
  variant_id: string;
  variant_name: string;
  product_name: string;
  location_id: string;
  batch_id: number;
  batch_code: string;
  status: string;
  owner_id: string;
  owner_type: string;
  created_at: string;
  updated_at: string;
}

export interface SerialCustodyEvent {
  id: number;
  serial_no: string;
  variant_id: string;
  batch_id: number;
  from_location_id: string;
  to_location_id: string;
  from_org_id: string;
  to_org_id: string;
  voucher_type: string;
  voucher_id: string;
  operator_id: string;
  event_timestamp: string;
  condition_notes: string;
  photo_urls: string;
}

export interface SerialPassportData {
  serial_no: string;
  variant_id: string;
  sku_code: string;
  variant_name: string;
  product_name: string;
  current_status: string;
  current_location: string;
  owner_id: string;
  owner_type: string;
  batch_id: number;
  batch_code: string;
  timeline: SerialCustodyEvent[];
}

function unwrapNullString(val: unknown): string {
  if (!val) return '';
  if (typeof val === 'object' && val !== null && 'Valid' in val) {
    const obj = val as { String?: string; Valid?: boolean };
    return obj.Valid ? String(obj.String || '') : '';
  }
  return String(val);
}

export function formatSerialVariantTitle(item: {
  product_name?: string;
  variant_name?: string;
  sku_code?: string;
  variant_id?: string;
}): string {
  const prod = String(item.product_name || '').trim();
  const variant = String(item.variant_name || '').trim();
  if (prod && variant && prod.toLowerCase() !== variant.toLowerCase()) {
    return `${prod} — ${variant}`;
  }
  if (variant) return variant;
  if (prod) return prod;
  if (item.sku_code) return String(item.sku_code);
  return String(item.variant_id || '-');
}

export function useSerialPassport() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialBarcode = searchParams.get('barcode') || '';
  const searchFromUrl = searchParams.get('search') || '';
  const statusFromUrl = searchParams.get('status') || '';
  const locationFromUrl = searchParams.get('location_id') || '';
  const currentPage = Number(searchParams.get('page')) || 1;
  const pageSize = Number(searchParams.get('limit')) || 15;

  const [barcode, setBarcode] = useState(initialBarcode);
  const [searchVal, setSearchVal] = useState(searchFromUrl);
  const [serials, setSerials] = useState<SerialListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [listLoading, setListLoading] = useState(false);

  const [passportLoading, setPassportLoading] = useState(false);
  const [passportData, setPassportData] = useState<SerialPassportData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchSerials = useCallback(async () => {
    setListLoading(true);
    try {
      const params: Record<string, any> = {
        page: currentPage,
        limit: pageSize,
      };
      if (searchFromUrl) params.search = searchFromUrl;
      if (statusFromUrl) params.status = statusFromUrl;
      if (locationFromUrl) params.location_id = locationFromUrl;

      const res = await apiClient.get('/inventory/serials', { params });
      const rawList = Array.isArray(res?.data?.data?.serials)
        ? res.data.data.serials
        : Array.isArray(res?.data?.data)
        ? res.data.data
        : [];

      const mapped: SerialListItem[] = rawList.map((u: any) => ({
        id: Number(u.id || 0),
        barcode: u.barcode || u.serial_no || '',
        sku_code: unwrapNullString(u.sku_code),
        variant_id: String(u.variant_id || ''),
        variant_name: String(u.variant_name || ''),
        product_name: String(u.product_name || ''),
        location_id: unwrapNullString(u.location_id),
        batch_id: Number(u.batch_id || 0),
        batch_code: u.batch_code || '',
        status: u.status || 'AVAILABLE',
        owner_id: unwrapNullString(u.owner_id),
        owner_type: unwrapNullString(u.owner_type),
        created_at: u.created_at || '',
        updated_at: u.updated_at || '',
      }));

      setSerials(mapped);
      const totalRes = res?.data?.pagination_data?.total_results ?? res?.data?.data?.total_count ?? mapped.length;
      setTotal(Number(totalRes));
    } catch (err) {
      console.error('[useSerialPassport] Failed to fetch serial units:', err);
    } finally {
      setListLoading(false);
    }
  }, [currentPage, pageSize, searchFromUrl, statusFromUrl, locationFromUrl]);

  const handleExportAllSerials = useCallback(async (): Promise<SerialListItem[]> => {
    return fetchAllPaginated<SerialListItem>(async (page, limit) => {
      const params: Record<string, string | number> = { page, limit };
      if (searchFromUrl) params.search = searchFromUrl;
      if (statusFromUrl) params.status = statusFromUrl;
      if (locationFromUrl) params.location_id = locationFromUrl;
      const res = await apiClient.get('/inventory/serials', { params });
      const rawList = Array.isArray(res?.data?.data?.serials)
        ? res.data.data.serials
        : Array.isArray(res?.data?.data)
        ? res.data.data
        : [];
      const items: SerialListItem[] = rawList.map((u: any) => ({
        id: Number(u.id || 0),
        barcode: u.barcode || u.serial_no || '',
        sku_code: unwrapNullString(u.sku_code),
        variant_id: String(u.variant_id || ''),
        variant_name: String(u.variant_name || ''),
        product_name: String(u.product_name || ''),
        location_id: unwrapNullString(u.location_id),
        batch_id: Number(u.batch_id || 0),
        batch_code: u.batch_code || '',
        status: u.status || 'AVAILABLE',
        owner_id: unwrapNullString(u.owner_id),
        owner_type: unwrapNullString(u.owner_type),
        created_at: u.created_at || '',
        updated_at: u.updated_at || '',
      }));
      const totalRes = res?.data?.pagination_data?.total_results ?? res?.data?.data?.total_count;
      return { items, total: totalRes !== undefined ? Number(totalRes) : undefined };
    });
  }, [searchFromUrl, statusFromUrl, locationFromUrl]);

  const handleSearch = useCallback(
    async (targetBarcode?: string) => {
      const query = (targetBarcode !== undefined ? targetBarcode : barcode).trim();
      if (!query) return;

      setBarcode(query);
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.set('barcode', query);
          return next;
        },
        { replace: true }
      );
      setPassportLoading(true);
      setError(null);
      try {
        const res = await apiClient.get(`/inventory/serials/${encodeURIComponent(query)}/passport`);
        const raw = res?.data?.data;
        if (raw) {
          const rawTimeline = Array.isArray(raw.timeline) ? raw.timeline : [];
          setPassportData({
            serial_no: raw.serial_no || query,
            variant_id: String(raw.variant_id || ''),
            sku_code: unwrapNullString(raw.sku_code),
            variant_name: String(raw.variant_name || ''),
            product_name: String(raw.product_name || ''),
            current_status: raw.current_status || 'UNKNOWN',
            current_location: unwrapNullString(raw.current_location),
            owner_id: unwrapNullString(raw.owner_id),
            owner_type: unwrapNullString(raw.owner_type),
            batch_id: Number(raw.batch_id || 0),
            batch_code: raw.batch_code || '',
            timeline: rawTimeline.map((evt: any) => ({
              id: Number(evt.id || 0),
              serial_no: evt.serial_no || query,
              variant_id: String(evt.variant_id || ''),
              batch_id: Number(evt.batch_id || 0),
              from_location_id: unwrapNullString(evt.from_location_id),
              to_location_id: unwrapNullString(evt.to_location_id),
              from_org_id: unwrapNullString(evt.from_org_id),
              to_org_id: unwrapNullString(evt.to_org_id),
              voucher_type: evt.voucher_type || 'EVENT',
              voucher_id: unwrapNullString(evt.voucher_id),
              operator_id: unwrapNullString(evt.operator_id),
              event_timestamp: evt.event_timestamp || evt.created_at || '',
              condition_notes: unwrapNullString(evt.condition_notes),
              photo_urls: unwrapNullString(evt.photo_urls),
            })),
          });
        } else {
          setPassportData(null);
          setError('No passport data found for this barcode.');
        }
      } catch (err: any) {
        setPassportData(null);
        setError(err?.response?.data?.error?.message || err?.response?.data?.message || 'Failed to fetch serial unit passport');
      } finally {
        setPassportLoading(false);
      }
    },
    [barcode, setSearchParams]
  );

  useEffect(() => {
    setSearchVal(searchFromUrl);
  }, [searchFromUrl]);

  useEffect(() => {
    const handler = setTimeout(() => {
      if (searchVal !== searchFromUrl) {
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
  }, [searchVal, searchFromUrl, setSearchParams]);

  useEffect(() => {
    fetchSerials();
  }, [fetchSerials]);

  useEffect(() => {
    if (initialBarcode) {
      handleSearch(initialBarcode);
    }
  }, [initialBarcode]);

  useRefreshOnVisible(() => {
    fetchSerials();
  });

  const setStatusFilter = useCallback(
    (val: string) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (val) next.set('status', val);
          else next.delete('status');
          next.set('page', '1');
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  const setLocationFilter = useCallback(
    (val: string) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (val) next.set('location_id', val);
          else next.delete('location_id');
          next.set('page', '1');
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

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

  const resetAllFilters = useCallback(() => {
    setSearchVal('');
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.delete('search');
        next.delete('status');
        next.delete('location_id');
        next.set('page', '1');
        return next;
      },
      { replace: true }
    );
  }, [setSearchParams]);

  const clearSelectedPassport = useCallback(() => {
    setPassportData(null);
    setError(null);
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.delete('barcode');
        return next;
      },
      { replace: true }
    );
  }, [setSearchParams]);

  return {
    barcode,
    setBarcode,
    searchVal,
    setSearchVal,
    statusFilter: statusFromUrl,
    setStatusFilter,
    locationFilter: locationFromUrl,
    setLocationFilter,
    serials,
    total,
    listLoading,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    fetchSerials,
    onExportAll: handleExportAllSerials,
    passportLoading,
    passportData,
    error,
    handleSearch,
    resetAllFilters,
    clearSelectedPassport,
  };
}
