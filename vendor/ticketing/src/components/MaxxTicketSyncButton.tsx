import React, { useState, useEffect } from 'react';
import { apiClient, useToast, Select } from '@geeksman/core-ui';

export interface MaxxTicketSyncButtonProps {
  onSyncTriggered?: () => void;
  style?: React.CSSProperties;
  className?: string;
  buttonLabel?: string;
  accountId?: number | string;
  mode?: 'all_tickets' | 'account_tickets' | 'single_voucher' | 'auto';
  organisations?: any[];
  syncType?: 'ticket' | 'enquiry';
}

type DatePreset = '1_day' | '2_days' | '1_week' | '1_month' | 'financial_year' | 'custom';

/**
 * Formats a Date object as DD-MM-YYYY string for MaxxERP API.
 */
const formatDateToDDMMYYYY = (d: Date): string => {
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}-${month}-${year}`;
};

/**
 * Calculates start and end dates for Indian Financial Year (1st April - 31st March).
 */
const getFinancialYearDates = () => {
  const now = new Date();
  const currentYear = now.getFullYear();
  const isAfterMarch = now.getMonth() >= 3; // April is month index 3
  const startYear = isAfterMarch ? currentYear : currentYear - 1;
  const startDate = new Date(startYear, 3, 1); // 1st April
  const endDate = new Date(startYear + 1, 2, 31); // 31st March
  return {
    fromDate: formatDateToDDMMYYYY(startDate),
    toDate: formatDateToDDMMYYYY(now > endDate ? endDate : now),
  };
};

export const MaxxTicketSyncButton: React.FC<MaxxTicketSyncButtonProps> = ({
  onSyncTriggered,
  style,
  className,
  buttonLabel,
  accountId,
  mode = 'auto',
  organisations,
  syncType = 'ticket',
}) => {
  const defaultBtnLabel = syncType === 'enquiry' ? 'Fetch Maxx Enquiry' : 'Sync Maxx Tickets';
  const labelToDisplay = buttonLabel || defaultBtnLabel;
  const { showToast } = useToast();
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

  useEffect(() => {
    if (organisations && organisations.length > 0) {
      setLocalOrganisations(organisations);
    }
  }, [organisations]);

  useEffect(() => {
    if (showModal && activeTab === 'account_tickets' && (!organisations || organisations.length === 0) && localOrganisations.length === 0) {
      const fetchOrgs = async () => {
        try {
          const res = await apiClient.get('/contacts/organisations', { params: { limit: 100 } });
          const items = res.data?.data || [];
          if (Array.isArray(items)) {
            setLocalOrganisations(items);
          }
        } catch (err) {
          console.warn('Failed to fetch organisations for sync modal', err);
        }
      };
      fetchOrgs();
    }
  }, [showModal, activeTab, organisations, localOrganisations.length]);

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
      if (accountCode) {
        setCustomAccountId(String(accountCode));
      } else {
        showToast(`Organisation "${matchedOrg.name}" has no Maxx Account ID set. Enter ID manually.`, 'warning');
      }
    }
  };

  useEffect(() => {
    if (mode === 'account_tickets' || isAccountMode) {
      setActiveTab('account_tickets');
    } else if (mode === 'single_voucher') {
      setActiveTab('single_voucher');
    } else {
      setActiveTab('all_tickets');
    }
  }, [mode, isAccountMode]);

  useEffect(() => {
    const checkMaxxStatus = async () => {
      try {
        const res = await apiClient.get('/integrations/sync/maxxerp/status');
        if (res.data?.data?.enabled !== undefined) {
          setIsMaxxEnabled(Boolean(res.data.data.enabled));
        }
      } catch (err) {
        setIsMaxxEnabled(false);
      }
    };
    checkMaxxStatus();
  }, []);

  const calculateDatesForPreset = (preset: DatePreset): { fromDate: string; toDate: string } => {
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
  };

  const isEnquiry = syncType === 'enquiry';

  const handleSyncAllTickets = async () => {
    setIsSyncing(true);
    try {
      const { fromDate, toDate } = calculateDatesForPreset(datePreset);
      const endpoint = isEnquiry ? '/integrations/sync/maxxerp/enquiries' : '/integrations/sync/maxxerp/tickets';
      const payload = {
        event: isEnquiry ? 'SYNC_ALL_ENQUIRIES' : 'SYNC_ALL_TICKETS',
        from_date: fromDate,
        to_date: toDate,
        force: forceUpdate,
      };

      await apiClient.post(endpoint, payload);
      showToast(
        isEnquiry
          ? `Maxx Enquiries sync initiated for period: ${fromDate} to ${toDate}`
          : `Maxx Tickets sync initiated for period: ${fromDate} to ${toDate}`,
        'success'
      );
      setShowModal(false);

      if (onSyncTriggered) {
        setTimeout(() => {
          onSyncTriggered();
        }, 1500);
      }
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
    const targetAccId = accountId || customAccountId;
    const parsedAccountId = Number(targetAccId);
    if (isNaN(parsedAccountId) || parsedAccountId <= 0) {
      showToast('Please enter a valid Maxx Account ID', 'error');
      return;
    }

    setIsSyncing(true);
    try {
      const endpoint = isEnquiry ? '/integrations/sync/maxxerp/enquiries' : '/integrations/sync/maxxerp/tickets';
      const payload = {
        event: isEnquiry ? 'SYNC_ACCOUNT_ENQUIRIES' : 'SYNC_ACCOUNT_TICKETS',
        account_id: parsedAccountId,
        force: forceUpdate,
      };

      await apiClient.post(endpoint, payload);
      showToast(
        isEnquiry
          ? `Maxx Enquiries sync initiated for Account #${parsedAccountId}`
          : `Maxx Tickets sync initiated for Account #${parsedAccountId}`,
        'success'
      );
      setShowModal(false);

      if (onSyncTriggered) {
        setTimeout(() => {
          onSyncTriggered();
        }, 1500);
      }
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
      const payload = {
        event: isEnquiry ? 'SYNC_SINGLE_ENQUIRY' : 'SYNC_TICKET_ORDER',
        vou_id: parsedVouId,
        force: forceUpdate,
      };

      await apiClient.post(endpoint, payload);
      showToast(
        isEnquiry
          ? `Enquiry sync initiated for Voucher #${parsedVouId}`
          : `Support Ticket sync initiated for Voucher #${parsedVouId}`,
        'success'
      );
      setShowModal(false);

      if (onSyncTriggered) {
        setTimeout(() => {
          onSyncTriggered();
        }, 1500);
      }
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

  return (
    <>
      <button
        type="button"
        className={className}
        onClick={isMaxxEnabled ? () => setShowModal(true) : undefined}
        disabled={!isMaxxEnabled}
        style={{
          padding: '0.45rem 0.85rem',
          height: '34px',
          boxSizing: 'border-box',
          fontSize: '0.8rem',
          fontWeight: 600,
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          color: !isMaxxEnabled ? '#94a3b8' : '#ffffff',
          background: !isMaxxEnabled ? '#e2e8f0' : 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
          border: 'none',
          borderRadius: '0.5rem',
          boxShadow: !isMaxxEnabled ? 'none' : '0 1px 3px rgba(3, 105, 161, 0.25)',
          whiteSpace: 'nowrap',
          cursor: !isMaxxEnabled ? 'not-allowed' : 'pointer',
          opacity: !isMaxxEnabled ? 0.65 : 1,
          flexShrink: 0,
          transition: 'all 0.15s ease',
          ...style,
        }}
        onMouseEnter={(e) => {
          if (isMaxxEnabled) {
            e.currentTarget.style.transform = 'translateY(-1px)';
            e.currentTarget.style.boxShadow = '0 3px 8px rgba(3, 105, 161, 0.35)';
          }
        }}
        onMouseLeave={(e) => {
          if (isMaxxEnabled) {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 1px 3px rgba(3, 105, 161, 0.25)';
          }
        }}
        title={!isMaxxEnabled ? 'MaxxERP integration is not enabled' : isEnquiry ? 'Sync Enquiries from MaxxERP' : 'Sync Support Tickets from MaxxERP'}
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" />
        </svg>
        <span>{isSyncing ? 'Syncing...' : labelToDisplay}</span>
      </button>

      {/* Modal Dialog */}
      {showModal && (
        <>
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(15, 23, 42, 0.45)',
              backdropFilter: 'blur(4px)',
              zIndex: 100000,
            }}
            onClick={() => setShowModal(false)}
          />
          <div
            style={{
              position: 'fixed',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: '92%',
              maxWidth: '520px',
              backgroundColor: '#ffffff',
              borderRadius: '16px',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
              zIndex: 100001,
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              fontFamily: 'inherit',
            }}
          >
            {/* Header */}
            <div
              style={{
                padding: '1.25rem 1.5rem',
                borderBottom: '1px solid #e2e8f0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                backgroundColor: '#f8fafc',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '10px',
                    backgroundColor: '#e0f2fe',
                    color: '#0284c7',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" />
                  </svg>
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: '#0f172a' }}>
                    {isEnquiry ? 'Fetch Maxx Enquiries' : 'Sync Maxx Tickets'}
                  </h3>
                  <p style={{ margin: '2px 0 0 0', fontSize: '0.78rem', color: '#64748b' }}>
                    {isEnquiry
                      ? 'Synchronize customer enquiries and quotations from MaxxERP'
                      : 'Synchronize customer support discussions from MaxxERP'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                style={{
                  border: 'none',
                  background: 'transparent',
                  color: '#94a3b8',
                  cursor: 'pointer',
                  padding: '4px',
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            {/* Sub-tabs */}
            <div
              style={{
                display: 'flex',
                borderBottom: '1px solid #e2e8f0',
                backgroundColor: '#ffffff',
                padding: '0 1rem',
                gap: '0.5rem',
              }}
            >
              {[
                { id: 'all_tickets', label: 'Date Presets & Range' },
                { id: 'account_tickets', label: 'By Account' },
                { id: 'single_voucher', label: 'Single Voucher' },
              ].map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id as any)}
                    style={{
                      padding: '0.75rem 0.5rem',
                      fontSize: '0.82rem',
                      fontWeight: isActive ? 700 : 500,
                      color: isActive ? '#0284c7' : '#64748b',
                      border: 'none',
                      background: 'none',
                      borderBottom: isActive ? '2px solid #0284c7' : '2px solid transparent',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Body */}
            <div style={{ padding: '1.25rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {activeTab === 'all_tickets' && (
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#334155', marginBottom: '0.5rem' }}>
                    Select Time Period
                  </label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', marginBottom: '1rem' }}>
                    {[
                      { id: '1_day', label: 'Last 1 Day' },
                      { id: '2_days', label: 'Last 2 Days' },
                      { id: '1_week', label: 'Last 7 Days' },
                      { id: '1_month', label: 'Last 30 Days' },
                      { id: 'financial_year', label: 'Financial Year (FY)' },
                      { id: 'custom', label: 'Custom Range' },
                    ].map((item) => {
                      const isSelected = datePreset === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setDatePreset(item.id as DatePreset)}
                          style={{
                            padding: '0.5rem 0.4rem',
                            fontSize: '0.78rem',
                            fontWeight: isSelected ? 700 : 500,
                            color: isSelected ? '#0284c7' : '#475569',
                            backgroundColor: isSelected ? '#f0f9ff' : '#ffffff',
                            border: isSelected ? '1.5px solid #0284c7' : '1px solid #e2e8f0',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            textAlign: 'center',
                            transition: 'all 0.15s ease',
                          }}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                  </div>

                  {datePreset === 'custom' && (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1rem' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#64748b', marginBottom: '0.25rem' }}>
                          From Date
                        </label>
                        <input
                          type="date"
                          value={customFromDate}
                          onChange={(e) => setCustomFromDate(e.target.value)}
                          style={{
                            width: '100%',
                            padding: '0.5rem',
                            fontSize: '0.82rem',
                            border: '1px solid #cbd5e1',
                            borderRadius: '6px',
                            boxSizing: 'border-box',
                          }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#64748b', marginBottom: '0.25rem' }}>
                          To Date
                        </label>
                        <input
                          type="date"
                          value={customToDate}
                          onChange={(e) => setCustomToDate(e.target.value)}
                          style={{
                            width: '100%',
                            padding: '0.5rem',
                            fontSize: '0.82rem',
                            border: '1px solid #cbd5e1',
                            borderRadius: '6px',
                            boxSizing: 'border-box',
                          }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Date Preview Badge */}
                  <div
                    style={{
                      padding: '0.6rem 0.85rem',
                      backgroundColor: '#f8fafc',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      fontSize: '0.78rem',
                      color: '#475569',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span>Target Date Range:</span>
                    <strong style={{ color: '#0369a1' }}>{previewFrom} ➔ {previewTo}</strong>
                  </div>
                </div>
              )}

              {activeTab === 'account_tickets' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  {/* Organisation Dropdown */}
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                      <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155' }}>
                        Select Organisation / Customer Account
                      </label>
                      {selectedOrgId && (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedOrgId('');
                            setCustomAccountId('');
                          }}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#0284c7',
                            fontSize: '0.72rem',
                            fontWeight: 600,
                            cursor: 'pointer',
                            padding: 0,
                          }}
                        >
                          Clear selection
                        </button>
                      )}
                    </div>
                    <Select
                      options={orgSelectOptions}
                      value={selectedOrgId}
                      onChange={handleSelectOrganisation}
                      placeholder="Search and select organisation..."
                      disabled={Boolean(accountId)}
                      async={{
                        url: '/contacts/organisations',
                        searchParam: 'search',
                        debounceMs: 350,
                        transform: (res: any) => {
                          const items = res?.data || [];
                          if (Array.isArray(items)) {
                            setLocalOrganisations((prev) => {
                              const merged = [...prev];
                              items.forEach((item: any) => {
                                if (!merged.some((m) => m.id === item.id)) {
                                  merged.push(item);
                                }
                              });
                              return merged;
                            });
                            return [
                              { value: '', label: '-- Select an Organisation --' },
                              ...items.map((org: any) => {
                                const code = org.code || org.organisation_code || org.internal_code || '';
                                return {
                                  value: String(org.id),
                                  label: code ? `${org.name} (Account #${code})` : org.name,
                                  meta: org,
                                };
                              }),
                            ];
                          }
                          return orgSelectOptions;
                        },
                      }}
                    />
                  </div>

                  {/* Selected Organisation Card Preview */}
                  {selectedOrgId && (() => {
                    const org = orgList.find((o: any) => String(o.id) === selectedOrgId);
                    if (!org) return null;
                    const code = org.code || org.organisation_code || org.internal_code;
                    return (
                      <div
                        style={{
                          backgroundColor: '#f0f9ff',
                          border: '1px solid #bae6fd',
                          borderRadius: '8px',
                          padding: '0.6rem 0.8rem',
                          fontSize: '0.78rem',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                        }}
                      >
                        <div>
                          <strong style={{ color: '#0369a1', display: 'block' }}>{org.name}</strong>
                          <span style={{ color: '#64748b', fontSize: '0.72rem' }}>
                            {org.phone ? `📞 ${org.phone}` : org.email ? `✉️ ${org.email}` : 'Linked Contact'}
                          </span>
                        </div>
                        {code && (
                          <span
                            style={{
                              backgroundColor: '#0284c7',
                              color: '#ffffff',
                              fontWeight: 700,
                              fontSize: '0.72rem',
                              padding: '0.2rem 0.5rem',
                              borderRadius: '6px',
                            }}
                          >
                            Account #{code}
                          </span>
                        )}
                      </div>
                    );
                  })()}

                  {/* Maxx Account ID field (prefilled & editable) */}
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#334155', marginBottom: '0.4rem' }}>
                      Maxx Account ID
                    </label>
                    <input
                      type="number"
                      placeholder="e.g. 24722"
                      value={accountId ? String(accountId) : customAccountId}
                      disabled={Boolean(accountId)}
                      onChange={(e) => setCustomAccountId(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '0.6rem 0.75rem',
                        fontSize: '0.85rem',
                        border: '1px solid #cbd5e1',
                        borderRadius: '8px',
                        backgroundColor: accountId ? '#f8fafc' : '#ffffff',
                        boxSizing: 'border-box',
                      }}
                    />
                    <p style={{ margin: '0.35rem 0 0 0', fontSize: '0.73rem', color: '#64748b', lineHeight: 1.35 }}>
                      {selectedOrgId
                        ? 'Populated automatically from the selected organisation. You can edit this ID if needed.'
                        : 'Select an organisation from the list above or enter the numeric Account ID directly.'}
                    </p>
                  </div>
                </div>
              )}

              {activeTab === 'single_voucher' && (
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#334155', marginBottom: '0.4rem' }}>
                    {isEnquiry ? 'Maxx Enquiry Voucher ID (vou_id)' : 'Maxx Order Voucher ID (vou_id)'}
                  </label>
                  <input
                    type="number"
                    placeholder="Enter Voucher ID (e.g. 98702000)"
                    value={customVouId}
                    onChange={(e) => setCustomVouId(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.6rem 0.75rem',
                      fontSize: '0.85rem',
                      border: '1px solid #cbd5e1',
                      borderRadius: '8px',
                      boxSizing: 'border-box',
                    }}
                  />
                  <p style={{ margin: '0.4rem 0 0 0', fontSize: '0.74rem', color: '#64748b' }}>
                    {isEnquiry
                      ? 'Instantly syncs and creates an enquiry ticket & quotation for a single voucher.'
                      : 'Instantly syncs and creates a support ticket for a single voucher.'}
                  </p>
                </div>
              )}

              {/* Force Update Option */}
              <div
                style={{
                  padding: '0.75rem 0.9rem',
                  backgroundColor: forceUpdate ? '#f0f9ff' : '#f8fafc',
                  border: forceUpdate ? '1px solid #bae6fd' : '1px solid #e2e8f0',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.65rem',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  marginTop: '0.25rem',
                }}
                onClick={() => setForceUpdate(!forceUpdate)}
              >
                <input
                  type="checkbox"
                  id="force-ticket-sync"
                  checked={forceUpdate}
                  onChange={(e) => setForceUpdate(e.target.checked)}
                  style={{
                    marginTop: '2px',
                    cursor: 'pointer',
                    accentColor: '#0284c7',
                    width: '16px',
                    height: '16px',
                  }}
                  onClick={(e) => e.stopPropagation()}
                />
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                  <label
                    htmlFor="force-ticket-sync"
                    style={{
                      fontSize: '0.8rem',
                      fontWeight: 700,
                      color: forceUpdate ? '#0369a1' : '#334155',
                      cursor: 'pointer',
                    }}
                  >
                    Force Update
                  </label>
                  <span style={{ fontSize: '0.73rem', color: '#64748b', lineHeight: 1.35 }}>
                    {isEnquiry
                      ? 'Re-fetches all enquiries even if already cached and updates quotation & ticket details if changed in MaxxERP.'
                      : 'Re-fetches all tickets even if already cached and updates ticket details (date, payment status) if changed in MaxxERP.'}
                  </span>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div
              style={{
                padding: '1rem 1.5rem',
                borderTop: '1px solid #e2e8f0',
                backgroundColor: '#f8fafc',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                gap: '0.75rem',
              }}
            >
              <button
                type="button"
                onClick={() => setShowModal(false)}
                disabled={isSyncing}
                style={{
                  padding: '0.5rem 1rem',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  color: '#475569',
                  backgroundColor: '#ffffff',
                  border: '1px solid #cbd5e1',
                  borderRadius: '6px',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={
                  activeTab === 'all_tickets'
                    ? handleSyncAllTickets
                    : activeTab === 'account_tickets'
                    ? handleSyncAccountTickets
                    : handleSyncSingleVoucher
                }
                disabled={isSyncing}
                style={{
                  padding: '0.5rem 1.25rem',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  color: '#ffffff',
                  backgroundColor: isSyncing ? '#94a3b8' : '#0284c7',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: isSyncing ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  boxShadow: '0 1px 3px rgba(2, 132, 199, 0.3)',
                }}
              >
                {isSyncing
                  ? 'Dispatching Sync...'
                  : forceUpdate
                  ? (isEnquiry ? 'Force Sync Enquiries' : 'Force Sync Tickets')
                  : (isEnquiry ? 'Start Enquiry Sync' : 'Start Ticket Sync')}
              </button>
            </div>
          </div>
        </>
      )}
    </>
  );
};
