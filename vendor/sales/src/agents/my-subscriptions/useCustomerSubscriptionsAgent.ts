import React, { useState, useEffect, useMemo } from 'react';
import { useCustomerOrganisations } from '@geeksman/contacts';
import { useSubscriptionManagement, SubscriptionItem } from '../../hooks/useSubscriptionManagement';
import { useCustomerSubscriptionRenew } from '../../hooks/useCustomerSubscriptionRenew';
import { useCustomerSubscriptionBuy } from '../../hooks/useCustomerSubscriptionBuy';
import {
  CustomerSubscriptionsAgentProps,
  CustomerSubscriptionsAgentViewProps,
  resolveParam,
  getEffectiveSubscriptionStatus,
  resolveSubscriptionOrg,
  sortOrganisations,
  sortSubscriptions,
} from './CustomerSubscriptionsAgent.types';

export function useCustomerSubscriptionsAgent(props: CustomerSubscriptionsAgentProps) {
  const { customerSubscriptions, loading, fetchCustomerSubscriptions } = useSubscriptionManagement();
  const { renewCustomerSubscription } = useCustomerSubscriptionRenew();
  const { buyCustomerSubscription } = useCustomerSubscriptionBuy();
  const { organisations } = useCustomerOrganisations();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedSubId, setSelectedSubId] = useState<string | null>(null);
  const [isRenewOpen, setIsRenewOpen] = useState(false);
  const [isBuyOpen, setIsBuyOpen] = useState(false);
  const [selectedSubForRenew, setSelectedSubForRenew] = useState<SubscriptionItem | null>(null);
  const [buyOrgId, setBuyOrgId] = useState<string | undefined>();

  const sortedOrganisations = useMemo(
    () => sortOrganisations(organisations || []),
    [organisations]
  );

  const customerId = resolveParam('customer_id', props.customerId);
  const fetchSubs = () =>
    fetchCustomerSubscriptions({
      ...(customerId ? { customer_id: customerId } : {}),
      limit: 100,
    });
  useEffect(() => {
    fetchSubs();
  }, [customerId]);

  const counts = useMemo(() => {
    let active = 0;
    let expiring = 0;
    let expired = 0;
    customerSubscriptions.forEach((sub) => {
      const st = getEffectiveSubscriptionStatus(sub);
      if (st === 'ACTIVE') active++;
      else if (st === 'EXPIRING') expiring++;
      else if (st === 'EXPIRED') expired++;
    });
    return { total: customerSubscriptions.length, active, expiring, expired };
  }, [customerSubscriptions]);

  const filteredSubscriptions = useMemo(() => {
    const filtered = customerSubscriptions.filter((sub) => {
      if (statusFilter !== 'ALL' && getEffectiveSubscriptionStatus(sub) !== statusFilter) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      const org = resolveSubscriptionOrg(sub, sortedOrganisations);
      return (
        sub.subscription_name?.toLowerCase().includes(q) ||
        sub.license_number?.toLowerCase().includes(q) ||
        (org?.trade_name || org?.name || '').toLowerCase().includes(q)
      );
    });
    return sortSubscriptions(filtered);
  }, [customerSubscriptions, statusFilter, searchQuery, sortedOrganisations]);

  useEffect(() => {
    const valid = filteredSubscriptions.some((s) => s.id === selectedSubId);
    setSelectedSubId(valid ? selectedSubId : filteredSubscriptions[0]?.id || null);
  }, [filteredSubscriptions, selectedSubId]);

  const viewProps: CustomerSubscriptionsAgentViewProps = {
    ...props,
    subscriptions: filteredSubscriptions,
    counts,
    loading,
    searchQuery,
    statusFilter,
    selectedSubId,
    organisations: sortedOrganisations,
    onSelectSub: setSelectedSubId,
    onSearchChange: (e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value),
    onFilterClick: setStatusFilter,
    onRefresh: fetchSubs,
    onRenew: (sub: SubscriptionItem) => {
      setSelectedSubForRenew(sub);
      setIsRenewOpen(true);
    },
    onOpenBuyModal: (orgId?: string) => {
      setBuyOrgId(orgId);
      setIsBuyOpen(true);
    },
  };

  return {
    viewProps,
    sortedOrganisations,
    isRenewOpen,
    setIsRenewOpen,
    selectedSubForRenew,
    isBuyOpen,
    setIsBuyOpen,
    buyOrgId,
    fetchSubs,
    renewCustomerSubscription,
    buyCustomerSubscription,
  };
}
