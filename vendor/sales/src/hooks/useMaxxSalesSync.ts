import { useState, useEffect } from 'react';
import { apiClient, useToast } from '@geeksman/core-ui';
import { useOrganisations, useMaxxERP } from '@geeksman/contacts';

export interface UseMaxxSalesSyncOptions {
  isOpen: boolean;
  onClose: () => void;
  onSyncTriggered?: () => void;
  onOrgSynced?: (org: any) => void;
  accountId?: number | string;
  mode?: 'all_orders' | 'account_order' | 'phone_org' | 'auto' | 'all_enquiries' | 'account_enquiry';
  target?: 'orders' | 'quotations';
  organisations?: any[];
}

export function useMaxxSalesSync({
  isOpen,
  onClose,
  onSyncTriggered,
  onOrgSynced,
  accountId,
  mode = 'auto',
  target = 'orders',
  organisations,
}: UseMaxxSalesSyncOptions) {
  const { showToast } = useToast();
  const { searchOrganisations } = useOrganisations({ autoFetch: false, limit: 100 });
  const { searchMaxxByMobile } = useMaxxERP();
  const [activeTab, setActiveTab] = useState<'all_orders' | 'account_order' | 'phone_org'>('all_orders');
  const [searchMobile, setSearchMobile] = useState('');
  const [localOrganisations, setLocalOrganisations] = useState<any[]>([]);
  const [selectedOrgId, setSelectedOrgId] = useState<string>('');
  const [customAccountId, setCustomAccountId] = useState('');
  const [phoneSyncing, setPhoneSyncing] = useState(false);
  const [phoneSyncError, setPhoneSyncError] = useState<string | null>(null);
  const [syncedOrg, setSyncedOrg] = useState<any | null>(null);
  const [isOrderSyncing, setIsOrderSyncing] = useState(false);
  const [forceSync, setForceSync] = useState(false);

  const isAccountMode = accountId !== undefined && accountId !== null && accountId !== '';

  useEffect(() => {
    if (organisations && organisations.length > 0) setLocalOrganisations(organisations);
  }, [organisations]);

  useEffect(() => {
    if (isOpen && activeTab === 'account_order' && (!organisations || organisations.length === 0) && localOrganisations.length === 0) {
      searchOrganisations('')
        .then((res: any) => {
          const items = res?.data || res || [];
          if (Array.isArray(items)) setLocalOrganisations(items);
        })
        .catch((err: any) => console.warn('Failed to fetch organisations for sync modal', err));
    }
  }, [isOpen, activeTab, organisations, localOrganisations.length, searchOrganisations]);

  useEffect(() => {
    if (mode === 'account_order' || mode === 'account_enquiry' || isAccountMode) setActiveTab('account_order');
    else if (mode === 'phone_org') setActiveTab('phone_org');
    else setActiveTab('all_orders');
  }, [mode, isAccountMode]);

  const orgList = organisations && organisations.length > 0 ? organisations : localOrganisations;

  const orgSelectOptions = [
    { value: '', label: '-- Select an Organisation --' },
    ...orgList.map((org: any) => {
      const code = org.code || org.organisation_code || org.internal_code || '';
      return { value: String(org.id), label: code ? `${org.name} (Account #${code})` : org.name, meta: org };
    }),
  ];

  const handleSelectOrganisation = (orgIdVal: string | string[]) => {
    const orgId = String(orgIdVal);
    setSelectedOrgId(orgId);
    if (!orgId) {
      setCustomAccountId('');
      return;
    }
    const matchedOrg = orgList.find((o: any) => String(o.id) === orgId);
    if (matchedOrg) {
      const accountCode = matchedOrg.code || matchedOrg.organisation_code || matchedOrg.internal_code;
      if (accountCode) setCustomAccountId(String(accountCode));
      else showToast(`Organisation "${matchedOrg.name}" has no Maxx Account ID set. Enter ID manually.`, 'warning');
    }
  };

  const handleSearchByMobile = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanNumber = searchMobile.trim().replace(/\D/g, '');
    if (!cleanNumber || cleanNumber.length < 5) {
      setPhoneSyncError('Please enter a valid mobile number (e.g. 9991960959)');
      return;
    }
    setPhoneSyncing(true);
    setPhoneSyncError(null);
    setSyncedOrg(null);
    try {
      const data = await searchMaxxByMobile(cleanNumber);
      const org = data?.organisation || data?.data?.organisation || data;
      setSyncedOrg(org);
      showToast('Organisation synced successfully from MaxxERP!', 'success');
      if (onOrgSynced && org) onOrgSynced(org);
      if (onSyncTriggered) setTimeout(() => onSyncTriggered(), 1200);
    } catch (err: any) {
      setPhoneSyncError(err.response?.data?.message || err.response?.data?.error || 'No account found in MaxxERP with this mobile number.');
    } finally {
      setPhoneSyncing(false);
    }
  };

  const handleSyncAllOrders = async () => {
    setIsOrderSyncing(true);
    try {
      const isQuotation = target === 'quotations' || mode === 'all_enquiries';
      const endpoint = isQuotation ? '/integrations/sync/maxxerp/enquiries' : '/integrations/sync/maxxerp';
      await apiClient.post(endpoint, { event: isQuotation ? 'SYNC_ALL_ENQUIRIES' : 'all_orders', force: forceSync });
      showToast(isQuotation ? 'All Sales Enquiries / Quotations sync initiated from MaxxERP' : 'All Sales Orders sync initiated from MaxxERP', 'success');
      onClose();
      if (onSyncTriggered) setTimeout(() => onSyncTriggered(), 2000);
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to trigger MaxxERP sync', 'error');
    } finally {
      setIsOrderSyncing(false);
    }
  };

  const handleConfirmAccountOrderSync = async () => {
    setIsOrderSyncing(true);
    try {
      const targetAccId = accountId || customAccountId;
      const parsedAccountId = Number(targetAccId);
      const isQuotation = target === 'quotations' || mode === 'account_enquiry';
      const endpoint = isQuotation ? '/integrations/sync/maxxerp/enquiries' : '/integrations/sync/maxxerp';
      await apiClient.post(endpoint, {
        event: isQuotation ? 'SYNC_ACCOUNT_ENQUIRIES' : 'account_order',
        account_id: !isNaN(parsedAccountId) && parsedAccountId > 0 ? parsedAccountId : targetAccId,
        force: forceSync,
      });
      showToast(isQuotation ? 'Enquiries sync initiated for this account from MaxxERP' : 'Sales order sync initiated for this account from MaxxERP', 'success');
      onClose();
      if (onSyncTriggered) setTimeout(() => onSyncTriggered(), 2000);
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to trigger MaxxERP account sync', 'error');
    } finally {
      setIsOrderSyncing(false);
    }
  };

  return {
    isAccountMode,
    activeTab,
    setActiveTab,
    searchMobile,
    setSearchMobile,
    selectedOrgId,
    setSelectedOrgId,
    customAccountId,
    setCustomAccountId,
    phoneSyncing,
    setPhoneSyncError,
    phoneSyncError,
    syncedOrg,
    setSyncedOrg,
    isOrderSyncing,
    forceSync,
    setForceSync,
    orgSelectOptions,
    handleSelectOrganisation,
    handleSearchByMobile,
    handleSyncAllOrders,
    handleConfirmAccountOrderSync,
  };
}
