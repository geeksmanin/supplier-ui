import { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useBranch, useRefreshOnVisible, fetchAllPaginated } from '@geeksman/core-ui';
import { usePartyLedger } from '../../hooks/usePartyLedger';
import type { PartyStatementResponse, PartyVoucherType } from './partyLedger.types';

export function usePartyLedgerStatementPage() {
  const { organisationId = '' } = useParams<{ organisationId: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { loading, submitting, getPartyStatement, voidVoucher } = usePartyLedger();
  const { activeBranch, availableBranches, isMultiBranch } = useBranch();

  const urlBranch = searchParams.get('branch_code') || '';
  const [selectedBranch, setSelectedBranch] = useState<string>(() => {
    return urlBranch || (activeBranch && activeBranch !== 'ALL' ? activeBranch : 'ALL');
  });

  useEffect(() => {
    if (urlBranch && urlBranch !== selectedBranch) {
      setSelectedBranch(urlBranch);
    } else if (!urlBranch && activeBranch && activeBranch !== 'ALL' && selectedBranch === 'ALL') {
      setSelectedBranch(activeBranch);
    }
  }, [urlBranch, activeBranch, selectedBranch]);

  const fromDate = searchParams.get('from_date') || '';
  const toDate = searchParams.get('to_date') || '';
  const voucherType = (searchParams.get('voucher_type') || '') as PartyVoucherType | '';
  const page = Math.max(1, Number(searchParams.get('page') || 1));
  const limit = Math.max(10, Number(searchParams.get('limit') || 50));
  const returnQuery = searchParams.get('returnQuery') || '';

  const [statement, setStatement] = useState<PartyStatementResponse | null>(null);
  const [drawerVoucherId, setDrawerVoucherId] = useState<number | null>(null);
  const [drawerReference, setDrawerReference] = useState<string | null>(null);
  const [voidTargetId, setVoidTargetId] = useState<number | null>(null);
  const [voidReason, setVoidReason] = useState('');
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [statementColumnFilters, setStatementColumnFilters] = useState<Record<string, string>>({});

  useEffect(() => {
    setStatementColumnFilters((prev) => ({
      ...prev,
      voucher_type: voucherType || '',
    }));
  }, [voucherType]);

  const updateParam = useCallback(
    (patch: Record<string, string | number | null>) => {
      const next = new URLSearchParams(searchParams);
      Object.entries(patch).forEach(([k, v]) => {
        if (v === null || v === '') next.delete(k);
        else next.set(k, String(v));
      });
      setSearchParams(next, { replace: true });
    },
    [searchParams, setSearchParams]
  );

  const handleStatementColumnFiltersChange = useCallback(
    (newFilters: Record<string, string>) => {
      setStatementColumnFilters(newFilters);
      if ((newFilters.voucher_type || '') !== voucherType) {
        updateParam({
          voucher_type: newFilters.voucher_type || null,
          page: 1,
        });
      }
    },
    [voucherType, updateParam]
  );

  const fetchStatement = useCallback(async () => {
    if (!organisationId) return;
    const res = await getPartyStatement(organisationId, {
      from_date: fromDate || undefined,
      to_date: toDate || undefined,
      voucher_type: voucherType || undefined,
      branch_code: selectedBranch === 'ALL' ? undefined : selectedBranch,
      page,
      limit,
    });
    setStatement(res);
  }, [organisationId, getPartyStatement, fromDate, toDate, voucherType, selectedBranch, page, limit]);

  const handleExportAll = useCallback(async () => {
    if (!organisationId) return [];
    return fetchAllPaginated(async (p, lim) => {
      const res = await getPartyStatement(organisationId, {
        from_date: fromDate || undefined,
        to_date: toDate || undefined,
        voucher_type: voucherType || undefined,
        branch_code: selectedBranch === 'ALL' ? undefined : selectedBranch,
        page: p,
        limit: lim,
      });
      return { items: res?.entries || [], total: (res as any)?.total_entries ?? (res as any)?.total };
    });
  }, [organisationId, getPartyStatement, fromDate, toDate, voucherType, selectedBranch]);

  useEffect(() => {
    fetchStatement();
  }, [fetchStatement]);

  useRefreshOnVisible(() => {
    fetchStatement();
  });

  const handleConfirmVoid = useCallback(async () => {
    if (!voidTargetId) return;
    const ok = await voidVoucher(voidTargetId, voidReason.trim() || 'Voided from party ledger statement');
    setVoidTargetId(null);
    setVoidReason('');
    if (ok) {
      await fetchStatement();
    }
  }, [voidTargetId, voidReason, voidVoucher, fetchStatement]);

  const goBackToList = useCallback(() => {
    const next = new URLSearchParams(returnQuery);
    if (organisationId) next.set('highlightedId', organisationId);
    navigate(`/contacts/party-ledgers?${next.toString()}`);
  }, [navigate, returnQuery, organisationId]);

  const openRecordEntry = useCallback(() => {
    navigate(`/contacts/party-ledgers/new?organisation_id=${encodeURIComponent(organisationId)}`);
  }, [navigate, organisationId]);

  const openOpeningBalance = useCallback(() => {
    navigate(`/contacts/party-ledgers/${encodeURIComponent(organisationId)}/opening-balance`);
  }, [navigate, organisationId]);

  const filteredEntries = useMemo(() => {
    let rows = statement?.entries || [];
    const vNum = (statementColumnFilters.voucher_number || '').trim().toLowerCase();
    const ref = (statementColumnFilters.reference || '').trim().toLowerCase();
    const narr = (statementColumnFilters.narration || '').trim().toLowerCase();

    if (vNum) {
      rows = rows.filter((r) => r.voucher_number && r.voucher_number.toLowerCase().includes(vNum));
    }
    if (ref) {
      rows = rows.filter((r) => r.reference && r.reference.toLowerCase().includes(ref));
    }
    if (narr) {
      rows = rows.filter((r) => r.narration && r.narration.toLowerCase().includes(narr));
    }
    return rows;
  }, [statement?.entries, statementColumnFilters]);

  const totalPages = statement ? Math.max(1, Math.ceil((statement.total || 0) / limit)) : 1;

  return {
    organisationId,
    loading,
    submitting,
    statement,
    filteredEntries,
    statementColumnFilters,
    setStatementColumnFilters: handleStatementColumnFiltersChange,
    fromDate,
    toDate,
    voucherType,
    selectedBranch,
    availableBranches,
    isMultiBranch,
    page,
    limit,
    totalPages,
    drawerVoucherId,
    setDrawerVoucherId,
    drawerReference,
    setDrawerReference,
    voidTargetId,
    setVoidTargetId,
    voidReason,
    setVoidReason,
    filterDrawerOpen,
    setFilterDrawerOpen,
    updateParam,
    fetchStatement,
    onExportAll: handleExportAll,
    handleConfirmVoid,
    goBackToList,
    openRecordEntry,
    openOpeningBalance,
  };
}

export type PartyLedgerStatementViewProps = ReturnType<typeof usePartyLedgerStatementPage>;
