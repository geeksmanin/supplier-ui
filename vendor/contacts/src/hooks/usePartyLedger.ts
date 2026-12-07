import { useState, useCallback } from 'react';
import { apiClient, useToast } from '@geeksman/core-ui';
import type {
  PartyBalanceResponse,
  PartyLedgerListFilter,
  PartyLedgerListResult,
  PartyStatementFilter,
  PartyStatementResponse,
  PostOpeningBalanceRequest,
  PostPartyEntryRequest,
  PartyVoucherResponse,
  VoucherReferenceEntriesResponse,
} from '../components/ledger/partyLedger.types';

/**
 * Canonical Domain Management Hook for Company-Wide Party Ledgers (Rule 15).
 * Owns all 8 `/contacts/party-ledgers/*` and `/contacts/organisations/:id/ledger/*` endpoints.
 */
export function usePartyLedger() {
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { showToast } = useToast();

  const listPartyLedgers = useCallback(
    async (filter: PartyLedgerListFilter = {}): Promise<PartyLedgerListResult> => {
      setLoading(true);
      try {
        const params: Record<string, string | number> = {
          page: filter.page || 1,
          limit: filter.limit || 20,
        };
        if (filter.search?.trim()) params.search = filter.search.trim();
        if (filter.organisation_type) params.organisation_type = filter.organisation_type;
        if (filter.organisation_type_id) params.organisation_type_id = filter.organisation_type_id;
        if (filter.balance_type) params.balance_type = filter.balance_type;
        if (filter.branch_code) {
          params.branch_code = filter.branch_code;
          params.branch = filter.branch_code;
        }

        const res = await apiClient.get('/contacts/party-ledgers', { params });
        const items: PartyBalanceResponse[] = Array.isArray(res.data?.data) ? res.data.data : [];
        const pag = res.data?.pagination_data || res.data?.pagination || {};
        const total = Number(
          pag.total_results ??
          pag.totalResults ??
          pag.total ??
          res.data?.total ??
          items.length
        );
        const page = Number(pag.current_page ?? pag.currentPage ?? params.page);
        const limit = Number(pag.per_page ?? pag.perPage ?? params.limit);
        const totalPages = Number(
          pag.total_pages ??
          pag.totalPages ??
          Math.max(1, Math.ceil(total / (limit || 20)))
        );
        return {
          items,
          total,
          page,
          limit,
          totalPages,
        };
      } catch (err: any) {
        showToast(err?.response?.data?.message || 'Failed to load party ledgers', 'error');
        return { items: [], total: 0, page: filter.page || 1, limit: filter.limit || 20, totalPages: 1 };
      } finally {
        setLoading(false);
      }
    },
    [showToast]
  );

  const getPartyBalance = useCallback(
    async (organisationId: string, asOfDate?: string, branchCode?: string): Promise<PartyBalanceResponse | null> => {
      if (!organisationId) return null;
      setLoading(true);
      try {
        const params: Record<string, string> = {};
        if (asOfDate) params.as_of_date = asOfDate;
        if (branchCode) {
          params.branch_code = branchCode;
          params.branch = branchCode;
        }
        const res = await apiClient.get(`/contacts/organisations/${organisationId}/ledger/balance`, { params });
        return res.data?.data || null;
      } catch (err: any) {
        showToast(err?.response?.data?.message || 'Failed to load party balance', 'error');
        return null;
      } finally {
        setLoading(false);
      }
    },
    [showToast]
  );

  const getPartyStatement = useCallback(
    async (organisationId: string, filter: PartyStatementFilter = {}): Promise<PartyStatementResponse | null> => {
      if (!organisationId) return null;
      setLoading(true);
      try {
        const params: Record<string, string | number> = {
          page: filter.page || 1,
          limit: filter.limit || 50,
        };
        if (filter.from_date) params.from_date = filter.from_date;
        if (filter.to_date) params.to_date = filter.to_date;
        if (filter.voucher_type) params.voucher_type = filter.voucher_type;
        if (filter.branch_code) {
          params.branch_code = filter.branch_code;
          params.branch = filter.branch_code;
        }
        const res = await apiClient.get(`/contacts/organisations/${organisationId}/ledger`, { params });
        const data = res.data?.data || null;
        if (data) {
          const pag = res.data?.pagination_data || res.data?.pagination;
          if (pag) {
            data.total = Number(pag.total_results ?? pag.totalResults ?? pag.total ?? data.total ?? data.entries?.length ?? 0);
            data.page = Number(pag.current_page ?? pag.currentPage ?? data.page ?? params.page);
            data.limit = Number(pag.per_page ?? pag.perPage ?? data.limit ?? params.limit);
          }
        }
        return data;
      } catch (err: any) {
        showToast(err?.response?.data?.message || 'Failed to load party ledger statement', 'error');
        return null;
      } finally {
        setLoading(false);
      }
    },
    [showToast]
  );

  const postOpeningBalance = useCallback(
    async (organisationId: string, payload: PostOpeningBalanceRequest): Promise<PartyVoucherResponse | null> => {
      setSubmitting(true);
      try {
        const res = await apiClient.post(
          `/contacts/organisations/${organisationId}/ledger/opening-balance`,
          payload
        );
        showToast('Opening balance posted successfully', 'success');
        return res.data?.data || null;
      } catch (err: any) {
        showToast(err?.response?.data?.message || 'Failed to post opening balance', 'error');
        return null;
      } finally {
        setSubmitting(false);
      }
    },
    [showToast]
  );

  const postVoucherEntry = useCallback(
    async (organisationId: string, payload: PostPartyEntryRequest): Promise<PartyVoucherResponse | null> => {
      setSubmitting(true);
      try {
        const res = await apiClient.post(`/contacts/organisations/${organisationId}/ledger/entries`, payload);
        showToast('Party ledger entry recorded successfully', 'success');
        return res.data?.data || null;
      } catch (err: any) {
        showToast(err?.response?.data?.message || 'Failed to record party ledger entry', 'error');
        return null;
      } finally {
        setSubmitting(false);
      }
    },
    [showToast]
  );

  const getEntriesByVoucherReference = useCallback(
    async (reference: string): Promise<VoucherReferenceEntriesResponse | null> => {
      if (!reference.trim()) return null;
      setLoading(true);
      try {
        const res = await apiClient.get('/contacts/party-ledgers/vouchers/by-reference', {
          params: { reference: reference.trim() },
        });
        return res.data?.data || null;
      } catch (err: any) {
        showToast(err?.response?.data?.message || 'Voucher reference not found', 'error');
        return null;
      } finally {
        setLoading(false);
      }
    },
    [showToast]
  );

  const getEntriesByVoucherID = useCallback(
    async (voucherId: number): Promise<VoucherReferenceEntriesResponse | null> => {
      if (!voucherId) return null;
      setLoading(true);
      try {
        const res = await apiClient.get(`/contacts/party-ledgers/vouchers/${voucherId}/entries`);
        return res.data?.data || null;
      } catch (err: any) {
        showToast(err?.response?.data?.message || 'Failed to load voucher entries', 'error');
        return null;
      } finally {
        setLoading(false);
      }
    },
    [showToast]
  );

  const voidVoucher = useCallback(
    async (voucherId: number, reason: string): Promise<boolean> => {
      setSubmitting(true);
      try {
        await apiClient.post(`/contacts/party-ledgers/vouchers/${voucherId}/void`, { reason });
        showToast('Voucher voided and reversed successfully', 'success');
        return true;
      } catch (err: any) {
        showToast(err?.response?.data?.message || 'Failed to void voucher', 'error');
        return false;
      } finally {
        setSubmitting(false);
      }
    },
    [showToast]
  );

  return {
    loading,
    submitting,
    listPartyLedgers,
    getPartyBalance,
    getPartyStatement,
    postOpeningBalance,
    postVoucherEntry,
    getEntriesByVoucherReference,
    getEntriesByVoucherID,
    voidVoucher,
  };
}
