import React from 'react';
import { User, Save, RotateCcw, RefreshCw } from 'lucide-react';
import { ImageUpload, ConfirmModal, resolveMediaUrl } from '@geeksman/core-ui';
import { BankAccountSectionDesktop } from '../../common/BankAccountSection';
import { CustomerSelfProfileTabViewProps } from './CustomerSelfProfileTab.types';
import { SelfProfileBasicsSection } from './SelfProfileBasicsSection';
import { SelfProfileChannelsSection } from './SelfProfileChannelsSection';
import { SelfProfileAddressesSection } from './SelfProfileAddressesSection';
import { SelfProfileDocumentsSection } from './SelfProfileDocumentsSection';
import './CustomerSelfProfileAgent.css';

export const CustomerSelfProfileTabDesktop: React.FC<CustomerSelfProfileTabViewProps> = (props) => {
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
    <div className="self-profile-page">
      <form className="self-profile-container" onSubmit={handleSaveProfile}>
        <div className="self-profile-hero-card">
          <div className="self-profile-hero-left">
            <div className="self-profile-avatar-wrap">
              <div className="self-profile-avatar">
                {formData.photo ? (
                  <img
                    src={resolveMediaUrl(formData.photo)}
                    alt={formData.display_name || 'Customer Avatar'}
                    className="self-profile-avatar-img"
                  />
                ) : (
                  initials || <User size={28} />
                )}
              </div>
            </div>

            <div className="self-profile-hero-meta">
              <h2 className="self-profile-hero-name">
                {formData.display_name || 'Customer Profile'}
              </h2>
              <div className="self-profile-hero-sub">
                <span>{formData.email || 'No primary email configured'}</span>
                {profile?.code && <span className="self-profile-pill">Code: {profile.code}</span>}
                <span className="self-profile-pill">{profile?.contact_type || 'CUSTOMER'}</span>
                <span className="self-profile-pill">{profile?.status || 'ACTIVE'}</span>
              </div>

              <div className="self-profile-photo-controls" style={{ marginTop: '10px' }}>
                <ImageUpload
                  folder="contact-photos"
                  label=""
                  value={formData.photo ? [formData.photo] : []}
                  onChange={(urls) => handleFieldChange('photo', urls[0] || '')}
                  enableImageEditor
                />
              </div>
            </div>
          </div>

          <div className="self-profile-actions">
            <button
              type="button"
              className="self-profile-btn self-profile-btn-secondary"
              onClick={() => void refreshProfile()}
              disabled={loading || savingProfile}
            >
              <RefreshCw size={14} />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              className="self-profile-btn self-profile-btn-secondary"
              onClick={handleResetProfile}
              disabled={savingProfile}
            >
              <RotateCcw size={14} />
              <span>Reset</span>
            </button>
            <button
              type="submit"
              className="self-profile-btn self-profile-btn-primary"
              disabled={savingProfile || loading}
            >
              <Save size={14} />
              <span>{savingProfile ? 'Saving...' : 'Save Profile'}</span>
            </button>
          </div>
        </div>

        <SelfProfileBasicsSection {...props} variant="desktop" />
        <SelfProfileChannelsSection {...props} variant="desktop" />
        <SelfProfileAddressesSection {...props} variant="desktop" />
        <SelfProfileDocumentsSection {...props} variant="desktop" />

        <section className="self-profile-section-card">
          <BankAccountSectionDesktop
            accounts={formData.bank_accounts}
            onChange={handleBankAccountsChange}
            defaultAccountHolderName={formData.display_name}
          />
        </section>

        <div className="self-profile-sticky-bar">
          <span className="self-profile-section-sub">
            Changes to profile, addresses, documents &amp; bank accounts save together.
          </span>
          <div className="self-profile-actions">
            <button
              type="button"
              className="self-profile-btn self-profile-btn-secondary"
              onClick={handleResetProfile}
              disabled={savingProfile}
            >
              <RotateCcw size={15} />
              <span>Reset</span>
            </button>
            <button
              type="submit"
              className="self-profile-btn self-profile-btn-primary"
              disabled={savingProfile || loading}
            >
              <Save size={15} />
              <span>{savingProfile ? 'Saving...' : 'Save Profile'}</span>
            </button>
          </div>
        </div>
      </form>

      <ConfirmModal
        isOpen={Boolean(deleteAddressKey)}
        title="Remove Address?"
        message="Remove this address from your profile? Click Save Profile afterwards to persist changes."
        confirmText="Remove"
        cancelText="Cancel"
        variant="danger"
        onConfirm={handleConfirmDeleteAddress}
        onCancel={() => setDeleteAddressKey(null)}
      />

      <ConfirmModal
        isOpen={Boolean(deleteDocumentKey)}
        title="Remove Document?"
        message="Remove this document from your profile? Click Save Profile afterwards to persist changes."
        confirmText="Remove"
        cancelText="Cancel"
        variant="danger"
        onConfirm={handleConfirmDeleteDocument}
        onCancel={() => setDeleteDocumentKey(null)}
      />
    </div>
  );
};
