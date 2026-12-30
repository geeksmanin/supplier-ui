import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useBranch, useRefreshOnVisible, fetchAllPaginated } from '@geeksman/core-ui';
import { usePartyLedger } from '../../hooks/usePartyLedger';
import type { PartyBalanceResponse, PartyBalanceType } from './partyLedger.types';

export function usePartyLedgerListPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { loading, listPartyLedgers } = usePartyLedger();
  const { activeBranch, availableBranches, isMultiBranch } = useBranch();

  const urlSearch = searchParams.get('search') || '';
  const organisationType = searchParams.get('organisation_type') || '';
  const balanceType = (searchParams.get('balance_type') || '') as PartyBalanceType | '';
  const urlBranch = searchParams.get('branch_code') || '';
  const selectedBranch = urlBranch || (activeBranch && activeBranch !== 'ALL' ? activeBranch : 'ALL');
  const page = Math.max(1, Number(searchParams.get('page') || 1));
  const limit = Math.max(10, Number(searchParams.get('limit') || 20));
  const highlightedId = searchParams.get('highlightedId') || '';

  // Local input buffer prevents keystroke loss during rapid typing before URL sync settles
  const [search, setSearchState] = useState(urlSearch);
  const searchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    setSearchState(urlSearch);
  }, [urlSearch]);
  useEffect(() => {
    return () => {
      if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    };
  }, []);

  const [items, setItems] = useState<PartyBalanceResponse[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [lookupRef, setLookupRef] = useState('');
  const [drawerRef, setDrawerRef] = useState<string | null>(null);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [selectedMobileParty, setSelectedMobileParty] = useState<PartyBalanceResponse | null>(null);

  const updateParam = useCallback(
    (patch: Record<string, string | number | null>) => {
      if ('search' in patch) {
        setSearchState(patch.search === null ? '' : String(patch.search));
      }
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          Object.entries(patch).forEach(([k, v]) => {
            if (v === null || v === '') next.delete(k);
            else next.set(k, String(v));
          });
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  const handleSearchChange = useCallback(
    (val: string) => {
      setSearchState(val);
      if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
      searchDebounceRef.current = setTimeout(() => {
        updateParam({ search: val, page: 1 });
      }, 300);
    },
    [updateParam]
  );

  const fetchLedgers = useCallback(async () => {
    const res = await listPartyLedgers({
      search: urlSearch,
      organisation_type: organisationType,
      balance_type: balanceType,
      branch_code: selectedBranch === 'ALL' ? '' : selectedBranch,
      page,
      limit,
    });
    setItems(res.items);
    setTotal(res.total);
    setTotalPages(Math.max(1, res.totalPages));
  }, [listPartyLedgers, urlSearch, organisationType, balanceType, selectedBranch, page, limit]);

  const handleExportAll = useCallback(async () => {
    return fetchAllPaginated(async (p, lim) => {
      const res = await listPartyLedgers({
        search: urlSearch,
        organisation_type: organisationType,
        balance_type: balanceType,
        branch_code: selectedBranch === 'ALL' ? '' : selectedBranch,
        page: p,
        limit: lim,
      });
      return { items: res.items, total: res.total };
    });
  }, [listPartyLedgers, urlSearch, organisationType, balanceType, selectedBranch]);

  useEffect(() => {
    fetchLedgers();
  }, [fetchLedgers]);

  useRefreshOnVisible(() => {
    fetchLedgers();
  });

  useEffect(() => {
    if (!highlightedId) return;
    const row = document.getElementById(`row-${highlightedId}`);
    if (row) {
      row.scrollIntoView({ behavior: 'smooth', block: 'center' });
      row.classList.add('row-flash-highlight');
      const timer = setTimeout(() => row.classList.remove('row-flash-highlight'), 2400);
      return () => clearTimeout(timer);
    }
  }, [highlightedId, items]);

  const kpis = useMemo(() => {
    let totalReceivable = 0;
    let totalPayable = 0;
    for (const p of items) {
      if (p.net_balance > 0) totalReceivable += p.net_balance;
      else if (p.net_balance < 0) totalPayable += Math.abs(p.net_balance);
    }
    return {
      totalReceivable,
      totalPayable,
      netPosition: totalReceivable - totalPayable,
      count: total,
    };
  }, [items, total]);

  const columnFilters = useMemo<Record<string, string>>(() => {
    const f: Record<string, string> = {};
    if (urlSearch) f.party = urlSearch;
    if (organisationType) f.organisation_type = organisationType;
    if (balanceType) f.net_balance = balanceType;
    return f;
  }, [urlSearch, organisationType, balanceType]);

  const handleColumnFiltersChange = useCallback(
    (newFilters: Record<string, string>) => {
      updateParam({
        search: newFilters.party || null,
        organisation_type: newFilters.organisation_type || null,
        balance_type: newFilters.net_balance || null,
        page: 1,
      });
    },
    [updateParam]
  );

  const currentQuery = searchParams.toString();
  const openStatement = useCallback(
    (orgId: string) => navigate(`/contacts/party-ledgers/${orgId}${currentQuery ? `?returnQuery=${encodeURIComponent(currentQuery)}` : ''}`),
    [navigate, currentQuery]
  );
  const openNewEntry = useCallback(
    (orgId?: string) => {
      const qp = new URLSearchParams();
      if (orgId) qp.set('organisation_id', orgId);
      if (currentQuery) qp.set('returnQuery', currentQuery);
      navigate(`/contacts/party-ledgers/new${qp.toString() ? `?${qp.toString()}` : ''}`);
    },
    [navigate, currentQuery]
  );
  const openOpeningBalance = useCallback(
    (orgId: string) => navigate(`/contacts/party-ledgers/${orgId}/opening-balance`),
    [navigate]
  );

  const activeFilterCount = (organisationType ? 1 : 0) + (balanceType ? 1 : 0);

  return {
    loading,
    items,
    total,
    page,
    limit,
    totalPages,
    highlightedId,
    search,
    organisationType,
    balanceType,
    columnFilters,
    setColumnFilters: handleColumnFiltersChange,
    kpis,
    lookupRef,
    setLookupRef,
    drawerRef,
    setDrawerRef,
    filterDrawerOpen,
    setFilterDrawerOpen,
    selectedMobileParty,
    setSelectedMobileParty,
    activeFilterCount,
    selectedBranch,
    availableBranches,
    isMultiBranch,
    updateParam,
    handleSearchChange,
    fetchLedgers,
    onExportAll: handleExportAll,
    openStatement,
    openNewEntry,
    openOpeningBalance,
  };
}

export type PartyLedgerListViewProps = ReturnType<typeof usePartyLedgerListPage>;
