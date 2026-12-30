import { useState, useEffect, useMemo, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useToast, useMediaQuery, useBranch, fetchAllPaginated } from '@geeksman/core-ui';
import { useOrganisations, useContacts } from '@geeksman/contacts';
import {
  fetchSubscriptionsList,
  deleteSubscriptionRecord,
  cancelSubscriptionRecord,
  runSubscriptionExpiryCheck,
  fetchHRTeamsList,
  fetchHRStaffList,
} from './useSubscription';
import { Subscription, SubscriptionAssignmentStatus, SubscriptionsProps } from '../components/Subscriptions';

/** State, URL-synchronized filters, and handlers for Subscription List Desktop and Mobile views. */
export function useSubscriptionsPage() {
  const navigate = useNavigate();
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const { showToast } = useToast();
  const { availableBranches } = useBranch();
  const [searchParams, setSearchParams] = useSearchParams();

  const { organisations } = useOrganisations({ autoFetch: true, limit: 1000 });
  const { fetchContacts } = useContacts();

  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [total, setTotal] = useState(0);
  const [teams, setTeams] = useState<any[]>([]);
  const [staffList, setStaffList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // URL-synchronized state
  const currentPage = Number(searchParams.get('page')) || 1;
  const pageSize = Number(searchParams.get('limit')) || 10;
  const searchQuery = searchParams.get('search') || '';
  const filterStatus = searchParams.get('status') || '';
  const assignmentStatus = searchParams.get('assignment_status') || SubscriptionAssignmentStatus.All;

  const columnFilters = useMemo(() => {
    const filters: Record<string, string> = {};
    for (const [key, value] of searchParams.entries()) {
      if (key.startsWith('col_')) {
        filters[key.substring(4)] = value;
      }
    }
    if (filterStatus && filters.status === undefined) {
      filters.status = filterStatus;
    } else if (filters.status === undefined) {
      // Explicit empty string signals "All Status" without triggering DataTable's undefined default override.
      filters.status = '';
    }
    return filters;
  }, [searchParams, filterStatus]);

  // Debounced filter states
  const [debouncedSearch, setDebouncedSearch] = useState(searchQuery);
  const [debouncedColumnFilters, setDebouncedColumnFilters] = useState<Record<string, string>>(columnFilters);

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedSearch(searchQuery), 300);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedColumnFilters(columnFilters), 300);
    return () => clearTimeout(handler);
  }, [columnFilters]);

  const setCurrentPage = (val: number) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set('page', String(val));
        return next;
      },
      { replace: true }
    );
  };

  const setPageSize = (val: number) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set('limit', String(val));
        next.set('page', '1');
        return next;
      },
      { replace: true }
    );
  };

  const setSearchQuery = (val: string) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (val) next.set('search', val);
        else next.delete('search');
        next.set('page', '1');
        return next;
      },
      { replace: true }
    );
  };

  const setFilterStatus = (val: string) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (val) {
          next.set('status', val);
          next.set('col_status', val);
        } else {
          next.delete('status');
          next.delete('col_status');
        }
        next.set('page', '1');
        return next;
      },
      { replace: true }
    );
  };

  const setAssignmentStatus = (val: SubscriptionAssignmentStatus | string) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (val && val !== 'all') next.set('assignment_status', String(val));
        else next.delete('assignment_status');
        next.set('page', '1');
        return next;
      },
      { replace: true }
    );
  };

  const setColumnFilters = (filters: any) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        for (const key of Array.from(next.keys())) {
          if (key.startsWith('col_')) {
            next.delete(key);
          }
        }
        const resolved = typeof filters === 'function' ? filters(columnFilters) : filters;
        if (!resolved?.status) {
          next.delete('status');
        }
        for (const [key, value] of Object.entries(resolved || {})) {
          if (value) {
            next.set(`col_${key}`, String(value));
            if (key === 'status') {
              next.set('status', String(value));
            }
          }
        }
        next.set('page', '1');
        return next;
      },
      { replace: true }
    );
  };

  const [isImportOpen, setIsImportOpen] = useState(false);
  const [selectedSubForRenew, setSelectedSubForRenew] = useState<Subscription | null>(null);
  const [selectedSubForAssign, setSelectedSubForAssign] = useState<Subscription | null>(null);
  const [selectedViewSub, setSelectedViewSub] = useState<Subscription | null>(null);
  const [subToCancel, setSubToCancel] = useState<Subscription | null>(null);
  const [subToDelete, setSubToDelete] = useState<Subscription | null>(null);

  useEffect(() => {
    const fetchMetadata = async () => {
      try {
        const [teamsList, hrStaff] = await Promise.all([
          fetchHRTeamsList(1000).catch(() => []),
          fetchHRStaffList().catch(() => []),
        ]);
        setTeams(teamsList);
        setStaffList(hrStaff);
      } catch (err) {
        console.error('Failed to load teams/staff metadata for subscription mapping:', err);
      }
    };
    fetchMetadata();
  }, []);

  const buildSubscriptionQueryParams = useCallback((page: number, limit: number): Record<string, any> => {
    const params: Record<string, any> = { page, limit };
    if (debouncedSearch) params.search = debouncedSearch;
    if (assignmentStatus && assignmentStatus !== 'all') {
      params.assignment_status = assignmentStatus;
    }
    const effectiveStatus = debouncedColumnFilters.status || filterStatus;
    if (effectiveStatus) params.status = effectiveStatus;
    if (debouncedColumnFilters.subscription_name) params.subscription_name = debouncedColumnFilters.subscription_name;
    if (debouncedColumnFilters.license_number) params.license_number = debouncedColumnFilters.license_number;
    if (debouncedColumnFilters.customer_id) params.customer_id = debouncedColumnFilters.customer_id;
    if (debouncedColumnFilters.assigned_team_id) params.assigned_team_id = debouncedColumnFilters.assigned_team_id;
    if (debouncedColumnFilters.assigned_staff_id) params.assigned_staff_id = debouncedColumnFilters.assigned_staff_id;
    if (debouncedColumnFilters.sales_person_id) params.sales_person_id = debouncedColumnFilters.sales_person_id;
    if (debouncedColumnFilters.competitor_id) params.competitor_id = debouncedColumnFilters.competitor_id;
    if (debouncedColumnFilters.business_code) params.business_code = debouncedColumnFilters.business_code;
    if (debouncedColumnFilters.start_date) params.start_date = debouncedColumnFilters.start_date;
    if (debouncedColumnFilters.end_date) params.end_date = debouncedColumnFilters.end_date;
    return params;
  }, [debouncedSearch, assignmentStatus, filterStatus, debouncedColumnFilters]);

  const fetchSubscriptions = useCallback(async () => {
    setLoading(true);
    try {
      const params = buildSubscriptionQueryParams(currentPage, pageSize);
      const res = await fetchSubscriptionsList(params);
      const rawData = res?.data || [];
      const listData: Subscription[] = Array.isArray(rawData) ? rawData : rawData ? [rawData] : [];
      const totalCount =
        res?.pagination_data?.total_results ??
        res?.pagination?.total_results ??
        res?.total ??
        listData.length;

      setSubscriptions(listData);
      setTotal(totalCount);
    } catch (err) {
      console.error('Failed to fetch subscriptions:', err);
      showToast('Failed to fetch subscriptions', 'error');
    } finally {
      setLoading(false);
    }
  }, [currentPage, pageSize, buildSubscriptionQueryParams, showToast]);

  const handleExportAllSubscriptions = useCallback(async (): Promise<Subscription[]> => {
    return fetchAllPaginated<Subscription>(async (page, limit) => {
      const params = buildSubscriptionQueryParams(page, limit);
      const res = await fetchSubscriptionsList(params);
      const rawData = res?.data || [];
      const items: Subscription[] = Array.isArray(rawData) ? rawData : rawData ? [rawData] : [];
      const totalCount =
        res?.pagination_data?.total_results ??
        res?.pagination?.total_results ??
        res?.total;
      return { items, total: totalCount };
    });
  }, [buildSubscriptionQueryParams]);

  useEffect(() => {
    fetchSubscriptions();
  }, [fetchSubscriptions]);

  // Deep-link query param support (?subscriptionId=...)
  useEffect(() => {
    const subId = searchParams.get('subscriptionId') || searchParams.get('id');
    if (subId && !searchParams.get('search')) {
      setSearchQuery(subId);
    }
  }, []);

  // Row flash highlight support
  const highlightedId = searchParams.get('highlightedId');
  useEffect(() => {
    if (highlightedId && subscriptions.length > 0) {
      const element = document.getElementById(`row-${highlightedId}`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        element.classList.add('row-flash-highlight');
        const timer = setTimeout(() => {
          element.classList.remove('row-flash-highlight');
          setSearchParams(
            (prev) => {
              const next = new URLSearchParams(prev);
              next.delete('highlightedId');
              return next;
            },
            { replace: true }
          );
        }, 2000);
        return () => clearTimeout(timer);
      }
    }
  }, [highlightedId, subscriptions, setSearchParams]);

  const handleTriggerExpiryCheck = async () => {
    try {
      await runSubscriptionExpiryCheck();
      showToast('Subscription expiry scan triggered successfully', 'success');
      fetchSubscriptions();
    } catch (err) {
      console.error('Failed to run expiry check:', err);
      showToast('Failed to run expiry check', 'error');
    }
  };

  const handleRequestCancel = async (id: string) => {
    const target = subscriptions.find((s) => String(s.id) === String(id));
    if (target) setSubToCancel(target);
  };

  const handleConfirmCancel = async () => {
    if (!subToCancel) return;
    try {
      await cancelSubscriptionRecord(subToCancel.id);
      showToast('Subscription cancelled successfully', 'success');
      setSubToCancel(null);
      fetchSubscriptions();
    } catch (err) {
      console.error('Failed to cancel subscription:', err);
      showToast('Failed to cancel subscription', 'error');
    }
  };

  const handleRequestDelete = async (id: string) => {
    const target = subscriptions.find((s) => String(s.id) === String(id));
    if (target) setSubToDelete(target);
  };

  const handleConfirmDelete = async () => {
    if (!subToDelete) return;
    try {
      await deleteSubscriptionRecord(subToDelete.id);
      showToast('Subscription deleted successfully', 'success');
      setSubToDelete(null);
      fetchSubscriptions();
    } catch (err: any) {
      console.error('Failed to delete subscription:', err);
      showToast(err?.response?.data?.message || 'Failed to delete subscription', 'error');
    }
  };

  const viewProps: SubscriptionsProps = {
    subscriptions,
    total,
    loading,
    filterStatus,
    setFilterStatus,
    assignmentStatus,
    setAssignmentStatus,
    searchQuery,
    setSearchQuery,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    columnFilters,
    setColumnFilters,
    organisations,
    teams,
    staffList,
    availableBranches,
    handleTriggerExpiryCheck,
    setIsImportOpen,
    handleDelete: handleRequestDelete,
    handleCancel: handleRequestCancel,
    handleRenew: (sub: Subscription) => setSelectedSubForRenew(sub),
    handleAssign: (sub: Subscription) => setSelectedSubForAssign(sub),
    handleView: (sub: Subscription) => navigate(`/subscriptions/${sub.id}${window.location.search}`),
    fetchSubscriptions,
    onExportAll: handleExportAllSubscriptions,
    onNavigate: (path: string) => navigate(path),
  };

  return {
    isDesktop,
    viewProps,
    organisations,
    teams,
    staffList,
    isImportOpen,
    setIsImportOpen,
    selectedSubForRenew,
    setSelectedSubForRenew,
    selectedSubForAssign,
    setSelectedSubForAssign,
    selectedViewSub,
    setSelectedViewSub,
    subToCancel,
    setSubToCancel,
    subToDelete,
    setSubToDelete,
    handleConfirmCancel,
    handleConfirmDelete,
    handleRequestCancel,
    fetchSubscriptions,
    navigateTo: (path: string) => navigate(path),
  };
}
