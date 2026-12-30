import React, { useState, useEffect, useMemo } from 'react';
import { useCustomerOrganisations } from '@geeksman/contacts';
import { useCatalogue } from '@geeksman/catalogue';
import { useSubscriptionManagement, SubscriptionItem } from '../../hooks/useSubscriptionManagement';
import { useCustomerSubscriptionRenew } from '../../hooks/useCustomerSubscriptionRenew';
import { useCustomerSubscriptionBuy } from '../../hooks/useCustomerSubscriptionBuy';
import {
  readMySubscriptionsPolicy,
  MySubscriptionsPortalPolicy,
} from '../../utils/subscriptionPortalPolicy';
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
  const { fetchCustomerProducts } = useCatalogue();
  const [catalogProducts, setCatalogProducts] = useState<any[]>([]);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedSubId, setSelectedSubId] = useState<string | null>(null);
  const [isRenewOpen, setIsRenewOpen] = useState(false);
  const [isBuyOpen, setIsBuyOpen] = useState(false);
  const [selectedSubForRenew, setSelectedSubForRenew] = useState<SubscriptionItem | null>(null);
  const [buyOrgId, setBuyOrgId] = useState<string | undefined>();
  const [subscriptionPolicy, setSubscriptionPolicy] = useState<MySubscriptionsPortalPolicy>(() =>
    readMySubscriptionsPolicy()
  );

  useEffect(() => {
    const syncPolicy = () => setSubscriptionPolicy(readMySubscriptionsPolicy());
    syncPolicy();
    window.addEventListener('tenant_portal_config_updated', syncPolicy);
    window.addEventListener('app_login_event', syncPolicy);
    window.addEventListener('storage', syncPolicy);
    return () => {
      window.removeEventListener('tenant_portal_config_updated', syncPolicy);
      window.removeEventListener('app_login_event', syncPolicy);
      window.removeEventListener('storage', syncPolicy);
    };
  }, []);

  useEffect(() => {
    if (!subscriptionPolicy.show_buy_license) {
      setIsBuyOpen(false);
    }
    if (!subscriptionPolicy.show_renew_plan) {
      setIsRenewOpen(false);
    }
  }, [subscriptionPolicy.show_buy_license, subscriptionPolicy.show_renew_plan]);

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

  useEffect(() => {
    if (customerSubscriptions.length === 0 || catalogProducts.length > 0) return;
    let mounted = true;
    fetchCustomerProducts({ limit: 200 })
      .then((prods) => {
        if (mounted && Array.isArray(prods)) {
          setCatalogProducts(prods);
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, [customerSubscriptions.length, catalogProducts.length, fetchCustomerProducts]);

  const productImageMap = useMemo(() => {
    const byVariant = new Map<string, string>();
    const byProduct = new Map<string, string>();
    for (const prod of catalogProducts) {
      const pAny = prod as any;
      const pImg =
        pAny?.image_url ||
        (Array.isArray(pAny?.image_paths) && pAny.image_paths[0]) ||
        (Array.isArray(pAny?.media_paths) && pAny.media_paths[0]) ||
        '';
      if (pAny?.id && pImg) {
        byProduct.set(String(pAny.id), String(pImg));
      }
      if (Array.isArray(pAny?.variants)) {
        for (const v of pAny.variants) {
          const vImg =
            v?.image_url ||
            (Array.isArray(v?.image_paths) && v.image_paths[0]) ||
            (Array.isArray(v?.media_paths) && v.media_paths[0]) ||
            pImg;
          if (v?.id && vImg) {
            byVariant.set(String(v.id), String(vImg));
          }
        }
      }
    }
    return { byVariant, byProduct };
  }, [catalogProducts]);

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
    const enriched = customerSubscriptions.map((sub) => {
      const existingImg = (sub as { product_image_url?: string }).product_image_url;
      const img =
        existingImg ||
        (sub.product_variant_id ? productImageMap.byVariant.get(String(sub.product_variant_id)) : undefined) ||
        (sub.product_id ? productImageMap.byProduct.get(String(sub.product_id)) : undefined);
      return img ? { ...sub, product_image_url: img } : sub;
    });
    const filtered = enriched.filter((sub) => {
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
  }, [customerSubscriptions, productImageMap, statusFilter, searchQuery, sortedOrganisations]);

  useEffect(() => {
    const valid = filteredSubscriptions.some((s) => s.id === selectedSubId);
    setSelectedSubId(valid ? selectedSubId : filteredSubscriptions[0]?.id || null);
  }, [filteredSubscriptions, selectedSubId]);

  const {
    show_buy_license: showBuyLicense,
    show_renew_plan: showRenewPlan,
    renew_button_mode: renewButtonMode,
  } = subscriptionPolicy;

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
    showBuyLicense,
    showRenewPlan,
    renewButtonMode,
    onRenew: showRenewPlan
      ? (sub: SubscriptionItem) => {
          setSelectedSubForRenew(sub);
          setIsRenewOpen(true);
        }
      : undefined,
    onOpenBuyModal: showBuyLicense
      ? (orgId?: string) => {
          setBuyOrgId(orgId);
          setIsBuyOpen(true);
        }
      : undefined,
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
