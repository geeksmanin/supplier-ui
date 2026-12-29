import { useState, useEffect, useCallback } from 'react';
import { apiClient, useToast } from '@geeksman/core-ui';
import { useOrganisations } from '@geeksman/contacts';

export type DatePreset = '1_day' | '2_days' | '1_week' | '1_month' | 'financial_year' | 'custom';

const formatDateToDDMMYYYY = (d: Date): string => {
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}-${month}-${year}`;
};

const getFinancialYearDates = () => {
  const now = new Date();
  const currentYear = now.getFullYear();
  const isAfterMarch = now.getMonth() >= 3;
  const startYear = isAfterMarch ? currentYear : currentYear - 1;
  const startDate = new Date(startYear, 3, 1);
  const endDate = new Date(startYear + 1, 2, 31);
  return {
    fromDate: formatDateToDDMMYYYY(startDate),
    toDate: formatDateToDDMMYYYY(now > endDate ? endDate : now),
  };
};

export interface UseMaxxTicketSyncOptions {
  onSyncTriggered?: () => void;
  accountId?: number | string;
  mode?: 'all_tickets' | 'account_tickets' | 'single_voucher' | 'auto';
  organisations?: any[];
  syncType?: 'ticket' | 'enquiry';
}

export function useMaxxTicketSync({
  onSyncTriggered,
  accountId,
  mode = 'auto',
  organisations,
  syncType = 'ticket',
}: UseMaxxTicketSyncOptions) {
  const { showToast } = useToast();
  const { searchOrganisations } = useOrganisations({ autoFetch: false, limit: 100 });
  const [isMaxxEnabled, setIsMaxxEnabled] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'all_tickets' | 'account_tickets' | 'single_voucher'>('all_tickets');

  const [datePreset, setDatePreset] = useState<DatePreset>('2_days');
  const [customFromDate, setCustomFromDate] = useState('');
  const [customToDate, setCustomToDate] = useState('');

  const [localOrganisations, setLocalOrganisations] = useState<any[]>([]);
  const [selectedOrgId, setSelectedOrgId] = useState<string>('');
  const [customAccountId, setCustomAccountId] = useState('');
  const [customVouId, setCustomVouId] = useState('');
  const [forceUpdate, setForceUpdate] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  const isAccountMode = accountId !== undefined && accountId !== null && accountId !== '';
  const isEnquiry = syncType === 'enquiry';

  useEffect(() => {
    if (organisations && organisations.length > 0) {
      setLocalOrganisations(organisations);
    }
  }, [organisations]);

  useEffect(() => {
    if (showModal && activeTab === 'account_tickets' && (!organisations || organisations.length === 0) && localOrganisations.length === 0) {
      searchOrganisations('')
        .then((res: any) => {
          const items = res?.data || res || [];
          if (Array.isArray(items)) setLocalOrganisations(items);
        })
        .catch((err: any) => {
          console.warn('Failed to fetch organisations for sync modal', err);
        });
    }
  }, [showModal, activeTab, organisations, localOrganisations.length, searchOrganisations]);

  useEffect(() => {
    if (mode === 'account_tickets' || isAccountMode) setActiveTab('account_tickets');
    else if (mode === 'single_voucher') setActiveTab('single_voucher');
    else setActiveTab('all_tickets');
  }, [mode, isAccountMode]);

  useEffect(() => {
    apiClient
      .get('/integrations/sync/maxxerp/status')
      .then((res) => {
        if (res.data?.data?.enabled !== undefined) {
          setIsMaxxEnabled(Boolean(res.data.data.enabled));
        }
      })
      .catch(() => setIsMaxxEnabled(false));
  }, []);

  const orgList = organisations && organisations.length > 0 ? organisations : localOrganisations;

  const orgSelectOptions = [
    { value: '', label: '-- Select an Organisation --' },
    ...orgList.map((org: any) => {
      const code = org.code || org.organisation_code || org.internal_code || '';
      return {
        value: String(org.id),
        label: code ? `${org.name} (Account #${code})` : org.name,
        meta: org,
      };
    }),
  ];

  const handleSelectOrganisation = (orgIdVal: string | string[]) => {
    const orgId = String(orgIdVal);
    setSelectedOrgId(orgId);
    if (!orgId) return;

    const matchedOrg = orgList.find((o: any) => String(o.id) === orgId);
    if (matchedOrg) {
      const accountCode = matchedOrg.code || matchedOrg.organisation_code || matchedOrg.internal_code;
      if (accountCode) setCustomAccountId(String(accountCode));
      else showToast(`Organisation "${matchedOrg.name}" has no Maxx Account ID set. Enter ID manually.`, 'warning');
    }
  };

  const calculateDatesForPreset = useCallback(
    (preset: DatePreset): { fromDate: string; toDate: string } => {
      const now = new Date();
      const toDate = formatDateToDDMMYYYY(now);
      switch (preset) {
        case '1_day': {
          const from = new Date(now);
          from.setDate(now.getDate() - 1);
          return { fromDate: formatDateToDDMMYYYY(from), toDate };
        }
        case '2_days': {
          const from = new Date(now);
          from.setDate(now.getDate() - 2);
          return { fromDate: formatDateToDDMMYYYY(from), toDate };
        }
        case '1_week': {
          const from = new Date(now);
          from.setDate(now.getDate() - 7);
          return { fromDate: formatDateToDDMMYYYY(from), toDate };
        }
        case '1_month': {
          const from = new Date(now);
          from.setDate(now.getDate() - 30);
          return { fromDate: formatDateToDDMMYYYY(from), toDate };
        }
        case 'financial_year':
          return getFinancialYearDates();
        case 'custom': {
          const formatInput = (dStr: string) => {
            if (!dStr) return '';
            const [yyyy, mm, dd] = dStr.split('-');
            return `${dd}-${mm}-${yyyy}`;
          };
          return {
            fromDate: formatInput(customFromDate) || formatDateToDDMMYYYY(new Date(Date.now() - 2 * 86400000)),
            toDate: formatInput(customToDate) || toDate,
          };
        }
        default:
          return { fromDate: formatDateToDDMMYYYY(new Date(Date.now() - 2 * 86400000)), toDate };
      }
    },
    [customFromDate, customToDate]
  );

  const handleSyncAllTickets = async () => {
    setIsSyncing(true);
    try {
      const { fromDate, toDate } = calculateDatesForPreset(datePreset);
      const endpoint = isEnquiry ? '/integrations/sync/maxxerp/enquiries' : '/integrations/sync/maxxerp/tickets';
      await apiClient.post(endpoint, {
        event: isEnquiry ? 'SYNC_ALL_ENQUIRIES' : 'SYNC_ALL_TICKETS',
        from_date: fromDate,
        to_date: toDate,
        force: forceUpdate,
      });
      showToast(
        isEnquiry
          ? `Maxx Enquiries sync initiated for period: ${fromDate} to ${toDate}`
          : `Maxx Tickets sync initiated for period: ${fromDate} to ${toDate}`,
        'success'
      );
      setShowModal(false);
      if (onSyncTriggered) setTimeout(() => onSyncTriggered(), 1500);
    } catch (err: any) {
      showToast(
        err.response?.data?.message || (isEnquiry ? 'Failed to trigger MaxxERP enquiries sync' : 'Failed to trigger MaxxERP tickets sync'),
        'error'
      );
    } finally {
      setIsSyncing(false);
    }
  };

  const handleSyncAccountTickets = async () => {
    const parsedAccountId = Number(accountId || customAccountId);
    if (isNaN(parsedAccountId) || parsedAccountId <= 0) {
      showToast('Please enter a valid Maxx Account ID', 'error');
      return;
    }
    setIsSyncing(true);
    try {
      const endpoint = isEnquiry ? '/integrations/sync/maxxerp/enquiries' : '/integrations/sync/maxxerp/tickets';
      await apiClient.post(endpoint, {
        event: isEnquiry ? 'SYNC_ACCOUNT_ENQUIRIES' : 'SYNC_ACCOUNT_TICKETS',
        account_id: parsedAccountId,
        force: forceUpdate,
      });
      showToast(
        isEnquiry
          ? `Maxx Enquiries sync initiated for Account #${parsedAccountId}`
          : `Maxx Tickets sync initiated for Account #${parsedAccountId}`,
        'success'
      );
      setShowModal(false);
      if (onSyncTriggered) setTimeout(() => onSyncTriggered(), 1500);
    } catch (err: any) {
      showToast(
        err.response?.data?.message || (isEnquiry ? 'Failed to trigger MaxxERP account enquiries sync' : 'Failed to trigger MaxxERP account tickets sync'),
        'error'
      );
    } finally {
      setIsSyncing(false);
    }
  };

  const handleSyncSingleVoucher = async () => {
    const parsedVouId = Number(customVouId);
    if (isNaN(parsedVouId) || parsedVouId <= 0) {
      showToast('Please enter a valid Maxx Voucher ID (vou_id)', 'error');
      return;
    }
    setIsSyncing(true);
    try {
      const endpoint = isEnquiry ? '/integrations/sync/maxxerp/enquiries' : '/integrations/sync/maxxerp/tickets';
      await apiClient.post(endpoint, {
        event: isEnquiry ? 'SYNC_SINGLE_ENQUIRY' : 'SYNC_TICKET_ORDER',
        vou_id: parsedVouId,
        force: forceUpdate,
      });
      showToast(
        isEnquiry
          ? `Enquiry sync initiated for Voucher #${parsedVouId}`
          : `Support Ticket sync initiated for Voucher #${parsedVouId}`,
        'success'
      );
      setShowModal(false);
      if (onSyncTriggered) setTimeout(() => onSyncTriggered(), 1500);
    } catch (err: any) {
      showToast(
        err.response?.data?.message || (isEnquiry ? 'Failed to trigger single enquiry sync' : 'Failed to trigger single ticket sync'),
        'error'
      );
    } finally {
      setIsSyncing(false);
    }
  };

  const { fromDate: previewFrom, toDate: previewTo } = calculateDatesForPreset(datePreset);

  return {
    isMaxxEnabled,
    showModal,
    setShowModal,
    activeTab,
    setActiveTab,
    datePreset,
    setDatePreset,
    customFromDate,
    setCustomFromDate,
    customToDate,
    setCustomToDate,
    selectedOrgId,
    setSelectedOrgId,
    customAccountId,
    setCustomAccountId,
    customVouId,
    setCustomVouId,
    forceUpdate,
    setForceUpdate,
    isSyncing,
    isEnquiry,
    orgList,
    orgSelectOptions,
    previewFrom,
    previewTo,
    handleSelectOrganisation,
    handleSyncAllTickets,
    handleSyncAccountTickets,
    handleSyncSingleVoucher,
  };
}
