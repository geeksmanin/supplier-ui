import React from 'react';
import { Select, RefreshIcon, WrongIcon } from '@geeksman/core-ui';
import type { DatePreset } from '../hooks/useMaxxTicketSync';
import type { MaxxTicketSyncModalProps } from './MaxxTicketSyncModal';

export const MaxxTicketSyncModalMobile: React.FC<MaxxTicketSyncModalProps> = ({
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
}) => (
  <>
    <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.45)', backdropFilter: 'blur(4px)', zIndex: 100000 }} onClick={() => setShowModal(false)} />
    <div
      style={{
        position: 'fixed',
        left: 0,
        right: 0,
        bottom: 0,
        maxHeight: '90vh',
        backgroundColor: '#ffffff',
        borderTopLeftRadius: '20px',
        borderTopRightRadius: '20px',
        boxShadow: '0 -12px 32px rgba(0, 0, 0, 0.25)',
        zIndex: 100001,
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
    >
      <div style={{ padding: '1rem 1.15rem', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#f8fafc' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: '#e0f2fe', color: '#0284c7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <RefreshIcon size={18} strokeWidth={2.2} />
          </div>
          <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>
            {isEnquiry ? 'Fetch Maxx Enquiries' : 'Sync Maxx Tickets'}
          </h3>
        </div>
        <button type="button" onClick={() => setShowModal(false)} style={{ border: 'none', background: 'transparent', color: '#94a3b8', cursor: 'pointer', padding: '4px' }}>
          <WrongIcon size={20} />
        </button>
      </div>

      <div style={{ display: 'flex', borderBottom: '1px solid #e2e8f0', backgroundColor: '#ffffff', padding: '0 0.75rem', gap: '0.25rem' }}>
        {[
          { id: 'all_tickets', label: 'Date Range' },
          { id: 'account_tickets', label: 'By Account' },
          { id: 'single_voucher', label: 'Voucher' },
        ].map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
              style={{
                flex: 1,
                padding: '0.7rem 0.25rem',
                fontSize: '0.8rem',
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

      <div style={{ padding: '1rem 1.15rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        {activeTab === 'all_tickets' && (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.5rem', marginBottom: '0.85rem' }}>
              {[
                { id: '1_day', label: 'Last 1 Day' },
                { id: '2_days', label: 'Last 2 Days' },
                { id: '1_week', label: 'Last 7 Days' },
                { id: '1_month', label: 'Last 30 Days' },
                { id: 'financial_year', label: 'Financial Year' },
                { id: 'custom', label: 'Custom Range' },
              ].map((item) => {
                const isSelected = datePreset === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setDatePreset(item.id as DatePreset)}
                    style={{
                      padding: '0.55rem 0.4rem',
                      fontSize: '0.78rem',
                      fontWeight: isSelected ? 700 : 500,
                      color: isSelected ? '#0284c7' : '#475569',
                      backgroundColor: isSelected ? '#f0f9ff' : '#ffffff',
                      border: isSelected ? '1.5px solid #0284c7' : '1px solid #e2e8f0',
                      borderRadius: '8px',
                      cursor: 'pointer',
                    }}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            {datePreset === 'custom' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBottom: '0.85rem' }}>
                <input type="date" value={customFromDate} onChange={(e) => setCustomFromDate(e.target.value)} style={{ width: '100%', padding: '0.5rem', fontSize: '0.82rem', border: '1px solid #cbd5e1', borderRadius: '6px' }} />
                <input type="date" value={customToDate} onChange={(e) => setCustomToDate(e.target.value)} style={{ width: '100%', padding: '0.5rem', fontSize: '0.82rem', border: '1px solid #cbd5e1', borderRadius: '6px' }} />
              </div>
            )}

            <div style={{ padding: '0.55rem 0.75rem', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '0.75rem', color: '#475569', display: 'flex', justifyContent: 'space-between' }}>
              <span>Range:</span>
              <strong style={{ color: '#0369a1' }}>{previewFrom} ➔ {previewTo}</strong>
            </div>
          </div>
        )}

        {activeTab === 'account_tickets' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <Select options={orgSelectOptions} value={selectedOrgId} onChange={handleSelectOrganisation} placeholder="Select organisation..." disabled={Boolean(accountId)} />
            <input
              type="number"
              placeholder="Maxx Account ID (e.g. 24722)"
              value={accountId ? String(accountId) : customAccountId}
              disabled={Boolean(accountId)}
              onChange={(e) => {
                setSelectedOrgId('');
                setCustomAccountId(e.target.value);
              }}
              style={{ width: '100%', padding: '0.6rem 0.75rem', fontSize: '0.85rem', border: '1px solid #cbd5e1', borderRadius: '8px', boxSizing: 'border-box' }}
            />
          </div>
        )}

        {activeTab === 'single_voucher' && (
          <input
            type="number"
            placeholder="Enter Voucher ID (e.g. 98702000)"
            value={customVouId}
            onChange={(e) => setCustomVouId(e.target.value)}
            style={{ width: '100%', padding: '0.6rem 0.75rem', fontSize: '0.85rem', border: '1px solid #cbd5e1', borderRadius: '8px', boxSizing: 'border-box' }}
          />
        )}

        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', fontWeight: 600, color: '#334155' }}>
          <input type="checkbox" checked={forceUpdate} onChange={(e) => setForceUpdate(e.target.checked)} />
          <span>Force Update</span>
        </label>
      </div>

      <div style={{ padding: '0.85rem 1.15rem', borderTop: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        <button
          type="button"
          onClick={activeTab === 'all_tickets' ? handleSyncAllTickets : activeTab === 'account_tickets' ? handleSyncAccountTickets : handleSyncSingleVoucher}
          disabled={isSyncing}
          style={{ width: '100%', padding: '0.7rem 1rem', fontSize: '0.88rem', fontWeight: 700, color: '#ffffff', backgroundColor: isSyncing ? '#94a3b8' : '#0284c7', border: 'none', borderRadius: '10px', cursor: 'pointer' }}
        >
          {isSyncing ? 'Dispatching Sync' : forceUpdate ? (isEnquiry ? 'Force Sync Enquiries' : 'Force Sync Tickets') : (isEnquiry ? 'Start Enquiry Sync' : 'Start Ticket Sync')}
        </button>
      </div>
    </div>
  </>
);
