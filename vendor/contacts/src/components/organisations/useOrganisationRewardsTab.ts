import React, { useState, useEffect, useCallback } from 'react';
import { useToast } from '@geeksman/core-ui';
import { useRewardsLedger } from '../../hooks/useRewardsLedger';
import type {
  OrganisationRewardsTabProps,
  PartyRewardEntry,
  PartyRewardStatement,
} from './OrganisationRewardsTab.types';

export function useOrganisationRewardsTab({
  organisationId,
  organisationName,
  onBalanceUpdated,
}: OrganisationRewardsTabProps) {
  const { showToast } = useToast();
  const { fetchRewardsStatement, assignRewards, deductRewards, voidRewardsVoucher } = useRewardsLedger();

  const [statement, setStatement] = useState<PartyRewardStatement | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [dateFrom, setDateFrom] = useState<string>('');
  const [dateTo, setDateTo] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const pageSize = 25;

  const [assignModalOpen, setAssignModalOpen] = useState<boolean>(false);
  const [deductModalOpen, setDeductModalOpen] = useState<boolean>(false);
  const [voidModalOpen, setVoidModalOpen] = useState<boolean>(false);
  const [selectedEntryToVoid, setSelectedEntryToVoid] = useState<PartyRewardEntry | null>(null);
  const [voidReason, setVoidReason] = useState<string>('');
  const [voidSubmitting, setVoidSubmitting] = useState<boolean>(false);

  const [assignPoints, setAssignPoints] = useState<string>('');
  const [assignNarration, setAssignNarration] = useState<string>('');
  const [assignReference, setAssignReference] = useState<string>('');
  const [assignSubmitting, setAssignSubmitting] = useState<boolean>(false);

  const [deductPoints, setDeductPoints] = useState<string>('');
  const [deductNarration, setDeductNarration] = useState<string>('');
  const [deductReference, setDeductReference] = useState<string>('');
  const [deductSubmitting, setDeductSubmitting] = useState<boolean>(false);

  const fetchStatement = useCallback(async (pageToFetch: number = currentPage) => {
    setLoading(true);
    try {
      const params: any = {
        organisation_id: organisationId,
        page: pageToFetch,
        limit: pageSize,
      };
      if (dateFrom) {
        params.from_date = dateFrom;
        params.date_from = dateFrom;
      }
      if (dateTo) {
        params.to_date = dateTo;
        params.date_to = dateTo;
      }

      const d = await fetchRewardsStatement(params);
      if (d) {
        setStatement(d);
        if (typeof d.closing_balance === 'number' && onBalanceUpdated) {
          onBalanceUpdated(d.closing_balance);
        }
      }
    } catch (err) {
      console.error('Failed to load party reward statement:', err);
    } finally {
      setLoading(false);
    }
  }, [currentPage, dateFrom, dateTo, fetchRewardsStatement, onBalanceUpdated, organisationId]);

  useEffect(() => {
    if (organisationId) {
      setCurrentPage(1);
      fetchStatement(1);
    }
  }, [organisationId, dateFrom, dateTo]);

  const handleExportCSV = useCallback(() => {
    if (!statement?.entries || statement.entries.length === 0) {
      showToast('No entries to export', 'info');
      return;
    }
    const headers = ['Date', 'Voucher Number', 'Activity', 'Points Earned', 'Points Redeemed', 'Running Balance', 'Narration', 'Reference'];
    const rows = (statement.entries || []).map((e) => [
      new Date(e.transaction_date).toLocaleDateString(),
      `"${(e.voucher_number || '').replace(/"/g, '""')}"`,
      e.entry_type === 'CREDIT' ? 'EARNED' : 'REDEEMED',
      e.entry_type === 'CREDIT' ? ((e.credit_points ?? e.points) || 0) : '',
      e.entry_type === 'DEBIT' ? ((e.debit_points ?? e.points) || 0) : '',
      e.running_balance,
      `"${(e.narration || '').replace(/"/g, '""')}"`,
      `"${(e.reference || '').replace(/"/g, '""')}"`,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Reward_Passbook_${organisationName.replace(/[^a-zA-Z0-9]/g, '_')}_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Reward passbook CSV exported successfully', 'success');
  }, [organisationName, showToast, statement]);

  const handleAssignSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    const pts = parseFloat(assignPoints);
    if (isNaN(pts) || pts <= 0) {
      showToast('Please enter a valid positive number of points', 'error');
      return;
    }

    setAssignSubmitting(true);
    try {
      await assignRewards({
        organisation_id: organisationId,
        points: pts,
        reference: assignReference.trim() || undefined,
        narration: assignNarration.trim() || undefined,
      });
      setAssignModalOpen(false);
      setAssignPoints('');
      setAssignNarration('');
      await fetchStatement(1);
      setCurrentPage(1);
      if (onBalanceUpdated) onBalanceUpdated();
    } catch (err) {
      console.error(err);
    } finally {
      setAssignSubmitting(false);
    }
  }, [assignNarration, assignPoints, assignReference, assignRewards, fetchStatement, onBalanceUpdated, organisationId, showToast]);

  const handleDeductSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    const pts = parseFloat(deductPoints);
    const avail = statement?.closing_balance || 0;
    if (isNaN(pts) || pts <= 0) {
      showToast('Please enter a valid positive number of points', 'error');
      return;
    }
    if (pts > avail) {
      showToast(`Cannot deduct ${pts} points. Available balance is only ${avail}.`, 'error');
      return;
    }

    setDeductSubmitting(true);
    try {
      await deductRewards({
        organisation_id: organisationId,
        points: pts,
        reference: deductReference.trim() || undefined,
        narration: deductNarration.trim() || undefined,
      });
      setDeductModalOpen(false);
      setDeductPoints('');
      setDeductNarration('');
      await fetchStatement(1);
      setCurrentPage(1);
      if (onBalanceUpdated) onBalanceUpdated();
    } catch (err) {
      console.error(err);
    } finally {
      setDeductSubmitting(false);
    }
  }, [deductNarration, deductPoints, deductReference, deductRewards, fetchStatement, onBalanceUpdated, organisationId, showToast, statement]);

  const handleVoidSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEntryToVoid?.voucher_id) return;
    if (!voidReason.trim()) {
      showToast('Please provide a reason for voiding', 'error');
      return;
    }

    setVoidSubmitting(true);
    try {
      await voidRewardsVoucher(String(selectedEntryToVoid.voucher_id), {
        reason: voidReason.trim(),
      });
      setVoidModalOpen(false);
      setVoidReason('');
      setSelectedEntryToVoid(null);
      await fetchStatement(currentPage);
      if (onBalanceUpdated) onBalanceUpdated();
    } catch (err) {
      console.error(err);
    } finally {
      setVoidSubmitting(false);
    }
  }, [currentPage, fetchStatement, onBalanceUpdated, selectedEntryToVoid, showToast, voidReason, voidRewardsVoucher]);

  const filteredEntries = (statement?.entries || []).filter((e) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      (e.voucher_number && e.voucher_number.toLowerCase().includes(q)) ||
      (e.narration && e.narration.toLowerCase().includes(q)) ||
      (e.reference && e.reference.toLowerCase().includes(q))
    );
  });

  const openAssignModal = useCallback(() => {
    setAssignReference(`REW-CR-${Date.now()}`);
    setAssignModalOpen(true);
  }, []);

  const openDeductModal = useCallback(() => {
    setDeductReference(`REW-DR-${Date.now()}`);
    setDeductModalOpen(true);
  }, []);

  const openVoidModal = useCallback((entry: PartyRewardEntry) => {
    setSelectedEntryToVoid(entry);
    setVoidReason('');
    setVoidModalOpen(true);
  }, []);

  return {
    organisationName,
    statement,
    loading,
    dateFrom,
    setDateFrom,
    dateTo,
    setDateTo,
    searchQuery,
    setSearchQuery,
    currentPage,
    setCurrentPage,
    pageSize,
    filteredEntries,
    fetchStatement,
    handleExportCSV,
    assignModalOpen,
    setAssignModalOpen,
    assignPoints,
    setAssignPoints,
    assignNarration,
    setAssignNarration,
    assignReference,
    setAssignReference,
    assignSubmitting,
    handleAssignSubmit,
    deductModalOpen,
    setDeductModalOpen,
    deductPoints,
    setDeductPoints,
    deductNarration,
    setDeductNarration,
    deductReference,
    setDeductReference,
    deductSubmitting,
    handleDeductSubmit,
    voidModalOpen,
    setVoidModalOpen,
    selectedEntryToVoid,
    setSelectedEntryToVoid,
    voidReason,
    setVoidReason,
    voidSubmitting,
    handleVoidSubmit,
    openAssignModal,
    openDeductModal,
    openVoidModal,
  };
}

export type UseOrganisationRewardsTabReturn = ReturnType<typeof useOrganisationRewardsTab>;
