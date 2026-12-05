import React from 'react';
import { User, Save, RotateCcw, RefreshCw } from 'lucide-react';
import { ImageUpload, ConfirmModal, resolveMediaUrl } from '@geeksman/core-ui';
import { BankAccountSectionMobile } from '../../common/BankAccountSection';
import { CustomerSelfProfileTabViewProps } from './CustomerSelfProfileTab.types';
import { SelfProfileBasicsSection } from './SelfProfileBasicsSection';
import { SelfProfileChannelsSection } from './SelfProfileChannelsSection';
import { SelfProfileAddressesSection } from './SelfProfileAddressesSection';
import { SelfProfileDocumentsSection } from './SelfProfileDocumentsSection';
import './CustomerSelfProfileAgent.css';

export const CustomerSelfProfileTabMobile: React.FC<CustomerSelfProfileTabViewProps> = (props) => {
  const {
    loading,
    profile,
    formData,
    savingProfile,
    initials,
    deleteAddressKey,
    setDeleteAddressKey,
    deleteDocumentKey,
    setDeleteDocumentKey,
    handleFieldChange,
    handleConfirmDeleteAddress,
    handleConfirmDeleteDocument,
    handleBankAccountsChange,
    handleResetProfile,
    handleSaveProfile,
    refreshProfile,
  } = props;

  return (
    <div className="self-profile-page self-profile-page-mobile">
      <form className="self-profile-container" onSubmit={handleSaveProfile}>
        <div className="self-profile-hero-card self-profile-hero-mobile">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', width: '100%' }}>
            <div className="self-profile-avatar" style={{ width: '64px', height: '64px' }}>
              {formData.photo ? (
                <img
                  src={resolveMediaUrl(formData.photo)}
                  alt={formData.display_name || 'Customer Avatar'}
                  className="self-profile-avatar-img"
                />
              ) : (
                initials || <User size={22} />
              )}
            </div>

            <div className="self-profile-hero-meta" style={{ minWidth: 0 }}>
              <h2 className="self-profile-hero-name" style={{ fontSize: '16px' }}>
                {formData.display_name || 'Customer Profile'}
              </h2>
              <div className="self-profile-hero-sub">
                <span>{formData.email || 'No email configured'}</span>
                {profile?.code && <span className="self-profile-pill">Code: {profile.code}</span>}
                <span className="self-profile-pill">{profile?.status || 'ACTIVE'}</span>
              </div>
            </div>

            <button
              type="button"
              className="self-profile-btn self-profile-btn-secondary"
              style={{ minHeight: '44px', padding: '0 12px' }}
              onClick={() => void refreshProfile()}
              disabled={loading || savingProfile}
              aria-label="Refresh profile"
            >
              <RefreshCw size={16} />
            </button>
          </div>

          <div style={{ width: '100%' }}>
            <ImageUpload
              folder="contact-photos"
              label="Update Profile Picture"
              value={formData.photo ? [formData.photo] : []}
              onChange={(urls) => handleFieldChange('photo', urls[0] || '')}
              enableImageEditor
            />
          </div>
        </div>

        <SelfProfileBasicsSection {...props} variant="mobile" />
        <SelfProfileChannelsSection {...props} variant="mobile" />
        <SelfProfileAddressesSection {...props} variant="mobile" />
        <SelfProfileDocumentsSection {...props} variant="mobile" />

        <section className="self-profile-section-card" style={{ padding: '14px' }}>
          <BankAccountSectionMobile
            accounts={formData.bank_accounts}
            onChange={handleBankAccountsChange}
            defaultAccountHolderName={formData.display_name}
          />
        </section>

        <div className="self-profile-actions" style={{ display: 'flex', gap: '10px' }}>
          <button
            type="button"
            className="self-profile-btn self-profile-btn-secondary"
            style={{ flex: 1, minHeight: '46px', justifyContent: 'center' }}
            onClick={handleResetProfile}
            disabled={savingProfile}
          >
            <RotateCcw size={16} />
            <span>Reset</span>
          </button>

          <button
            type="submit"
            className="self-profile-btn self-profile-btn-primary"
            style={{ flex: 2, minHeight: '46px', justifyContent: 'center' }}
            disabled={savingProfile || loading}
          >
            <Save size={16} />
            <span>{savingProfile ? 'Saving...' : 'Save Profile'}</span>
          </button>
        </div>
      </form>

      <ConfirmModal
        isOpen={Boolean(deleteAddressKey)}
        title="Remove Address?"
        message="Remove this address from your profile? Tap Save Profile to persist."
        confirmText="Remove"
        cancelText="Cancel"
        variant="danger"
        onConfirm={handleConfirmDeleteAddress}
        onCancel={() => setDeleteAddressKey(null)}
      />

      <ConfirmModal
        isOpen={Boolean(deleteDocumentKey)}
        title="Remove Document?"
        message="Remove this document from your profile? Tap Save Profile to persist."
        confirmText="Remove"
        cancelText="Cancel"
        variant="danger"
        onConfirm={handleConfirmDeleteDocument}
        onCancel={() => setDeleteDocumentKey(null)}
      />
    </div>
  );
};
