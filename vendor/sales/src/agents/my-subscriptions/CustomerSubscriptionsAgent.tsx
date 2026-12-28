import React, { useState, useEffect, useMemo } from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { useCustomerOrganisations } from '@geeksman/contacts';
import { useSubscriptionManagement, SubscriptionItem } from '../../hooks/useSubscriptionManagement';
import { useCustomerSubscriptionRenew } from '../../hooks/useCustomerSubscriptionRenew';
import { useCustomerSubscriptionBuy } from '../../hooks/useCustomerSubscriptionBuy';
import {
  CustomerSubscriptionsAgentProps,
  resolveParam,
  getEffectiveSubscriptionStatus,
  usePortalRenewButtonMode,
} from './CustomerSubscriptionsAgent.types';
import { CustomerSubscriptionsAgentDesktop } from './CustomerSubscriptionsAgent.desktop';
import { CustomerSubscriptionsAgentMobile } from './CustomerSubscriptionsAgent.mobile';
import { SubscriptionRenewModal } from '../../components/SubscriptionRenewModal';
import { SubscriptionBuyModal } from './components/SubscriptionBuyModal';

export * from './CustomerSubscriptionsAgent.types';

export const CustomerSubscriptionsAgent: React.FC<CustomerSubscriptionsAgentProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 900px)');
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
  const renewButtonMode = usePortalRenewButtonMode(props.renewButtonMode);

  const customerId = resolveParam('customer_id', props.customerId);
  const fetchSubs = () => fetchCustomerSubscriptions({ customer_id: customerId, limit: 100 });
  useEffect(() => { fetchSubs(); }, [customerId]);

  const counts = useMemo(() => {
    let active = 0, expiring = 0, expired = 0;
    customerSubscriptions.forEach((sub) => {
      const st = getEffectiveSubscriptionStatus(sub);
      if (st === 'ACTIVE') active++;
      else if (st === 'EXPIRING') expiring++;
      else if (st === 'EXPIRED') expired++;
    });
    return { total: customerSubscriptions.length, active, expiring, expired };
  }, [customerSubscriptions]);

  const filteredSubscriptions = useMemo(() => {
    return customerSubscriptions.filter((sub) => {
      if (statusFilter !== 'ALL' && getEffectiveSubscriptionStatus(sub) !== statusFilter) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      const org = organisations?.find((o: any) => o.id === sub.owner_id);
      return sub.subscription_name?.toLowerCase().includes(q) ||
        sub.license_number?.toLowerCase().includes(q) ||
        (org?.trade_name || org?.name || '').toLowerCase().includes(q);
    });
  }, [customerSubscriptions, statusFilter, searchQuery, organisations]);

  useEffect(() => {
    const valid = filteredSubscriptions.some((s) => s.id === selectedSubId);
    setSelectedSubId(valid ? selectedSubId : (filteredSubscriptions[0]?.id || null));
  }, [filteredSubscriptions, selectedSubId]);

  const viewProps = {
    ...props,
    subscriptions: filteredSubscriptions,
    counts,
    loading,
    searchQuery,
    statusFilter,
    selectedSubId,
    organisations: organisations || [],
    renewButtonMode,
    onSelectSub: setSelectedSubId,
    onSearchChange: (e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value),
    onFilterClick: setStatusFilter,
    onRefresh: fetchSubs,
    onRenew: (sub: SubscriptionItem) => { setSelectedSubForRenew(sub); setIsRenewOpen(true); },
    onOpenBuyModal: (orgId?: string) => { setBuyOrgId(orgId); setIsBuyOpen(true); },
  };

  return (
    <>
      {isDesktop ? <CustomerSubscriptionsAgentDesktop {...viewProps} /> : <CustomerSubscriptionsAgentMobile {...viewProps} />}
      <SubscriptionRenewModal isOpen={isRenewOpen} onClose={() => setIsRenewOpen(false)} subscription={selectedSubForRenew} onSuccess={fetchSubs} onRenewSubscription={renewCustomerSubscription} />
      <SubscriptionBuyModal isOpen={isBuyOpen} onClose={() => setIsBuyOpen(false)} organisations={organisations || []} initialOrgId={buyOrgId} onSuccess={fetchSubs} onBuySubscription={buyCustomerSubscription} />
    </>
  );
};
