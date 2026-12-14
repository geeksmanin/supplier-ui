import React from 'react';
import {
  User,
  Save,
  RotateCcw,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Edit3,
  X,
} from 'lucide-react';
import { ConfirmModal, resolveMediaUrl } from '@geeksman/core-ui';
import { BankAccountSectionDesktop } from '../../common/BankAccountSection';
import { CustomerSelfProfileTabViewProps } from './CustomerSelfProfileTab.types';
import { SelfProfileEssentialSection } from './SelfProfileEssentialSection';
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
    handleConfirmDeleteAddress,
    handleConfirmDeleteDocument,
    handleBankAccountsChange,
    isEditing,
    handleStartEdit,
    handleCancelEdit,
    isMoreDetailsOpen,
    toggleMoreDetails,
    handleResetProfile,
    handleSaveProfile,
    refreshProfile,
  } = props;

  return (
    <div className="self-profile-page">
      <form className="self-profile-container" onSubmit={handleSaveProfile} noValidate>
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
                {formData.mobile && <span>{formData.mobile}</span>}
                <span>{formData.email || 'No primary email configured'}</span>
                {profile?.code && <span className="self-profile-pill">Code: {profile.code}</span>}
                <span className="self-profile-pill">{profile?.contact_type || 'CUSTOMER'}</span>
                <span className="self-profile-pill">{profile?.status || 'ACTIVE'}</span>
                {isEditing && (
                  <span className="self-profile-pill self-profile-pill-amber">Editing Mode</span>
                )}
              </div>
            </div>
          </div>

          <div className="self-profile-actions">
            {!isEditing ? (
              <>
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
                  data-testid="edit-profile-btn"
                  className="self-profile-btn self-profile-btn-primary"
                  onClick={handleStartEdit}
                  disabled={loading}
                >
                  <Edit3 size={14} />
                  <span>Edit Profile</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  data-testid="cancel-edit-btn"
                  className="self-profile-btn self-profile-btn-secondary"
                  onClick={handleCancelEdit}
                  disabled={savingProfile}
                >
                  <X size={14} />
                  <span>Cancel</span>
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
                  data-testid="save-profile-btn"
                  className="self-profile-btn self-profile-btn-primary"
                  disabled={savingProfile || loading}
                >
                  <Save size={14} />
                  <span>{savingProfile ? 'Saving...' : 'Save Profile'}</span>
                </button>
              </>
            )}
          </div>
        </div>

        <SelfProfileEssentialSection {...props} variant="desktop" />

        <div className="self-profile-more-card">
          <button
            type="button"
            className="self-profile-more-toggle"
            data-testid="more-details-toggle"
            aria-expanded={isMoreDetailsOpen}
            aria-controls="self-profile-more-details-panel"
            onClick={toggleMoreDetails}
          >
            <div className="self-profile-more-toggle-meta">
              <span className="self-profile-more-title">More Details (Optional)</span>
              <span className="self-profile-more-sub">
                Legal name, alternate contacts, demographics, photo, addresses (
                {formData.addresses.length}), documents ({formData.documents.length}), bank accounts (
                {formData.bank_accounts.length})
              </span>
            </div>
            <span className="self-profile-more-chevron">
              {isMoreDetailsOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            </span>
          </button>

          {isMoreDetailsOpen && (
            <div
              id="self-profile-more-details-panel"
              data-testid="more-details-panel"
              className="self-profile-more-panel"
            >
              <SelfProfileBasicsSection {...props} variant="desktop" />
              <SelfProfileChannelsSection {...props} variant="desktop" />
              <SelfProfileAddressesSection {...props} variant="desktop" />
              <SelfProfileDocumentsSection {...props} variant="desktop" />

              <section className="self-profile-section-card">
                <BankAccountSectionDesktop
                  accounts={formData.bank_accounts}
                  onChange={handleBankAccountsChange}
                  defaultAccountHolderName={formData.display_name}
                  readonly={!isEditing}
                />
              </section>
            </div>
          )}
        </div>

        {isEditing && (
          <div className="self-profile-sticky-bar">
            <span className="self-profile-section-sub">
              Changes to profile, addresses, documents &amp; bank accounts save together.
            </span>
            <div className="self-profile-actions">
              <button
                type="button"
                className="self-profile-btn self-profile-btn-secondary"
                onClick={handleCancelEdit}
                disabled={savingProfile}
              >
                <X size={15} />
                <span>Cancel</span>
              </button>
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
        )}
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
