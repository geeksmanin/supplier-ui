import React from 'react';
import { SpinnerIcon } from '@geeksman/core-ui';
import { maxxStyles } from './MaxxSyncButton.styles';

export interface MaxxSyncPhoneTabProps {
  searchMobile: string;
  setSearchMobile: (v: string) => void;
  phoneSyncing: boolean;
  phoneSyncError: string | null;
  syncedOrg: any | null;
  handleSearchByMobile: () => void;
  onClose: () => void;
}

export const MaxxSyncPhoneTab: React.FC<MaxxSyncPhoneTabProps> = ({
  searchMobile,
  setSearchMobile,
  phoneSyncing,
  phoneSyncError,
  syncedOrg,
  handleSearchByMobile,
  onClose,
}) => (
  <div
    onKeyDown={(e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        if (!phoneSyncing && searchMobile.trim()) handleSearchByMobile();
      }
    }}
    style={maxxStyles.phoneTabBody}
  >
    <div style={maxxStyles.phoneInputWrapper}>
      <label style={maxxStyles.phoneLabel}>Customer / Vendor Mobile Number</label>
      <div style={maxxStyles.phoneRow}>
        <input
          type="tel"
          value={searchMobile}
          onChange={(e) => setSearchMobile(e.target.value)}
          placeholder="e.g. 9991960959"
          autoFocus
          disabled={phoneSyncing}
          style={maxxStyles.phoneInput}
        />
        <button
          type="button"
          onClick={() => handleSearchByMobile()}
          disabled={phoneSyncing || !searchMobile.trim()}
          style={maxxStyles.searchBtn(phoneSyncing || !searchMobile.trim())}
        >
          {phoneSyncing ? <SpinnerIcon size={14} /> : 'Search & Sync'}
        </button>
      </div>
      <span style={maxxStyles.phoneHint}>
        Fetches account details, addresses, and contacts directly from MaxxERP and creates/syncs into GeeksmanOS.
      </span>
    </div>

    {phoneSyncError && <div style={maxxStyles.errorAlert}>⚠️ {phoneSyncError}</div>}

    {syncedOrg && (
      <div style={maxxStyles.syncedOrgBanner}>
        <div style={{ fontWeight: 700 }}>✓ Successfully Synced Organisation:</div>
        <div style={{ fontSize: '0.9rem', color: '#0f172a', fontWeight: 600 }}>
          {syncedOrg.name} ({syncedOrg.code || 'Synced'})
        </div>
      </div>
    )}

    <div style={maxxStyles.footerRow}>
      <button type="button" onClick={onClose} style={maxxStyles.closePhoneBtn}>
        Close
      </button>
    </div>
  </div>
);
