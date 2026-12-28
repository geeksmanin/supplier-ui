import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCustomer360 } from '../../hooks/useCustomer360';
import {
  buildPortalPersonTarget,
  PortalLoginTarget,
  resolveContactLoginIdentifiers,
} from '../../utils/portalCredentials';

export interface CustomerProfileData {
  profile: {
    id: string;
    code: string;
    display_name: string;
    legal_name: string | null;
    email: string | null;
    phone: string | null;
    mobile: string | null;
    website: string | null;
    notes: string | null;
    status: string;
    is_active: boolean;
    customer_type: string | null;
    photo: string | null;
    customer_profile?: {
      credit_limit: number;
      payment_terms: string;
      tax_exempt: boolean;
      customer_since: string | null;
    } | null;
    documents?: any[];
    document_attachments?: any[];
    linked_organisations?: any[];
    organisations?: any[];
    organisation?: {
      id: string;
      name: string;
      code: string;
    } | null;
  };
  contact_persons: any[];
  addresses: Array<{
    id: string;
    type: string;
    label: string | null;
    attention: string | null;
    address_line1: string | null;
    address_line2: string | null;
    city: string | null;
    state: string | null;
    postal_code: string | null;
    country: string | null;
    is_default: boolean;
  }>;
  linked_organisations: any[];
}

export type Customer360TabId =
  | 'summary'
  | 'addresses'
  | 'documents'
  | 'organisations'
  | 'orders'
  | 'quotes'
  | 'crm'
  | 'logs';

export interface Customer360TableControls {
  searchVal: string;
  setSearchVal: (v: string) => void;
  currentPage: number;
  setCurrentPage: (p: number) => void;
  pageSize: number;
  setPageSize: (s: number) => void;
}

export function useCustomer360View() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    fetchCustomer360,
    fetchErpHistory,
    fetchCrmActivities,
    fetchCommLogs,
    updatePersonCredentials,
  } = useCustomer360();

  const [data, setData] = useState<CustomerProfileData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<Customer360TabId>('summary');
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    profile: true,
    erp: false,
    crm: false,
    logs: false,
  });
  const [selectedPortalPerson, setSelectedPortalPerson] = useState<PortalLoginTarget | null>(null);
  const [erpHistory, setErpHistory] = useState<any>(null);
  const [crmActivities, setCrmActivities] = useState<any>(null);
  const [commLogs, setCommLogs] = useState<any[]>([]);
  const fetchedTabs = useRef<Set<string>>(new Set());

  const [tabSearches, setTabSearches] = useState<Record<string, string>>({});
  const [tabPages, setTabPages] = useState<Record<string, number>>({});
  const [tabPageSizes, setTabPageSizes] = useState<Record<string, number>>({});

  const loadData = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError(null);
      const resData = await fetchCustomer360(id);
      setData(resData);
    } catch (err: any) {
      setError(err?.message || 'Failed to load customer profile');
    } finally {
      setLoading(false);
    }
  }, [id, fetchCustomer360]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const loadLazySection = useCallback(
    (key: 'orders' | 'quotes' | 'erp' | 'crm' | 'logs', profileId?: string) => {
      if (!profileId || fetchedTabs.current.has(key)) return;
      fetchedTabs.current.add(key);
      if (key === 'orders' || key === 'quotes' || key === 'erp') {
        fetchErpHistory(profileId).then(setErpHistory).catch(() => {});
      } else if (key === 'crm') {
        fetchCrmActivities(profileId).then(setCrmActivities).catch(() => {});
      } else if (key === 'logs') {
        fetchCommLogs(profileId).then((res) => setCommLogs(res || [])).catch(() => {});
      }
    },
    [fetchErpHistory, fetchCrmActivities, fetchCommLogs]
  );

  useEffect(() => {
    const pid = data?.profile?.id;
    if (!pid) return;
    if (activeTab === 'orders' || activeTab === 'quotes' || activeTab === 'crm' || activeTab === 'logs') {
      loadLazySection(activeTab, pid);
    }
  }, [activeTab, data?.profile?.id, loadLazySection]);

  useEffect(() => {
    const pid = data?.profile?.id;
    if (!pid) return;
    (['erp', 'crm', 'logs'] as const).forEach((sec) => {
      if (openSections[sec]) loadLazySection(sec, pid);
    });
  }, [openSections, data?.profile?.id, loadLazySection]);

  const getTableState = (key: string) => ({
    searchVal: tabSearches[key] || '',
    setSearchVal: (v: string) => {
      setTabSearches((prev) => ({ ...prev, [key]: v }));
      setTabPages((prev) => ({ ...prev, [key]: 1 }));
    },
    currentPage: tabPages[key] || 1,
    setCurrentPage: (p: number) => setTabPages((prev) => ({ ...prev, [key]: p })),
    pageSize: tabPageSizes[key] || 10,
    setPageSize: (s: number) => {
      setTabPageSizes((prev) => ({ ...prev, [key]: s }));
      setTabPages((prev) => ({ ...prev, [key]: 1 }));
    },
  });

  const openPortalLoginForEntity = (entity: any, fallbackName?: string) => {
    setSelectedPortalPerson(buildPortalPersonTarget(entity, fallbackName));
  };

  const handleSavePortalCredentials = async (
    personId: string,
    payload: { email?: string; phone?: string; password: string }
  ) => {
    await updatePersonCredentials(personId, payload);
    await loadData();
  };

  return {
    data,
    loading,
    error,
    activeTab,
    setActiveTab,
    openSections,
    toggleSection: (sec: string) => setOpenSections((prev) => ({ ...prev, [sec]: !prev[sec] })),
    erpHistory,
    crmActivities,
    commLogs,
    getTableState,
    canSetupProfileLogin: resolveContactLoginIdentifiers(data?.profile).hasIdentifier,
    openPortalLoginForEntity,
    portalModalProps: {
      person: selectedPortalPerson,
      onClose: () => setSelectedPortalPerson(null),
      onSaveCredentials: handleSavePortalCredentials,
    },
    onRefresh: loadData,
    onBack: () => window.history.back(),
    onNavigateEdit: (profileId: string) => navigate(`/contacts/${profileId}/edit`),
    onCreateTicket: (profileId: string, displayName: string) =>
      navigate('/tickets/new', { state: { subscription_id: profileId, subscription_name: displayName } }),
  };
}
