import { useState, useEffect, useMemo } from 'react';
import { useCustomerContacts } from './useCustomerContacts';

export type ServiceBranchSource = 'organisation' | 'portal_default' | null;

export interface ServiceBranchInput {
  organisationBranchCode?: string | null;
  portalDefaultBranchCode?: string | null;
  loading?: boolean;
}

export interface ServiceBranchResult {
  serviceBranch: string | null;
  source: ServiceBranchSource;
  loading: boolean;
}

/**
 * Resolves the authoritative service branch for the Customer Portal:
 * 1. Paying Organisation's assigned service branch (when present)
 * 2. Tenant's configurable Customer Portal default service branch (Head Office by default)
 */
export function resolvePortalServiceBranch(
  organisationBranchCode?: string | null,
  portalDefaultBranchCode?: string | null,
): { serviceBranch: string | null; source: ServiceBranchSource } {
  const orgBranch = organisationBranchCode?.trim();
  if (orgBranch) {
    return { serviceBranch: orgBranch, source: 'organisation' };
  }

  const portalBranch = portalDefaultBranchCode?.trim();
  if (portalBranch) {
    return { serviceBranch: portalBranch, source: 'portal_default' };
  }

  return { serviceBranch: null, source: null };
}

export function useServiceBranch({
  organisationBranchCode,
  portalDefaultBranchCode,
  loading: externalLoading = false,
}: ServiceBranchInput = {}): ServiceBranchResult {
  const { fetchOrganisationProfile } = useCustomerContacts();
  const [fetchedOrgBranch, setFetchedOrgBranch] = useState<string | null>(null);
  const [fetchingOrg, setFetchingOrg] = useState<boolean>(false);

  useEffect(() => {
    if (organisationBranchCode !== undefined) {
      return;
    }
    const custId = localStorage.getItem('active_customer_id');
    if (!custId) {
      setFetchedOrgBranch(null);
      return;
    }

    let cancelled = false;
    setFetchingOrg(true);
    fetchOrganisationProfile(custId)
      .then((data: { branch_code?: string | null } | null) => {
        if (!cancelled) {
          setFetchedOrgBranch(data?.branch_code?.trim() || null);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setFetchedOrgBranch(null);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setFetchingOrg(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [organisationBranchCode, fetchOrganisationProfile]);

  return useMemo(() => {
    const effectiveOrgBranch =
      organisationBranchCode !== undefined ? organisationBranchCode : fetchedOrgBranch;
    const resolved = resolvePortalServiceBranch(
      effectiveOrgBranch,
      portalDefaultBranchCode,
    );
    return {
      ...resolved,
      loading: externalLoading || fetchingOrg,
    };
  }, [organisationBranchCode, fetchedOrgBranch, portalDefaultBranchCode, externalLoading, fetchingOrg]);
}
