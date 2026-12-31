import { useEffect, useRef, useState } from 'react';
import { fetchSalesOrdersList, fetchSubscriptionsList as fetchSalesSubscriptionsList } from '@geeksman/sales';
import { organisationService } from '@geeksman/contacts';

interface UseTicketFormOmniSearchParams {
  handleOrganisationChange: (orgId: string) => void;
  setReferenceType: (val: string) => void;
  setReferenceId: (val: string) => void;
  setSubscriptionId: (val: string) => void;
  setSubscriptionName: (val: string) => void;
  setSelectedBrandIds: (ids: string[]) => void;
  showToast: (msg: string, type: 'success' | 'error' | 'warning' | 'info') => void;
}

export interface OmniSearchResults {
  subscriptions: Array<{
    id: string;
    license_number: string;
    subscription_name?: string;
    customer_id?: string;
    customer_name?: string;
    brand_id?: string;
  }>;
  orders: Array<{
    id: string;
    order_number?: string;
    code?: string;
    customer_id?: string;
    customer_name?: string;
  }>;
  organisations: Array<{
    id: string;
    name: string;
    phone?: string;
    email?: string;
    code?: string;
  }>;
}

export function useTicketFormOmniSearch({
  handleOrganisationChange,
  setReferenceType,
  setReferenceId,
  setSubscriptionId,
  setSubscriptionName,
  setSelectedBrandIds,
  showToast,
}: UseTicketFormOmniSearchParams) {
  const [omniSearchQuery, setOmniSearchQuery] = useState('');
  const [omniLoading, setOmniLoading] = useState(false);
  const [showOmniDropdown, setShowOmniDropdown] = useState(false);
  const [omniResults, setOmniResults] = useState<OmniSearchResults>({
    subscriptions: [],
    orders: [],
    organisations: [],
  });
  const omniRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!omniSearchQuery || omniSearchQuery.trim().length < 2) {
      setOmniResults({ subscriptions: [], orders: [], organisations: [] });
      setOmniLoading(false);
      return;
    }

    const timer = setTimeout(async () => {
      setOmniLoading(true);
      try {
        const query = omniSearchQuery.trim();
        const [subsRes, ordsRes, orgsList] = await Promise.all([
          fetchSalesSubscriptionsList({ search: query, limit: 5 }).catch(() => ({ data: [] })),
          fetchSalesOrdersList({ search: query, limit: 5 }).catch(() => ({ data: [] })),
          organisationService.fetchOrganisations({ search: query, limit: 5 }).catch(() => []),
        ]);
        setOmniResults({
          subscriptions: subsRes?.data || [],
          orders: ordsRes?.data || [],
          organisations: Array.isArray(orgsList) ? orgsList : [],
        });
      } catch (err) {
        console.error('Omni-search error', err);
      } finally {
        setOmniLoading(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [omniSearchQuery]);

  const handleSelectOmniSubscription = (sub: any) => {
    if (sub.customer_id) handleOrganisationChange(sub.customer_id);
    setReferenceType('subscription');
    setReferenceId(sub.id);
    setSubscriptionId(sub.id);
    setSubscriptionName(sub.subscription_name || sub.license_number || '');
    if (sub.brand_id) setSelectedBrandIds([sub.brand_id]);
    setShowOmniDropdown(false);
    showToast(`Pre-filled from License #${sub.license_number}`, 'success');
  };

  const handleSelectOmniOrder = (ord: any) => {
    if (ord.customer_id) handleOrganisationChange(ord.customer_id);
    setReferenceType('sales_order');
    setReferenceId(ord.id);
    setShowOmniDropdown(false);
    showToast(`Pre-filled from Order #${ord.order_number || ord.code}`, 'success');
  };

  const handleSelectOmniOrganisation = (org: any) => {
    handleOrganisationChange(org.id);
    setShowOmniDropdown(false);
    showToast(`Selected Customer: ${org.name}`, 'success');
  };

  return {
    omniSearchQuery,
    setOmniSearchQuery,
    omniLoading,
    showOmniDropdown,
    setShowOmniDropdown,
    omniResults,
    omniRef,
    handleSelectOmniSubscription,
    handleSelectOmniOrder,
    handleSelectOmniOrganisation,
  };
}
