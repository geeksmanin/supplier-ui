import React from 'react';
import { Select, RefreshIcon, SpinnerIcon } from '@geeksman/core-ui';
import type { MaxxSyncModalViewProps } from './MaxxSyncModalDialog';
import { maxxModalStyles as s } from './MaxxSyncModalDialog.styles';

export const MaxxSyncModalDialogDesktop: React.FC<MaxxSyncModalViewProps> = ({
  onClose,
  mode,
  target,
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
  phoneSyncError,
  setPhoneSyncError,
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
}) => (
  <>
    <div style={s.backdrop} onClick={onClose} />
    <div style={s.dialog}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <div style={s.headerIcon}>
          <RefreshIcon size={22} strokeWidth={2.5} />
        </div>
        <div>
          <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: '#0f172a' }}>
            {target === 'quotations'
              ? isAccountMode ? 'Sync Account Enquiries' : 'Sync All Enquiries & Quotations'
              : isAccountMode
              ? 'Sync Account Sales Orders'
              : activeTab === 'all_orders'
              ? 'Sync All Sales Orders'
              : activeTab === 'phone_org'
              ? 'Sync Organisation from Maxx'
              : 'Sync Orders from MaxxERP'}
          </h3>
          <p style={{ margin: '2px 0 0', fontSize: '0.8rem', color: '#64748b' }}>
            {target === 'quotations'
              ? isAccountMode ? 'Synchronize enquiries and quotations for this account' : 'Synchronize all customer enquiries and quotation lines'
              : isAccountMode
              ? 'Synchronize sales orders and vouchers for this account'
              : activeTab === 'all_orders'
              ? 'Synchronize all customer orders, line items, and voucher status'
              : 'Search MaxxERP by mobile number and sync directly into GeeksmanOS'}
          </p>
        </div>
      </div>

      {!isAccountMode && mode === 'auto' && (
        <div style={s.tabRow}>
          <button type="button" onClick={() => setActiveTab('all_orders')} style={s.tabBtn(activeTab === 'all_orders')}>
            {target === 'quotations' ? 'All Enquiries Sync' : 'All Orders Sync'}
          </button>
          <button type="button" onClick={() => setActiveTab('account_order')} style={s.tabBtn(activeTab === 'account_order')}>
            Account / Customer Sync
          </button>
          <button type="button" onClick={() => setActiveTab('phone_org')} style={s.tabBtn(activeTab === 'phone_org')}>
            Organisation (Phone)
          </button>
        </div>
      )}

      {activeTab === 'all_orders' && !isAccountMode && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div onClick={() => setForceSync(!forceSync)} style={s.forceBox(forceSync)}>
            <input type="checkbox" checked={forceSync} onChange={(e) => setForceSync(e.target.checked)} style={{ marginTop: '3px', width: '16px', height: '16px' }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <span style={{ fontSize: '0.88rem', fontWeight: 600, color: forceSync ? '#3730a3' : '#1e293b' }}>
                Force Sync ({target === 'quotations' ? 'All Enquiries' : 'All Orders'})
              </span>
              <span style={{ fontSize: '0.78rem', color: '#64748b', lineHeight: 1.4 }}>
                Re-evaluates and pulls all pending/updated records across all accounts from MaxxERP.
              </span>
            </div>
          </div>

          <div style={s.footerRow}>
            <button type="button" onClick={onClose} style={s.cancelBtn}>Cancel</button>
            <button type="button" onClick={handleSyncAllOrders} disabled={isOrderSyncing} style={s.primaryBtn(isOrderSyncing)}>
              {isOrderSyncing ? <SpinnerIcon size={14} /> : target === 'quotations' ? 'Sync All Enquiries Now' : 'Sync All Orders Now'}
            </button>
          </div>
        </div>
      )}

      {activeTab === 'account_order' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {!isAccountMode && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155' }}>Select Organisation</label>
                  {selectedOrgId && (
                    <button type="button" onClick={() => { setSelectedOrgId(''); setCustomAccountId(''); }} style={{ background: 'none', border: 'none', color: '#4f46e5', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer', padding: 0 }}>
                      Clear selection
                    </button>
                  )}
                </div>
                <Select options={orgSelectOptions} value={selectedOrgId} onChange={handleSelectOrganisation} placeholder="Search and select organisation..." />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155' }}>Account ID / Code</label>
                <input type="text" value={customAccountId} onChange={(e) => setCustomAccountId(e.target.value)} placeholder="e.g. 1025 or CUST-001" style={s.input} />
              </div>
            </div>
          )}

          <div onClick={() => setForceSync(!forceSync)} style={s.forceBox(forceSync)}>
            <input type="checkbox" checked={forceSync} onChange={(e) => setForceSync(e.target.checked)} style={{ marginTop: '3px', width: '16px', height: '16px' }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <span style={{ fontSize: '0.88rem', fontWeight: 600, color: forceSync ? '#3730a3' : '#1e293b' }}>Force Sync (Ignore Cache)</span>
              <span style={{ fontSize: '0.78rem', color: '#64748b' }}>Re-fetches all {target === 'quotations' ? 'enquiries' : 'orders'} for this account.</span>
            </div>
          </div>

          <div style={s.footerRow}>
            <button type="button" onClick={onClose} style={s.cancelBtn}>Cancel</button>
            <button
              type="button"
              onClick={handleConfirmAccountOrderSync}
              disabled={isOrderSyncing || (!isAccountMode && !customAccountId.trim())}
              style={s.primaryBtn(isOrderSyncing || (!isAccountMode && !customAccountId.trim()))}
            >
              {isOrderSyncing ? <SpinnerIcon size={14} /> : target === 'quotations' ? 'Proceed & Sync Enquiries' : 'Proceed & Sync Orders'}
            </button>
          </div>
        </div>
      )}

      {activeTab === 'phone_org' && (
        <div
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              if (!phoneSyncing && searchMobile.trim()) handleSearchByMobile();
            }
          }}
          style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155' }}>Customer / Vendor Mobile Number</label>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input type="tel" value={searchMobile} onChange={(e) => setSearchMobile(e.target.value)} placeholder="e.g. 9991960959" autoFocus disabled={phoneSyncing} style={{ ...s.input, flex: 1 }} />
              <button type="button" onClick={() => handleSearchByMobile()} disabled={phoneSyncing || !searchMobile.trim()} style={s.primaryBtn(phoneSyncing || !searchMobile.trim())}>
                {phoneSyncing ? <SpinnerIcon size={14} /> : 'Search & Sync'}
              </button>
            </div>
          </div>

          {phoneSyncError && <div style={s.errorAlert}>⚠️ {phoneSyncError}</div>}
          {syncedOrg && (
            <div style={s.successBanner}>
              <div style={{ fontWeight: 700 }}>✓ Successfully Synced Organisation:</div>
              <div style={{ fontSize: '0.9rem', color: '#0f172a', fontWeight: 600 }}>{syncedOrg.name} ({syncedOrg.code || 'Synced'})</div>
            </div>
          )}

          <div style={s.footerRow}>
            <button type="button" onClick={() => { onClose(); setSyncedOrg(null); setPhoneSyncError(null); }} style={s.cancelBtn}>Close</button>
          </div>
        </div>
      )}
    </div>
  </>
);
