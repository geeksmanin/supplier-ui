import { useState, useMemo, useEffect, useCallback } from 'react';
import { getCurrentUser } from '@geeksman/core-ui';
import { BusinessProfileApiAdapter } from '../cards/types';
import { useCustomerBusinessProfileAdapter } from '../hooks/useBusinessProfileAdapters';
import { useCustomerOrganisations } from '../../../hooks/useCustomerOrganisations';
import { WorkspaceViewMode } from './workspace.types';

export function useBusinessWorkspace(
  initialMode: WorkspaceViewMode,
  overrideProfileApi?: BusinessProfileApiAdapter
) {
  const { organisations, activeOrgId, loading, refresh, selectActiveOrganisation } =
    useCustomerOrganisations();
  const defaultCustomerApi = useCustomerBusinessProfileAdapter();
  const profileApi = overrideProfileApi || defaultCustomerApi;

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<WorkspaceViewMode>(initialMode);

  useEffect(() => {
    if (organisations.length > 0) {
      if (!selectedId || !organisations.some((o) => o.id === selectedId)) {
        const foundActive = activeOrgId && organisations.find((o) => o.id === activeOrgId);
        const target = foundActive || organisations.find((o) => o.is_primary) || organisations[0];
        setSelectedId(target.id);
      }
    } else {
      setSelectedId(null);
    }
  }, [organisations, selectedId, activeOrgId]);

  const filteredOrganisations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return organisations;
    return organisations.filter(
      (org) =>
        org.name?.toLowerCase().includes(q) ||
        org.trade_name?.toLowerCase().includes(q) ||
        org.gstin?.toLowerCase().includes(q) ||
        org.code?.toLowerCase().includes(q)
    );
  }, [organisations, searchQuery]);

  const activeBusiness = useMemo(
    () => organisations.find((o) => o.id === selectedId) || organisations[0] || null,
    [organisations, selectedId]
  );

  const handleSelectOrg = useCallback(
    (orgId: string, openView = false) => {
      setSelectedId(orgId);
      selectActiveOrganisation(orgId);
      if (openView || viewMode === 'create' || viewMode === 'update') {
        setViewMode('view');
      }
    },
    [selectActiveOrganisation, viewMode]
  );

  const handleFormSuccess = useCallback(
    (orgId?: string) => {
      void (async () => {
        await refresh();
        if (orgId) {
          setSelectedId(orgId);
          selectActiveOrganisation(orgId);
        }
        setViewMode('view');
      })();
    },
    [refresh, selectActiveOrganisation]
  );

  const handleRefresh = useCallback(() => {
    void refresh();
  }, [refresh]);

  const handleSetPrimary = useCallback(() => {
    if (!activeBusiness?.id) return;
    void (async () => {
      await selectActiveOrganisation(activeBusiness.id);
      await refresh();
    })();
  }, [activeBusiness?.id, selectActiveOrganisation, refresh]);

  const canManageActiveBusiness = useMemo(() => {
    if (!activeBusiness) return false;
    if (profileApi?.scope === 'staff') return true;
    const currentUser = getCurrentUser() as { userId?: string; id?: string } | null;
    const currentUserId = currentUser?.userId || currentUser?.id || '';
    const primaryFromList = activeBusiness.contacts?.find((c) => c.is_primary)?.id || '';
    const effectivePrimaryId = activeBusiness.primary_contact_id || primaryFromList;
    if (!effectivePrimaryId || !currentUserId) return false;
    return effectivePrimaryId === currentUserId;
  }, [activeBusiness, profileApi?.scope]);

  return {
    organisations,
    filteredOrganisations,
    activeBusiness,
    selectedId,
    loading,
    searchQuery,
    setSearchQuery,
    viewMode,
    setViewMode,
    profileApi,
    canManageActiveBusiness,
    handleSelectOrg,
    handleFormSuccess,
    handleRefresh,
    handleSetPrimary,
  };
}

export type BusinessWorkspaceViewProps = ReturnType<typeof useBusinessWorkspace>;
