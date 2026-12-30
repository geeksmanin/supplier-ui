import React, { useState, useEffect, useCallback } from 'react';
import { useStaffOrganisations } from '../../../../hooks/useStaffOrganisations';
import { useStaffBusinessProfileAdapter } from '../../hooks/useBusinessProfileAdapters';
import { usePicklistMaster } from '../../../../hooks/usePicklistMaster';
import { BusinessOverviewData } from '../../cards/types';
import { StaffProfileAgentProps, StaffProfileAgentViewProps } from './StaffProfileAgent.types';

export const useStaffProfileAgent = (
  props: StaffProfileAgentProps,
  isDesktop: boolean
): StaffProfileAgentViewProps => {
  const defaultStaffApi = useStaffBusinessProfileAdapter();
  const profileApi = props.profileApi || defaultStaffApi;
  const {
    organisations,
    total,
    loading,
    loadingMore,
    hasMore,
    fetchDirectory,
    loadMore,
    searchDebounced,
    refresh,
  } = useStaffOrganisations();

  const { fetchPicklist } = usePicklistMaster();

  const [mode, setMode] = useState<'directory' | 'profile' | 'onboard' | 'edit'>('directory');
  const [selectedBusiness, setSelectedBusiness] = useState<BusinessOverviewData | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [activeChip, setActiveChip] = useState<string>('ALL');
  const [groups, setGroups] = useState<{ id: string; name: string }[]>([]);

  // Load Organisation Groups for WhatsApp filter chips
  useEffect(() => {
    let mounted = true;
    fetchPicklist('organisation-groups', { limit: 100 })
      .then((res: any) => {
        if (!mounted) return;
        const list = Array.isArray(res) ? res : res?.data || [];
        if (Array.isArray(list)) {
          setGroups(
            list.map((g: any) => ({
              id: g.id || g.value,
              name: g.name || g.label || g.title,
            }))
          );
        }
      })
      .catch(() => { });
    return () => {
      mounted = false;
    };
  }, [fetchPicklist]);

  const resolveFilterParams = useCallback(
    (chip: string, searchVal: string) => {
      const filter: any = { search: searchVal.trim() || undefined };
      if (chip === 'CUSTOMERS') {
        filter.type = 'CUSTOMER';
      } else if (chip === 'SUPPLIERS') {
        filter.type = 'SUPPLIER';
      } else if (chip === 'ACTIVE') {
        filter.status = 'ACTIVE';
      } else if (chip === 'INACTIVE') {
        filter.status = 'INACTIVE';
      } else if (chip.startsWith('group-')) {
        filter.groupId = chip.replace('group-', '');
      }
      return filter;
    },
    []
  );

  useEffect(() => {
    fetchDirectory(resolveFilterParams(activeChip, searchQuery));
  }, [fetchDirectory, activeChip]);

  useEffect(() => {
    if (isDesktop && !selectedBusiness && organisations.length > 0) {
      setSelectedBusiness(organisations[0]);
    }
  }, [isDesktop, organisations, selectedBusiness]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchQuery(val);
    searchDebounced(val, resolveFilterParams(activeChip, val));
  };

  const handleChipClick = (chipKey: string) => {
    setActiveChip(chipKey);
    setStatusFilter(chipKey);
  };

  const handleFilterClick = (filter: string) => {
    handleChipClick(filter);
  };

  return {
    ...props,
    organisations,
    total,
    loading,
    loadingMore,
    hasMore,
    selectedBusiness,
    mode,
    searchQuery,
    statusFilter,
    activeChip,
    groups,
    profileApi,
    onSelectBusiness: (b: BusinessOverviewData) => setSelectedBusiness(b),
    onSetMode: (m: 'directory' | 'profile' | 'onboard' | 'edit') => setMode(m),
    onSearchChange: handleSearchChange,
    onFilterClick: handleFilterClick,
    onChipClick: handleChipClick,
    onLoadMore: () => loadMore(resolveFilterParams(activeChip, searchQuery)),
    onBusinessUpdated: async (updated?: Partial<BusinessOverviewData> | string) => {
      const targetId = typeof updated === 'string' ? updated : updated?.id || selectedBusiness?.id;
      if (updated && typeof updated !== 'string') {
        setSelectedBusiness((prev) => (prev ? { ...prev, ...updated } : null));
      }
      const freshList = await refresh(resolveFilterParams(activeChip, searchQuery));
      if (targetId && Array.isArray(freshList)) {
        const found = freshList.find((o) => o.id === targetId);
        if (found) {
          setSelectedBusiness(found);
        }
      }
    },
    onOnboardSuccess: (newOrgId?: string) => {
      void (async () => {
        const freshList = await refresh(resolveFilterParams(activeChip, searchQuery));
        if (newOrgId && Array.isArray(freshList)) {
          const found = freshList.find((o) => o.id === newOrgId);
          if (found) {
            setSelectedBusiness(found);
          }
        }
        setMode(isDesktop ? 'profile' : 'directory');
      })();
    },
  };
};

