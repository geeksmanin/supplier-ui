import React from 'react';
import { Select, RefreshIcon, WrongIcon } from '@geeksman/core-ui';
import type { DatePreset } from '../hooks/useMaxxTicketSync';
import type { MaxxTicketSyncModalProps } from './MaxxTicketSyncModal';

export const MaxxTicketSyncModalDesktop: React.FC<MaxxTicketSyncModalProps> = ({
  setShowModal,
  isEnquiry,
  activeTab,
  setActiveTab,
  datePreset,
  setDatePreset,
  customFromDate,
  setCustomFromDate,
  customToDate,
  setCustomToDate,
  previewFrom,
  previewTo,
  orgSelectOptions,
  orgList,
  selectedOrgId,
  setSelectedOrgId,
  customAccountId,
  setCustomAccountId,
  customVouId,
  setCustomVouId,
  forceUpdate,
  setForceUpdate,
  isSyncing,
  accountId,
  handleSelectOrganisation,
  handleSyncAllTickets,
  handleSyncAccountTickets,
  handleSyncSingleVoucher,
}) => {
  const selectedOrg = selectedOrgId ? orgList.find((o: any) => String(o.id) === selectedOrgId) : null;
  const selectedOrgCode = selectedOrg?.code || selectedOrg?.organisation_code || selectedOrg?.internal_code;

  return (
    <>
      <div
        style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.45)', backdropFilter: 'blur(4px)', zIndex: 100000 }}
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
        <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#f8fafc' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '10px', backgroundColor: '#e0f2fe', color: '#0284c7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <RefreshIcon size={20} strokeWidth={2.2} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: '#0f172a' }}>
                {isEnquiry ? 'Fetch Maxx Enquiries' : 'Sync Maxx Tickets'}
              </h3>
              <p style={{ margin: '2px 0 0 0', fontSize: '0.78rem', color: '#64748b' }}>
                {isEnquiry ? 'Synchronize customer enquiries and quotations from MaxxERP' : 'Synchronize customer support discussions from MaxxERP'}
              </p>
            </div>
          </div>
          <button type="button" onClick={() => setShowModal(false)} style={{ border: 'none', background: 'transparent', color: '#94a3b8', cursor: 'pointer', padding: '4px', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <WrongIcon size={20} />
          </button>
        </div>

        <div style={{ display: 'flex', borderBottom: '1px solid #e2e8f0', backgroundColor: '#ffffff', padding: '0 1rem', gap: '0.5rem' }}>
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
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div style={{ padding: '1.25rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {activeTab === 'all_tickets' && (
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#334155', marginBottom: '0.5rem' }}>Select Time Period</label>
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
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#64748b', marginBottom: '0.25rem' }}>From Date</label>
                    <input type="date" value={customFromDate} onChange={(e) => setCustomFromDate(e.target.value)} style={{ width: '100%', padding: '0.5rem', fontSize: '0.82rem', border: '1px solid #cbd5e1', borderRadius: '6px', boxSizing: 'border-box' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#64748b', marginBottom: '0.25rem' }}>To Date</label>
                    <input type="date" value={customToDate} onChange={(e) => setCustomToDate(e.target.value)} style={{ width: '100%', padding: '0.5rem', fontSize: '0.82rem', border: '1px solid #cbd5e1', borderRadius: '6px', boxSizing: 'border-box' }} />
                  </div>
                </div>
              )}

              <div style={{ padding: '0.6rem 0.85rem', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '0.78rem', color: '#475569', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span>Target Date Range:</span>
                <strong style={{ color: '#0369a1' }}>{previewFrom} ➔ {previewTo}</strong>
              </div>
            </div>
          )}

          {activeTab === 'account_tickets' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155' }}>Select Organisation / Customer Account</label>
                  {selectedOrgId && (
                    <button type="button" onClick={() => { setSelectedOrgId(''); setCustomAccountId(''); }} style={{ background: 'none', border: 'none', color: '#0284c7', fontSize: '0.72rem', fontWeight: 600, cursor: 'pointer', padding: 0 }}>
                      Clear selection
                    </button>
                  )}
                </div>
                <Select options={orgSelectOptions} value={selectedOrgId} onChange={handleSelectOrganisation} placeholder="Search and select organisation..." disabled={Boolean(accountId)} />
              </div>

              {selectedOrg && (
                <div style={{ backgroundColor: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '8px', padding: '0.6rem 0.8rem', fontSize: '0.78rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <strong style={{ color: '#0369a1', display: 'block' }}>{selectedOrg.name}</strong>
                    <span style={{ color: '#64748b', fontSize: '0.72rem' }}>
                      {selectedOrg.phone ? `📞 ${selectedOrg.phone}` : selectedOrg.email ? `✉️ ${selectedOrg.email}` : 'Linked Contact'}
                    </span>
                  </div>
                  {selectedOrgCode && (
                    <span style={{ backgroundColor: '#0284c7', color: '#ffffff', fontWeight: 700, fontSize: '0.72rem', padding: '0.2rem 0.5rem', borderRadius: '6px' }}>
                      Account #{selectedOrgCode}
                    </span>
                  )}
                </div>
              )}

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#334155', marginBottom: '0.4rem' }}>Maxx Account ID</label>
                <input
                  type="number"
                  placeholder="e.g. 24722"
                  value={accountId ? String(accountId) : customAccountId}
                  disabled={Boolean(accountId)}
                  onChange={(e) => setCustomAccountId(e.target.value)}
                  style={{ width: '100%', padding: '0.6rem 0.75rem', fontSize: '0.85rem', border: '1px solid #cbd5e1', borderRadius: '8px', backgroundColor: accountId ? '#f8fafc' : '#ffffff', boxSizing: 'border-box' }}
                />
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
                style={{ width: '100%', padding: '0.6rem 0.75rem', fontSize: '0.85rem', border: '1px solid #cbd5e1', borderRadius: '8px', boxSizing: 'border-box' }}
              />
            </div>
          )}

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
              marginTop: '0.25rem',
            }}
            onClick={() => setForceUpdate(!forceUpdate)}
          >
            <input type="checkbox" id="force-ticket-sync" checked={forceUpdate} onChange={(e) => setForceUpdate(e.target.checked)} style={{ marginTop: '2px', cursor: 'pointer', accentColor: '#0284c7', width: '16px', height: '16px' }} onClick={(e) => e.stopPropagation()} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <label htmlFor="force-ticket-sync" style={{ fontSize: '0.8rem', fontWeight: 700, color: forceUpdate ? '#0369a1' : '#334155', cursor: 'pointer' }}>Force Update</label>
              <span style={{ fontSize: '0.73rem', color: '#64748b', lineHeight: 1.35 }}>
                {isEnquiry
                  ? 'Re-fetches all enquiries even if already cached and updates quotation & ticket details if changed in MaxxERP.'
                  : 'Re-fetches all tickets even if already cached and updates ticket details (date, payment status) if changed in MaxxERP.'}
              </span>
            </div>
          </div>
        </div>

        <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid #e2e8f0', backgroundColor: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.75rem' }}>
          <button type="button" onClick={() => setShowModal(false)} disabled={isSyncing} style={{ padding: '0.5rem 1rem', fontSize: '0.82rem', fontWeight: 600, color: '#475569', backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '6px', cursor: 'pointer' }}>
            Cancel
          </button>
          <button
            type="button"
            onClick={activeTab === 'all_tickets' ? handleSyncAllTickets : activeTab === 'account_tickets' ? handleSyncAccountTickets : handleSyncSingleVoucher}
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
              ? 'Dispatching Sync'
              : forceUpdate
              ? isEnquiry ? 'Force Sync Enquiries' : 'Force Sync Tickets'
              : isEnquiry ? 'Start Enquiry Sync' : 'Start Ticket Sync'}
          </button>
        </div>
      </div>
    </>
  );
};
