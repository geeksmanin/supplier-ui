import React, { useState, useEffect } from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { useSubscriptionManagement, SubscriptionItem } from '../../hooks/useSubscriptionManagement';
import { StaffSubscriptionsManagerAgentProps } from './StaffSubscriptionsManagerAgent.types';

export function useStaffSubscriptionsManagerAgent(props: StaffSubscriptionsManagerAgentProps) {
  const isDesktop = useMediaQuery('(min-width: 900px)');
  const {
    subscriptions,
    total,
    loading,
    loadingMore,
    kpis,
    fetchSubscriptions,
    createSubscription,
    cancelSubscription,
    fetchSubscriptionLogs,
  } = useSubscriptionManagement();

  const [mode, setMode] = useState<'directory' | 'detail' | 'create'>('directory');
  const [selectedSubscription, setSelectedSubscription] = useState<SubscriptionItem | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [page, setPage] = useState(1);

  const [isRenewOpen, setIsRenewOpen] = useState(false);
  const [isAssignOpen, setIsAssignOpen] = useState(false);
  const [isLogsOpen, setIsLogsOpen] = useState(false);
  const [targetSub, setTargetSub] = useState<SubscriptionItem | null>(null);

  useEffect(() => {
    setPage(1);
    fetchSubscriptions({
      search: searchQuery || undefined,
      status: statusFilter === 'ALL' ? undefined : statusFilter,
      page: 1,
      limit: 50,
    });
  }, [fetchSubscriptions, searchQuery, statusFilter]);

  const hasMore = total > subscriptions.length;

  const handleLoadMore = () => {
    if (loadingMore || !hasMore) return;
    const nextPage = page + 1;
    setPage(nextPage);
    fetchSubscriptions({
      search: searchQuery || undefined,
      status: statusFilter === 'ALL' ? undefined : statusFilter,
      page: nextPage,
      limit: 50,
      append: true,
    });
  };

  useEffect(() => {
    if (isDesktop && !selectedSubscription && subscriptions.length > 0) {
      setSelectedSubscription(subscriptions[0]);
      if (mode === 'directory') setMode('detail');
    }
  }, [isDesktop, subscriptions, selectedSubscription, mode]);

  const viewProps = {
    ...props,
    subscriptions,
    total,
    loading,
    loadingMore,
    hasMore,
    onLoadMore: handleLoadMore,
    kpis,
    selectedSubscription,
    mode,
    searchQuery,
    statusFilter,
    onSelectSubscription: setSelectedSubscription,
    onSetMode: setMode,
    onSearchChange: (e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value),
    onFilterClick: setStatusFilter,
    onRefresh: () => fetchSubscriptions({ status: statusFilter === 'ALL' ? undefined : statusFilter }),
    createSubscription,
    onSubscriptionCreated: (sub: SubscriptionItem) => {
      setSelectedSubscription(sub);
      setMode('detail');
      fetchSubscriptions();
    },
    onSubscriptionUpdated: (sub: SubscriptionItem) => {
      setSelectedSubscription(sub);
      fetchSubscriptions();
    },
    onOpenRenewModal: (sub: SubscriptionItem) => { setTargetSub(sub); setIsRenewOpen(true); },
    onOpenAssignModal: (sub: SubscriptionItem) => { setTargetSub(sub); setIsAssignOpen(true); },
    onOpenLogsModal: (sub: SubscriptionItem) => { setTargetSub(sub); setIsLogsOpen(true); },
    onCancelSubscription: async (sub: SubscriptionItem) => {
      await cancelSubscription(sub.id, 'Cancelled via Subscriptions Manager');
      fetchSubscriptions();
    },
  };

  return {
    isDesktop,
    viewProps,
    isRenewOpen,
    setIsRenewOpen,
    isAssignOpen,
    setIsAssignOpen,
    isLogsOpen,
    setIsLogsOpen,
    targetSub,
    fetchSubscriptionLogs,
  };
}
