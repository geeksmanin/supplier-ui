import { useState, useCallback, useRef } from 'react';
import { BusinessOverviewData } from '../components/organisations/cards/types';
import { organisationService } from '../components/organisations/services/organisationService';

export interface StaffOrganisationFilter {
  search?: string;
  status?: string;
  type?: string;
  groupId?: string;
  page?: number;
  limit?: number;
}

export function useStaffOrganisations() {
  const [organisations, setOrganisations] = useState<BusinessOverviewData[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [page, setPage] = useState<number>(1);
  const [limit] = useState<number>(20);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(false);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const pageRef = useRef<number>(1);
  const loadingRef = useRef<boolean>(false);
  const hasMoreRef = useRef<boolean>(true);
  const activeFiltersRef = useRef<StaffOrganisationFilter>({});
  const searchTimeoutRef = useRef<any>(null);

  const isValidLocationPart = (val: any): boolean => {
    if (!val || typeof val !== 'string') return false;
    const s = val.trim().toLowerCase();
    return s !== '' && s !== '[none]' && s !== 'none' && s !== 'null' && s !== 'undefined' && s !== 'n/a';
  };

  const mapOrganisationItem = (item: any): BusinessOverviewData => {
    let shortAddress = '';
    const addrs = item.addresses || item.Addresses || [];
    const primaryAddr = addrs.find((a: any) => a.is_default || a.type === 'BILLING') || addrs[0];
    if (primaryAddr) {
      const parts = [primaryAddr.city, primaryAddr.district, primaryAddr.state].filter(isValidLocationPart);
      const uniqueParts: string[] = [];
      parts.forEach((p) => {
        const cleanP = String(p).trim();
        if (cleanP && !uniqueParts.some((u) => u.toLowerCase() === cleanP.toLowerCase())) {
          uniqueParts.push(cleanP);
        }
      });
      shortAddress = uniqueParts.join(', ');
    } else if (item.billing_address) {
      const b = item.billing_address;
      shortAddress = [b.city, b.district, b.state].filter(isValidLocationPart).join(', ');
    } else if (item.city || item.state) {
      shortAddress = [item.city, item.district, item.state].filter(isValidLocationPart).join(', ');
    }

    return {
      id: item.id,
      name: item.name || item.legal_name || 'Unnamed Business',
      trade_name: item.trade_name || item.name,
      constitution: item.constitution || 'PRIVATE_LIMITED',
      gstin: item.gstin || item.tax_number,
      pan: item.pan || item.registration_number,
      status: item.status || 'ACTIVE',
      is_primary: !!item.is_primary,
      logo: item.logo || item.logo_url,
      logo_url: item.logo_url || item.logo,
      assigned_branch_code: item.assigned_branch_code,
      short_address: shortAddress,
      organisation_type: item.organisation_type || item.type,
      organisation_group_id: item.organisation_group_id,
      organisation_group_name: item.organisation_group?.name || item.group_name,
      addresses: addrs,
      contacts: item.contacts || item.Contacts || [],
      created_at: item.created_at,
    };
  };

  const fetchDirectory = useCallback(async (filters?: StaffOrganisationFilter, append = false) => {
    if (loadingRef.current) return;
    loadingRef.current = true;
    if (append) {
      setLoadingMore(true);
    } else {
      setLoading(true);
    }
    setError(null);

    const mergedFilters = { ...(filters || activeFiltersRef.current) };
    if (!append) {
      activeFiltersRef.current = { ...filters };
    }

    const targetPage = append ? pageRef.current + 1 : (mergedFilters.page ?? 1);

    try {
      const params: Record<string, any> = {
        page: targetPage,
        limit: mergedFilters.limit ?? limit,
      };

      if (mergedFilters.search && mergedFilters.search.trim()) {
        params.search = mergedFilters.search.trim();
      }
      if (mergedFilters.status) {
        params.status = mergedFilters.status;
      }
      if (mergedFilters.type) {
        params.type = mergedFilters.type;
      }
      if (mergedFilters.groupId) {
        params.organisation_group_id = mergedFilters.groupId;
      }

      const res = await organisationService.fetchOrganisationsResponse(params);
      const rawList = Array.isArray(res.data?.data) ? res.data.data : [];
      const totalResults =
        res.data?.pagination_data?.total_results ??
        res.data?.pagination?.total_results ??
        rawList.length;

      const mappedList: BusinessOverviewData[] = rawList.map(mapOrganisationItem);

      pageRef.current = targetPage;
      setPage(targetPage);
      setTotal(totalResults);

      const moreAvailable = rawList.length >= limit && targetPage * limit < totalResults;
      hasMoreRef.current = moreAvailable;
      setHasMore(moreAvailable);

      if (append) {
        setOrganisations((prev) => {
          const existingIds = new Set(prev.map((o) => o.id));
          const uniqueNew = mappedList.filter((o) => !existingIds.has(o.id));
          if (uniqueNew.length === 0) {
            hasMoreRef.current = false;
            setHasMore(false);
          }
          return [...prev, ...uniqueNew];
        });
      } else {
        setOrganisations(mappedList);
      }

      return mappedList;
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Failed to fetch organisations directory';
      setError(msg);
      return [];
    } finally {
      loadingRef.current = false;
      setLoading(false);
      setLoadingMore(false);
    }
  }, [limit]);

  const loadMore = useCallback(async (currentFilters?: StaffOrganisationFilter) => {
    if (loadingRef.current || !hasMoreRef.current) return;
    await fetchDirectory(currentFilters, true);
  }, [fetchDirectory]);

  const searchDebounced = useCallback((searchQuery: string, currentFilters?: StaffOrganisationFilter) => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    searchTimeoutRef.current = setTimeout(() => {
      fetchDirectory({ ...currentFilters, search: searchQuery, page: 1 }, false);
    }, 350);
  }, [fetchDirectory]);

  return {
    organisations,
    total,
    page,
    hasMore,
    loading,
    loadingMore,
    error,
    fetchDirectory,
    loadMore,
    searchDebounced,
    refresh: (filters?: StaffOrganisationFilter) => fetchDirectory({ ...filters, page: 1 }, false),
  };
}
