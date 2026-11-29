import { useState, useEffect, useCallback, useMemo } from 'react';
import { useToast } from '@geeksman/core-ui';
import { organisationService } from '../components/organisations/services/organisationService';
import type { BankAccountItem } from '../components/common/BankAccount.types';

export interface OrganisationBankAccount extends BankAccountItem {
  id: string;
  organisation_id?: string;
}

export interface UseOrganisationBankAccountsReturn {
  bankAccounts: OrganisationBankAccount[];
  primaryBankAccount: OrganisationBankAccount | null;
  loading: boolean;
  saving: boolean;
  error: string | null;
  refetch: () => Promise<OrganisationBankAccount[]>;
  createBankAccount: (payload: Partial<BankAccountItem>) => Promise<OrganisationBankAccount | null>;
}

function normalizeBankAccount(raw: any): OrganisationBankAccount {
  return {
    ...raw,
    id: String(raw?.id || raw?.account_number || ''),
    bank_name: String(raw?.bank_name || ''),
    account_holder_name: raw?.account_holder_name || raw?.account_holder || '',
    account_holder: raw?.account_holder || raw?.account_holder_name || '',
    account_number: String(raw?.account_number || ''),
    ifsc_code: raw?.ifsc_code || raw?.ifsc || '',
    ifsc: raw?.ifsc || raw?.ifsc_code || '',
    branch_name: raw?.branch_name || '',
    account_type: raw?.account_type || 'Current',
    upi_id: raw?.upi_id || '',
    is_primary: Boolean(raw?.is_primary),
    is_active: raw?.is_active !== false,
  };
}

/**
 * Centralized hook for reading and quick-creating an Organisation's bank accounts.
 * Shared across Branch banks (my organisation) and Customer/Supplier party banks (Rule 15 single ownership).
 */
export function useOrganisationBankAccounts(organisationId?: string | null): UseOrganisationBankAccountsReturn {
  const [bankAccounts, setBankAccounts] = useState<OrganisationBankAccount[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { showToast } = useToast();

  const cleanOrgId = typeof organisationId === 'string' ? organisationId.trim() : '';

  const refetch = useCallback(async (): Promise<OrganisationBankAccount[]> => {
    if (!cleanOrgId) {
      setBankAccounts([]);
      setError(null);
      return [];
    }
    setLoading(true);
    setError(null);
    try {
      const rawList = await organisationService.getOrganisationBankAccounts(cleanOrgId);
      const normalized = (Array.isArray(rawList) ? rawList : [])
        .map(normalizeBankAccount)
        .filter((acc) => acc.is_active !== false && (acc.id !== '' || acc.account_number !== ''))
        .sort((a, b) => {
          if (a.is_primary !== b.is_primary) return a.is_primary ? -1 : 1;
          return a.bank_name.localeCompare(b.bank_name);
        });
      setBankAccounts(normalized);
      return normalized;
    } catch (err: any) {
      const msg = err?.response?.data?.error?.message || err?.message || 'Failed to load bank accounts';
      setError(msg);
      setBankAccounts([]);
      return [];
    } finally {
      setLoading(false);
    }
  }, [cleanOrgId]);

  useEffect(() => {
    let active = true;
    if (!cleanOrgId) {
      setBankAccounts([]);
      setError(null);
      return () => {
        active = false;
      };
    }
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const rawList = await organisationService.getOrganisationBankAccounts(cleanOrgId);
        if (!active) return;
        const normalized = (Array.isArray(rawList) ? rawList : [])
          .map(normalizeBankAccount)
          .filter((acc) => acc.is_active !== false && (acc.id !== '' || acc.account_number !== ''))
          .sort((a, b) => {
            if (a.is_primary !== b.is_primary) return a.is_primary ? -1 : 1;
            return a.bank_name.localeCompare(b.bank_name);
          });
        setBankAccounts(normalized);
      } catch (err: any) {
        if (!active) return;
        const msg = err?.response?.data?.error?.message || err?.message || 'Failed to load bank accounts';
        setError(msg);
        setBankAccounts([]);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [cleanOrgId]);

  const createBankAccount = useCallback(
    async (payload: Partial<BankAccountItem>): Promise<OrganisationBankAccount | null> => {
      if (!cleanOrgId) {
        showToast('Organisation is required to save bank account', 'error');
        return null;
      }
      setSaving(true);
      try {
        const created = await organisationService.saveOrganisationBankAccount(cleanOrgId, {
          ...payload,
          ifsc: payload.ifsc || payload.ifsc_code,
          ifsc_code: payload.ifsc_code || payload.ifsc,
          account_holder: payload.account_holder || payload.account_holder_name,
          account_holder_name: payload.account_holder_name || payload.account_holder,
        });
        await refetch();
        showToast('Bank account saved', 'success');
        return created ? normalizeBankAccount(created) : null;
      } catch (err: any) {
        const msg = err?.response?.data?.error?.message || err?.message || 'Failed to save bank account';
        showToast(msg, 'error');
        return null;
      } finally {
        setSaving(false);
      }
    },
    [cleanOrgId, refetch, showToast]
  );

  const primaryBankAccount = useMemo(
    () => bankAccounts.find((b) => b.is_primary) || bankAccounts[0] || null,
    [bankAccounts]
  );

  return {
    bankAccounts,
    primaryBankAccount,
    loading,
    saving,
    error,
    refetch,
    createBankAccount,
  };
}
