import React from 'react';
import { AgentConfig, AgentContext } from '@geeksman/core-ui';
import { BusinessOverviewData, BusinessProfileApiAdapter } from '../../cards/types';

export interface StaffProfileAgentProps {
  agent?: AgentConfig;
  context?: AgentContext;
  onBack?: () => void;
  onToggleSidebar?: () => void;
  isSidebarCollapsed?: boolean;
  profileApi?: BusinessProfileApiAdapter;
}

export interface StaffProfileAgentViewProps extends StaffProfileAgentProps {
  organisations: BusinessOverviewData[];
  total: number;
  loading: boolean;
  loadingMore?: boolean;
  hasMore: boolean;
  selectedBusiness: BusinessOverviewData | null;
  mode: 'directory' | 'profile' | 'onboard' | 'edit';
  searchQuery: string;
  statusFilter: string;
  activeChip?: string;
  groups?: { id: string; name: string }[];
  profileApi: BusinessProfileApiAdapter;
  onSelectBusiness: (b: BusinessOverviewData) => void;
  onSetMode: (m: 'directory' | 'profile' | 'onboard' | 'edit') => void;
  onSearchChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onFilterClick: (filter: string) => void;
  onChipClick?: (chipKey: string) => void;
  onLoadMore: () => void;
  onBusinessUpdated: (updated?: Partial<BusinessOverviewData> | string) => void;
  onOnboardSuccess: (newOrgId?: string) => void;
}

