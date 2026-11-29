import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { apiClient, useToast, useMediaQuery, ImportWizard, ConfirmModal, useBranch } from '@geeksman/core-ui';
import { SubscriptionsDesktop } from './Subscriptions.desktop';
import { SubscriptionsMobile } from './Subscriptions.mobile';
import { RenewSubscriptionModal } from './RenewSubscriptionModal';
import { AssignSubscriptionModal } from './AssignSubscriptionModal';
import { SubscriptionViewModal } from './SubscriptionViewModal';

export interface Subscription {
  id: string;
  customer_id: string;
  product_id: string;
  product_variant_id: string;
  subscription_name: string;
  license_number: string;
  status: 'ACTIVE' | 'EXPIRING' | 'EXPIRED' | 'CANCELLED';
  start_date: string;
  end_date: string;
  parent_subscription_id?: string;
  quantity?: number;
  owner_id?: string;
  owner_type?: string;
  sales_person_id?: string;
  sales_person_name?: string;
  competitor_id?: string;
  competitor_name?: string;
  assigned_team_id?: string;
  assigned_team_name?: string;
  assigned_staff_id?: string;
  assigned_staff_name?: string;
  organisation_name?: string;
  customer_name?: string;
  business_code?: string;
  remarks?: string;
  resources?: any[];
}

export enum SubscriptionAssignmentStatus {
  All = 'all',
  AssignedToMe = 'assigned_to_me',
  AssignedToMyTeam = 'assigned_to_my_team',
  Unassigned = 'unassigned'
}

export interface SubscriptionsProps {
  subscriptions: Subscription[];
  total: number;
  loading: boolean;
  filterStatus: string;
  setFilterStatus: (status: string) => void;
  assignmentStatus: SubscriptionAssignmentStatus | string;
  setAssignmentStatus: (status: SubscriptionAssignmentStatus | string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  currentPage: number;
  setCurrentPage: (page: number) => void;
  pageSize: number;
  setPageSize: (size: number) => void;
  columnFilters: Record<string, string>;
  setColumnFilters: (filters: Record<string, string>) => void;
  organisations: any[];
  teams: any[];
  staffList: any[];
  availableBranches?: any[];
  handleTriggerExpiryCheck: () => Promise<void>;
  setIsImportOpen: (open: boolean) => void;
  handleDelete: (id: string) => Promise<void>;
  handleCancel: (id: string) => Promise<void>;
  handleRenew?: (sub: Subscription) => void;
  handleAssign?: (sub: Subscription) => void;
  handleView?: (sub: Subscription) => void;
  fetchSubscriptions: () => Promise<void>;
}

export const Subscriptions: React.FC = () => {
  const navigate = useNavigate();
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const { showToast } = useToast();
  const { availableBranches } = useBranch();
  const [searchParams, setSearchParams] = useSearchParams();

  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [total, setTotal] = useState(0);
  const [organisations, setOrganisations] = useState<any[]>([]);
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
    if (filterStatus && !filters.status) {
      filters.status = filterStatus;
    }
    return filters;
  }, [searchParams, filterStatus]);

  // Debounced filter states
  const [debouncedSearch, setDebouncedSearch] = useState(searchQuery);
  const [debouncedColumnFilters, setDebouncedColumnFilters] = useState<Record<string, string>>(columnFilters);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedColumnFilters(columnFilters);
    }, 300);
    return () => clearTimeout(handler);
  }, [columnFilters]);

  // URL state modifiers
  const setCurrentPage = (val: number) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      next.set('page', String(val));
      return next;
    }, { replace: true });
  };

  const setPageSize = (val: number) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      next.set('limit', String(val));
      next.set('page', '1');
      return next;
    }, { replace: true });
  };

  const setSearchQuery = (val: string) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      if (val) next.set('search', val);
      else next.delete('search');
      next.set('page', '1');
      return next;
    }, { replace: true });
  };

  const setFilterStatus = (val: string) => {
    setSearchParams(prev => {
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
    }, { replace: true });
  };

  const setAssignmentStatus = (val: SubscriptionAssignmentStatus | string) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      if (val && val !== 'all') {
        next.set('assignment_status', String(val));
      } else {
        next.delete('assignment_status');
      }
      next.set('page', '1');
      return next;
    }, { replace: true });
  };

  const setColumnFilters = (filters: any) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      for (const key of Array.from(next.keys())) {
        if (key.startsWith('col_')) {
          next.delete(key);
        }
      }
      const resolved = typeof filters === 'function' ? filters(columnFilters) : filters;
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
    }, { replace: true });
  };

  const [isImportOpen, setIsImportOpen] = useState(false);
  const [selectedSubForRenew, setSelectedSubForRenew] = useState<Subscription | null>(null);
  const [selectedSubForAssign, setSelectedSubForAssign] = useState<Subscription | null>(null);
  const [selectedViewSub, setSelectedViewSub] = useState<Subscription | null>(null);

  // Fetch Organisations, Customers, Teams, and Staff metadata
  useEffect(() => {
    const fetchContactsData = async () => {
      try {
        const [orgRes, teamsRes, staffRes, hrStaffRes] = await Promise.allSettled([
          apiClient.get('/contacts/organisations', { params: { limit: 1000 } }),
          apiClient.get('/hr/teams', { params: { limit: 1000 } }),
          apiClient.get('/contacts/contacts', { params: { role: 'EMPLOYEE', limit: 1000 } }),
          apiClient.get('/hr/staff')
        ]);
        const orgsList = orgRes.status === 'fulfilled' ? (orgRes.value.data?.data || []) : [];
        const teamsList = teamsRes.status === 'fulfilled' ? (teamsRes.value.data?.data || teamsRes.value.data || []) : [];
        const contactStaff = staffRes.status === 'fulfilled' ? (staffRes.value.data?.data || staffRes.value.data || []) : [];
        const hrStaff = hrStaffRes.status === 'fulfilled' ? (hrStaffRes.value.data?.data || hrStaffRes.value.data || []) : [];
        
        const map = new Map();
        (Array.isArray(hrStaff) ? hrStaff : []).forEach((s: any) => map.set(String(s.id), s));
        (Array.isArray(contactStaff) ? contactStaff : []).forEach((s: any) => {
          if (!map.has(String(s.id))) map.set(String(s.id), s);
        });

        setOrganisations(Array.isArray(orgsList) ? orgsList : []);
        setTeams(Array.isArray(teamsList) ? teamsList : []);
        setStaffList(Array.from(map.values()));
      } catch (err) {
        console.error('Failed to load contacts/teams for subscription mapping:', err);
      }
    };
    fetchContactsData();
  }, []);

  // Backend-powered Fetch Subscriptions
  const fetchSubscriptions = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, any> = {
        page: currentPage,
        limit: pageSize,
      };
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

      const res = await apiClient.get('/sales/subscriptions', { params });
      const rawData = res.data?.data || [];
      const listData: Subscription[] = Array.isArray(rawData) ? rawData : (rawData ? [rawData] : []);
      const totalCount = res.data?.pagination_data?.total_results ?? res.data?.pagination?.total_results ?? res.data?.total ?? listData.length;

      setSubscriptions(listData);
      setTotal(totalCount);
    } catch (err) {
      console.error('Failed to fetch subscriptions:', err);
      showToast('Failed to fetch subscriptions', 'error');
    } finally {
      setLoading(false);
    }
  }, [currentPage, pageSize, debouncedSearch, assignmentStatus, filterStatus, debouncedColumnFilters, showToast]);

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
          setSearchParams(prev => {
            const next = new URLSearchParams(prev);
            next.delete('highlightedId');
            return next;
          }, { replace: true });
        }, 2000);
        return () => clearTimeout(timer);
      }
    }
  }, [highlightedId, subscriptions, setSearchParams]);

  const handleTriggerExpiryCheck = async () => {
    try {
      await apiClient.post('/sales/subscriptions/run-expiry-check');
      showToast('Subscription expiry scan triggered successfully', 'success');
      fetchSubscriptions();
    } catch (err) {
      console.error('Failed to run expiry check:', err);
      showToast('Failed to run expiry check', 'error');
    }
  };

  const [subToCancel, setSubToCancel] = useState<Subscription | null>(null);
  const [subToDelete, setSubToDelete] = useState<Subscription | null>(null);

  const handleRequestCancel = async (id: string) => {
    const target = subscriptions.find(s => String(s.id) === String(id));
    if (target) {
      setSubToCancel(target);
    }
  };

  const handleConfirmCancel = async () => {
    if (!subToCancel) return;
    try {
      await apiClient.post(`/sales/subscriptions/${subToCancel.id}/cancel`);
      showToast('Subscription cancelled successfully', 'success');
      setSubToCancel(null);
      fetchSubscriptions();
    } catch (err) {
      console.error('Failed to cancel subscription:', err);
      showToast('Failed to cancel subscription', 'error');
    }
  };

  const handleRequestDelete = async (id: string) => {
    const target = subscriptions.find(s => String(s.id) === String(id));
    if (target) {
      setSubToDelete(target);
    }
  };

  const handleConfirmDelete = async () => {
    if (!subToDelete) return;
    try {
      await apiClient.delete(`/sales/subscriptions/${subToDelete.id}`);
      showToast('Subscription deleted successfully', 'success');
      setSubToDelete(null);
      fetchSubscriptions();
    } catch (err: any) {
      console.error('Failed to delete subscription:', err);
      showToast(err?.response?.data?.message || 'Failed to delete subscription', 'error');
    }
  };

  const props: SubscriptionsProps = {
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
  };

  return (
    <>
      {isDesktop ? <SubscriptionsDesktop {...props} /> : <SubscriptionsMobile {...props} />}
      <ConfirmModal
        isOpen={!!subToCancel}
        title="Cancel Subscription License"
        message={`Are you sure you want to cancel subscription "${subToCancel?.subscription_name}" (License: ${subToCancel?.license_number})? All associated add-on sub-licenses will also be cancelled.`}
        confirmText="Confirm Cancel"
        variant="danger"
        onConfirm={handleConfirmCancel}
        onCancel={() => setSubToCancel(null)}
      />
      <ConfirmModal
        isOpen={!!subToDelete}
        title="Delete Subscription"
        message={`Are you sure you want to delete subscription "${subToDelete?.subscription_name}" (License: ${subToDelete?.license_number})? This action will soft-delete the subscription and remove it from all searches and listings.`}
        confirmText="Confirm Delete"
        variant="danger"
        onConfirm={handleConfirmDelete}
        onCancel={() => setSubToDelete(null)}
      />
      {selectedSubForRenew && (
        <RenewSubscriptionModal
          isOpen={!!selectedSubForRenew}
          onClose={() => setSelectedSubForRenew(null)}
          subscription={selectedSubForRenew}
          onSuccess={fetchSubscriptions}
        />
      )}
      {selectedSubForAssign && (
        <AssignSubscriptionModal
          isOpen={!!selectedSubForAssign}
          onClose={() => setSelectedSubForAssign(null)}
          subscription={selectedSubForAssign}
          teams={teams}
          staffList={staffList}
          onSuccess={fetchSubscriptions}
        />
      )}
      <ImportWizard
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        entityType="subscriptions"
        onImportComplete={fetchSubscriptions}
      />
      <SubscriptionViewModal
        isOpen={!!selectedViewSub}
        onClose={() => setSelectedViewSub(null)}
        subscription={selectedViewSub}
        organisations={organisations}
        teams={teams}
        staffList={staffList}
        onEdit={(sub) => {
          setSelectedViewSub(null);
          navigate(`/subscriptions/${sub.id}/edit${window.location.search}`);
        }}
        onRenew={(sub) => {
          setSelectedViewSub(null);
          setSelectedSubForRenew(sub);
        }}
        onAssign={(sub) => {
          setSelectedViewSub(null);
          setSelectedSubForAssign(sub);
        }}
        onCancel={(sub) => {
          setSelectedViewSub(null);
          handleRequestCancel(sub.id);
        }}
      />
    </>
  );
};
