import React from 'react';
import { Select, RefreshIcon, SpinnerIcon } from '@geeksman/core-ui';
import type { MaxxSyncModalViewProps } from './MaxxSyncModalDialog';
import { maxxModalStyles as s } from './MaxxSyncModalDialog.styles';

export const MaxxSyncModalDialogMobile: React.FC<MaxxSyncModalViewProps> = ({
  onClose,
  mode,
  target,
  isAccountMode,
  activeTab,
  setActiveTab,
  searchMobile,
  setSearchMobile,
  selectedOrgId,
  customAccountId,
  setCustomAccountId,
  phoneSyncing,
  phoneSyncError,
  syncedOrg,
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
    <div style={s.mobileSheet}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <div style={s.headerIcon}>
          <RefreshIcon size={20} strokeWidth={2.5} />
        </div>
        <div>
          <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: '#0f172a' }}>
            {target === 'quotations' ? 'Sync Enquiries' : 'Sync Sales Orders'}
          </h3>
          <p style={{ margin: '2px 0 0', fontSize: '0.75rem', color: '#64748b' }}>MaxxERP Synchronization</p>
        </div>
      </div>

      {!isAccountMode && mode === 'auto' && (
        <div style={s.tabRow}>
          <button type="button" onClick={() => setActiveTab('all_orders')} style={s.tabBtn(activeTab === 'all_orders')}>All</button>
          <button type="button" onClick={() => setActiveTab('account_order')} style={s.tabBtn(activeTab === 'account_order')}>Account</button>
          <button type="button" onClick={() => setActiveTab('phone_org')} style={s.tabBtn(activeTab === 'phone_org')}>Phone</button>
        </div>
      )}

      {activeTab === 'all_orders' && !isAccountMode && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div onClick={() => setForceSync(!forceSync)} style={s.forceBox(forceSync)}>
            <input type="checkbox" checked={forceSync} onChange={(e) => setForceSync(e.target.checked)} />
            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Force Sync All</span>
          </div>
          <button type="button" onClick={handleSyncAllOrders} disabled={isOrderSyncing} style={{ ...s.primaryBtn(isOrderSyncing), width: '100%', justifyContent: 'center' }}>
            {isOrderSyncing ? <SpinnerIcon size={14} /> : target === 'quotations' ? 'Sync All Enquiries' : 'Sync All Orders'}
          </button>
        </div>
      )}

      {activeTab === 'account_order' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {!isAccountMode && (
            <>
              <Select options={orgSelectOptions} value={selectedOrgId} onChange={handleSelectOrganisation} placeholder="Select organisation..." />
              <input type="text" value={customAccountId} onChange={(e) => setCustomAccountId(e.target.value)} placeholder="Account ID / Code" style={s.input} />
            </>
          )}
          <button
            type="button"
            onClick={handleConfirmAccountOrderSync}
            disabled={isOrderSyncing || (!isAccountMode && !customAccountId.trim())}
            style={{ ...s.primaryBtn(isOrderSyncing || (!isAccountMode && !customAccountId.trim())), width: '100%', justifyContent: 'center' }}
          >
            {isOrderSyncing ? <SpinnerIcon size={14} /> : 'Sync Account'}
          </button>
        </div>
      )}

      {activeTab === 'phone_org' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <input type="tel" value={searchMobile} onChange={(e) => setSearchMobile(e.target.value)} placeholder="Mobile number..." disabled={phoneSyncing} style={s.input} />
          <button type="button" onClick={() => handleSearchByMobile()} disabled={phoneSyncing || !searchMobile.trim()} style={{ ...s.primaryBtn(phoneSyncing || !searchMobile.trim()), width: '100%', justifyContent: 'center' }}>
            {phoneSyncing ? <SpinnerIcon size={14} /> : 'Search & Sync'}
          </button>
          {phoneSyncError && <div style={s.errorAlert}>⚠️ {phoneSyncError}</div>}
          {syncedOrg && <div style={s.successBanner}>✓ Synced: {syncedOrg.name}</div>}
        </div>
      )}
    </div>
  </>
);
