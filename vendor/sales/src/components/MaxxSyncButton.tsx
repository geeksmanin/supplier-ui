import React, { useState, useEffect } from 'react';
import { apiClient, useToast, Select } from '@geeksman/core-ui';

export interface MaxxSyncButtonProps {
  onSyncTriggered?: () => void;
  onOrgSynced?: (org: any) => void;
  style?: React.CSSProperties;
  className?: string;
  buttonLabel?: string;
  accountId?: number | string;
  mode?: 'all_orders' | 'account_order' | 'phone_org' | 'auto' | 'all_enquiries' | 'account_enquiry';
  target?: 'orders' | 'quotations';
  organisations?: any[];
}

/**
 * Universal MaxxSyncButton with multi-tab modal support.
 */
export const MaxxSyncButton: React.FC<MaxxSyncButtonProps> = ({
  onSyncTriggered,
  onOrgSynced,
  style,
  className,
  buttonLabel,
  accountId,
  mode = 'auto',
  target = 'orders',
  organisations,
}) => {
  const { showToast } = useToast();
  const [isMaxxEnabled, setIsMaxxEnabled] = useState(false);
  const [showModal, setShowModal] = useState(false);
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
    if (organisations && organisations.length > 0) {
      setLocalOrganisations(organisations);
    }
  }, [organisations]);

  useEffect(() => {
    if (showModal && activeTab === 'account_order' && (!organisations || organisations.length === 0) && localOrganisations.length === 0) {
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
    if (!orgId) {
      setCustomAccountId('');
      return;
    }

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
    if (mode === 'account_order' || mode === 'account_enquiry' || isAccountMode) {
      setActiveTab('account_order');
    } else if (mode === 'phone_org') {
      setActiveTab('phone_org');
    } else {
      setActiveTab('all_orders');
    }
  }, [mode, isAccountMode]);

  const defaultLabel = isAccountMode
    ? target === 'quotations' ? 'Sync Account Enquiries' : 'Sync Account Orders'
    : mode === 'phone_org'
    ? 'Sync Organisation (Maxx)'
    : target === 'quotations' || mode === 'all_enquiries'
    ? 'Fetch Maxx Enquiries'
    : mode === 'all_orders'
    ? 'Sync All Orders'
    : 'Sync Orders';
  const labelToDisplay = buttonLabel || defaultLabel;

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

  const handleOpenModal = () => {
    setPhoneSyncError(null);
    setSyncedOrg(null);
    setShowModal(true);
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
      const res = await apiClient.post('/integrations/sync/maxxerp/organisations/search-by-mobile', {
        mobile: cleanNumber,
      });

      const org = res.data?.data?.organisation;
      setSyncedOrg(org);
      showToast('Organisation synced successfully from MaxxERP!', 'success');

      if (onOrgSynced && org) {
        onOrgSynced(org);
      }

      if (onSyncTriggered) {
        setTimeout(() => {
          onSyncTriggered();
        }, 1200);
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data?.error || 'No account found in MaxxERP with this mobile number.';
      setPhoneSyncError(msg);
    } finally {
      setPhoneSyncing(false);
    }
  };

  const handleSyncAllOrders = async () => {
    setIsOrderSyncing(true);
    try {
      const isQuotation = target === 'quotations' || mode === 'all_enquiries';
      const endpoint = isQuotation ? '/integrations/sync/maxxerp/enquiries' : '/integrations/sync/maxxerp';
      const payload = {
        event: isQuotation ? 'SYNC_ALL_ENQUIRIES' : 'all_orders',
        force: forceSync,
      };

      await apiClient.post(endpoint, payload);
      showToast(isQuotation ? 'All Sales Enquiries / Quotations sync initiated from MaxxERP' : 'All Sales Orders sync initiated from MaxxERP', 'success');
      setShowModal(false);

      if (onSyncTriggered) {
        setTimeout(() => {
          onSyncTriggered();
        }, 2000);
      }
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
      const payload = {
        event: isQuotation ? 'SYNC_ACCOUNT_ENQUIRIES' : 'account_order',
        account_id: !isNaN(parsedAccountId) && parsedAccountId > 0 ? parsedAccountId : targetAccId,
        force: forceSync,
      };

      await apiClient.post(endpoint, payload);
      showToast(isQuotation ? 'Enquiries sync initiated for this account from MaxxERP' : 'Sales order sync initiated for this account from MaxxERP', 'success');
      setShowModal(false);

      if (onSyncTriggered) {
        setTimeout(() => {
          onSyncTriggered();
        }, 2000);
      }
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to trigger MaxxERP account sync', 'error');
    } finally {
      setIsOrderSyncing(false);
    }
  };

  return (
    <>
      <button
        type="button"
        className={className}
        onClick={isMaxxEnabled ? handleOpenModal : undefined}
        disabled={!isMaxxEnabled}
        style={{
          padding: '0.35rem 0.75rem',
          height: '34px',
          boxSizing: 'border-box',
          fontSize: '0.8rem',
          fontWeight: 600,
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          color: !isMaxxEnabled ? '#94a3b8' : '#ffffff',
          background: !isMaxxEnabled ? '#e2e8f0' : 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
          border: 'none',
          borderRadius: '6px',
          boxShadow: !isMaxxEnabled ? 'none' : '0 1px 3px rgba(79, 70, 229, 0.25)',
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
            e.currentTarget.style.boxShadow = '0 3px 8px rgba(79, 70, 229, 0.35)';
          }
        }}
        onMouseLeave={(e) => {
          if (isMaxxEnabled) {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 1px 3px rgba(79, 70, 229, 0.25)';
          }
        }}
        title={!isMaxxEnabled ? 'MaxxERP integration is not enabled' : 'Sync Sales Orders from MaxxERP'}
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
        <span>{isOrderSyncing ? 'Syncing...' : labelToDisplay}</span>
      </button>

      {/* Modal */}
      {showModal && (
        <>
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(15, 23, 42, 0.4)',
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
              maxWidth: '500px',
              backgroundColor: '#ffffff',
              borderRadius: '16px',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
              border: '1px solid #e2e8f0',
              padding: '1.75rem',
              zIndex: 100001,
              fontFamily: 'Inter, system-ui, sans-serif',
              display: 'flex',
              flexDirection: 'column',
              gap: '1.25rem',
              textAlign: 'left',
            }}
          >
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div
                style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '10px',
                  background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#ffffff',
                  boxShadow: '0 4px 6px -1px rgba(79, 70, 229, 0.25)',
                  flexShrink: 0,
                }}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" />
                </svg>
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: '#0f172a' }}>
                  {target === 'quotations'
                    ? (isAccountMode ? 'Sync Account Enquiries' : 'Sync All Enquiries & Quotations')
                    : isAccountMode
                    ? 'Sync Account Sales Orders'
                    : activeTab === 'all_orders'
                    ? 'Sync All Sales Orders'
                    : activeTab === 'phone_org'
                    ? 'Sync Organisation from Maxx'
                    : 'Sync Orders from MaxxERP'}
                </h3>
                <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b', marginTop: '2px' }}>
                  {target === 'quotations'
                    ? (isAccountMode ? 'Synchronize enquiries and quotations for this account from MaxxERP' : 'Synchronize all customer enquiries, quotation lines, and status')
                    : isAccountMode
                    ? 'Synchronize sales orders and vouchers for this account from MaxxERP'
                    : activeTab === 'all_orders'
                    ? 'Synchronize all customer orders, line items, and voucher status'
                    : activeTab === 'phone_org'
                    ? 'Search MaxxERP by mobile number and sync directly into GeeksmanOS'
                    : 'Select a sync action from MaxxERP'}
                </p>
              </div>
            </div>

            {/* Mode Switch Tabs (if not locked to a specific account) */}
            {!isAccountMode && mode === 'auto' && (
              <div style={{ display: 'flex', borderBottom: '1px solid #e2e8f0', gap: '1rem' }}>
                <button
                  type="button"
                  onClick={() => setActiveTab('all_orders')}
                  style={{
                    padding: '0.5rem 0.25rem',
                    border: 'none',
                    borderBottom: activeTab === 'all_orders' ? '2px solid #4f46e5' : '2px solid transparent',
                    backgroundColor: 'transparent',
                    color: activeTab === 'all_orders' ? '#4f46e5' : '#64748b',
                    fontWeight: activeTab === 'all_orders' ? 700 : 500,
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                  }}
                >
                  {target === 'quotations' ? 'All Enquiries Sync' : 'All Orders Sync'}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('account_order')}
                  style={{
                    padding: '0.5rem 0.25rem',
                    border: 'none',
                    borderBottom: activeTab === 'account_order' ? '2px solid #4f46e5' : '2px solid transparent',
                    backgroundColor: 'transparent',
                    color: activeTab === 'account_order' ? '#4f46e5' : '#64748b',
                    fontWeight: activeTab === 'account_order' ? 700 : 500,
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                  }}
                >
                  Account / Customer Sync
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('phone_org')}
                  style={{
                    padding: '0.5rem 0.25rem',
                    border: 'none',
                    borderBottom: activeTab === 'phone_org' ? '2px solid #4f46e5' : '2px solid transparent',
                    backgroundColor: 'transparent',
                    color: activeTab === 'phone_org' ? '#4f46e5' : '#64748b',
                    fontWeight: activeTab === 'phone_org' ? 700 : 500,
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                  }}
                >
                  Organisation (Phone)
                </button>
              </div>
            )}

            {/* TAB 1: ALL ORDERS / ENQUIRIES SYNC */}
            {activeTab === 'all_orders' && !isAccountMode && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div
                  onClick={() => setForceSync(!forceSync)}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '0.75rem',
                    padding: '0.85rem 1rem',
                    borderRadius: '10px',
                    backgroundColor: forceSync ? '#eef2ff' : '#f8fafc',
                    border: `1px solid ${forceSync ? '#c7d2fe' : '#e2e8f0'}`,
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={forceSync}
                    onChange={(e) => setForceSync(e.target.checked)}
                    style={{ marginTop: '3px', cursor: 'pointer', width: '16px', height: '16px', accentColor: '#4f46e5' }}
                  />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    <span style={{ fontSize: '0.88rem', fontWeight: 600, color: forceSync ? '#3730a3' : '#1e293b' }}>
                      Force Sync ({target === 'quotations' ? 'All Enquiries' : 'All Orders'})
                    </span>
                    <span style={{ fontSize: '0.78rem', color: '#64748b', lineHeight: 1.4 }}>
                      {target === 'quotations'
                        ? 'Re-evaluates and pulls all pending/updated sales quotations and customer enquiries across all accounts from MaxxERP.'
                        : 'Re-evaluates and pulls all pending/updated sales orders across all accounts from MaxxERP.'}
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', borderTop: '1px solid #f1f5f9', paddingTop: '0.75rem' }}>
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    style={{
                      padding: '0.55rem 1.1rem',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      backgroundColor: '#ffffff',
                      color: '#475569',
                      fontSize: '0.85rem',
                      fontWeight: 500,
                      cursor: 'pointer',
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSyncAllOrders}
                    disabled={isOrderSyncing}
                    style={{
                      padding: '0.55rem 1.25rem',
                      borderRadius: '8px',
                      border: 'none',
                      backgroundColor: isOrderSyncing ? '#94a3b8' : '#4f46e5',
                      color: '#ffffff',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      cursor: isOrderSyncing ? 'not-allowed' : 'pointer',
                      boxShadow: '0 2px 6px rgba(79, 70, 229, 0.25)',
                    }}
                  >
                    {isOrderSyncing
                      ? 'Syncing...'
                      : target === 'quotations'
                      ? 'Sync All Enquiries Now'
                      : 'Sync All Orders Now'}
                  </button>
                </div>
              </div>
            )}

            {/* TAB 2: ACCOUNT ORDERS / ENQUIRIES SYNC */}
            {activeTab === 'account_order' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {!isAccountMode && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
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
                              color: '#4f46e5',
                              fontSize: '0.75rem',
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
                      />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                      <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155' }}>
                        Account ID / Code
                      </label>
                      <input
                        type="text"
                        value={customAccountId}
                        onChange={(e) => setCustomAccountId(e.target.value)}
                        placeholder="e.g. 1025 or CUST-001"
                        style={{
                          padding: '0.6rem 0.85rem',
                          fontSize: '0.9rem',
                          borderRadius: '8px',
                          border: '1px solid #cbd5e1',
                          outline: 'none',
                        }}
                      />
                      <span style={{ fontSize: '0.72rem', color: '#64748b' }}>
                        Auto-populated from selected organisation or entered manually.
                      </span>
                    </div>
                  </div>
                )}

                <div
                  onClick={() => setForceSync(!forceSync)}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '0.75rem',
                    padding: '0.85rem 1rem',
                    borderRadius: '10px',
                    backgroundColor: forceSync ? '#eef2ff' : '#f8fafc',
                    border: `1px solid ${forceSync ? '#c7d2fe' : '#e2e8f0'}`,
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={forceSync}
                    onChange={(e) => setForceSync(e.target.checked)}
                    style={{ marginTop: '3px', cursor: 'pointer', width: '16px', height: '16px', accentColor: '#4f46e5' }}
                  />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    <span style={{ fontSize: '0.88rem', fontWeight: 600, color: forceSync ? '#3730a3' : '#1e293b' }}>
                      Force Sync (Ignore Cache)
                    </span>
                    <span style={{ fontSize: '0.78rem', color: '#64748b', lineHeight: 1.4 }}>
                      Re-fetches and synchronizes all {target === 'quotations' ? 'enquiries' : 'orders'} for this specific account from MaxxERP.
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', borderTop: '1px solid #f1f5f9', paddingTop: '0.75rem' }}>
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    style={{
                      padding: '0.55rem 1.1rem',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      backgroundColor: '#ffffff',
                      color: '#475569',
                      fontSize: '0.85rem',
                      fontWeight: 500,
                      cursor: 'pointer',
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmAccountOrderSync}
                    disabled={isOrderSyncing || (!isAccountMode && !customAccountId.trim())}
                    style={{
                      padding: '0.55rem 1.25rem',
                      borderRadius: '8px',
                      border: 'none',
                      backgroundColor: isOrderSyncing || (!isAccountMode && !customAccountId.trim()) ? '#94a3b8' : '#4f46e5',
                      color: '#ffffff',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      cursor: isOrderSyncing ? 'not-allowed' : 'pointer',
                      boxShadow: '0 2px 6px rgba(79, 70, 229, 0.25)',
                    }}
                  >
                    {isOrderSyncing
                      ? 'Syncing...'
                      : target === 'quotations'
                      ? 'Proceed & Sync Enquiries'
                      : 'Proceed & Sync Orders'}
                  </button>
                </div>
              </div>
            )}

            {/* TAB 3: PHONE ORGANISATION SYNC */}
            {activeTab === 'phone_org' && (
              <div 
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    if (!phoneSyncing && searchMobile.trim()) {
                      handleSearchByMobile();
                    }
                  }
                }} 
                style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155' }}>
                    Customer / Vendor Mobile Number
                  </label>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <input
                      type="tel"
                      value={searchMobile}
                      onChange={(e) => setSearchMobile(e.target.value)}
                      placeholder="e.g. 9991960959"
                      autoFocus
                      disabled={phoneSyncing}
                      style={{
                        flex: 1,
                        padding: '0.6rem 0.85rem',
                        fontSize: '0.9rem',
                        borderRadius: '8px',
                        border: '1px solid #cbd5e1',
                        outline: 'none',
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => handleSearchByMobile()}
                      disabled={phoneSyncing || !searchMobile.trim()}
                      style={{
                        padding: '0.6rem 1.1rem',
                        backgroundColor: phoneSyncing || !searchMobile.trim() ? '#94a3b8' : '#4f46e5',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '8px',
                        fontSize: '0.85rem',
                        fontWeight: 600,
                        cursor: phoneSyncing || !searchMobile.trim() ? 'not-allowed' : 'pointer',
                        whiteSpace: 'nowrap',
                        boxShadow: '0 2px 6px rgba(79, 70, 229, 0.25)',
                      }}
                    >
                      {phoneSyncing ? 'Searching...' : 'Search & Sync'}
                    </button>
                  </div>
                  <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                    Fetches account details, addresses, and contacts from MaxxERP and creates/syncs into GeeksmanOS.
                  </span>
                </div>

                {phoneSyncError && (
                  <div
                    style={{
                      padding: '0.75rem 1rem',
                      borderRadius: '8px',
                      backgroundColor: '#fef2f2',
                      border: '1px solid #fecaca',
                      color: '#b91c1c',
                      fontSize: '0.82rem',
                    }}
                  >
                    ⚠️ {phoneSyncError}
                  </div>
                )}

                {syncedOrg && (
                  <div
                    style={{
                      padding: '0.75rem 1rem',
                      borderRadius: '8px',
                      backgroundColor: '#f0fdf4',
                      border: '1px solid #bbf7d0',
                      color: '#15803d',
                      fontSize: '0.85rem',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px',
                    }}
                  >
                    <div style={{ fontWeight: 700 }}>
                      ✓ Successfully Synced Organisation:
                    </div>
                    <div style={{ fontSize: '0.9rem', color: '#0f172a', fontWeight: 600 }}>
                      {syncedOrg.name} ({syncedOrg.code || 'Synced'})
                    </div>
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid #f1f5f9', paddingTop: '0.75rem' }}>
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false);
                      setSyncedOrg(null);
                      setPhoneSyncError(null);
                    }}
                    style={{
                      padding: '0.5rem 1rem',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      backgroundColor: '#ffffff',
                      color: '#475569',
                      fontSize: '0.85rem',
                      fontWeight: 500,
                      cursor: 'pointer',
                    }}
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </>
  );
};

/**
 * Explicit button for syncing all sales orders across all accounts from MaxxERP.
 */
export const MaxxAllOrdersSyncButton: React.FC<Omit<MaxxSyncButtonProps, 'mode'>> = (props) => {
  return <MaxxSyncButton {...props} mode="all_orders" buttonLabel={props.buttonLabel || 'Sync All Orders'} />;
};

/**
 * Alias for MaxxAllOrdersSyncButton.
 */
export const MaxxOrderSyncButton = MaxxAllOrdersSyncButton;

/**
 * Explicit button for syncing sales orders for a specific customer account from MaxxERP.
 */
export const MaxxAccountOrderSyncButton: React.FC<Omit<MaxxSyncButtonProps, 'mode'>> = (props) => {
  return <MaxxSyncButton {...props} mode="account_order" buttonLabel={props.buttonLabel || 'Sync Account Orders'} />;
};

/**
 * Explicit button for searching and syncing customer/vendor organisation by mobile number.
 */
export const MaxxOrganisationSyncButton: React.FC<Omit<MaxxSyncButtonProps, 'mode'>> = (props) => {
  return <MaxxSyncButton {...props} mode="phone_org" buttonLabel={props.buttonLabel || 'Sync Organisation (Maxx)'} />;
};
