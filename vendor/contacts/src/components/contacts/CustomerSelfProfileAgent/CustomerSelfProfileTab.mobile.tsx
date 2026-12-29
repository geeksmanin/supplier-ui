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
import { BankAccountSectionMobile } from '../../common/BankAccountSection';
import { CustomerSelfProfileTabViewProps } from './CustomerSelfProfileTab.types';
import { SelfProfileEssentialSection } from './SelfProfileEssentialSection';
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
    <div className="self-profile-page self-profile-page-mobile">
      <form className="self-profile-container" onSubmit={handleSaveProfile} noValidate>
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
        </div>

        <SelfProfileEssentialSection {...props} variant="mobile" />

        <div className="self-profile-more-card">
          <button
            type="button"
            className="self-profile-more-toggle self-profile-more-toggle-mobile"
            data-testid="more-details-toggle"
            aria-expanded={isMoreDetailsOpen}
            aria-controls="self-profile-more-details-panel-mob"
            onClick={toggleMoreDetails}
          >
            <div className="self-profile-more-toggle-meta">
              <span className="self-profile-more-title">More Details (Optional)</span>
              <span className="self-profile-more-sub">
                Addresses ({formData.addresses.length}) · Documents ({formData.documents.length}) ·
                Bank Accounts ({formData.bank_accounts.length})
              </span>
            </div>
            <span className="self-profile-more-chevron">
              {isMoreDetailsOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            </span>
          </button>

          {isMoreDetailsOpen && (
            <div
              id="self-profile-more-details-panel-mob"
              data-testid="more-details-panel"
              className="self-profile-more-panel"
            >
              <SelfProfileBasicsSection {...props} variant="mobile" />
              <SelfProfileChannelsSection {...props} variant="mobile" />
              <SelfProfileAddressesSection {...props} variant="mobile" />
              <SelfProfileDocumentsSection {...props} variant="mobile" />

              <section className="self-profile-section-card" style={{ padding: '14px' }}>
                <BankAccountSectionMobile
                  accounts={formData.bank_accounts}
                  onChange={handleBankAccountsChange}
                  defaultAccountHolderName={formData.display_name}
                  readonly={!isEditing}
                />
              </section>
            </div>
          )}
        </div>

        <div className="self-profile-actions" style={{ display: 'flex', gap: '10px' }}>
          {!isEditing ? (
            <button
              type="button"
              data-testid="edit-profile-btn"
              className="self-profile-btn self-profile-btn-primary"
              style={{ width: '100%', minHeight: '46px', justifyContent: 'center' }}
              onClick={handleStartEdit}
              disabled={loading}
            >
              <Edit3 size={16} />
              <span>Edit Profile</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                data-testid="cancel-edit-btn"
                className="self-profile-btn self-profile-btn-secondary"
                style={{ flex: 1, minHeight: '46px', justifyContent: 'center' }}
                onClick={handleCancelEdit}
                disabled={savingProfile}
              >
                <X size={16} />
                <span>Cancel</span>
              </button>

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
                data-testid="save-profile-btn"
                className="self-profile-btn self-profile-btn-primary"
                style={{ flex: 2, minHeight: '46px', justifyContent: 'center' }}
                disabled={savingProfile || loading}
              >
                <Save size={16} />
                <span>{savingProfile ? 'Saving...' : 'Save Profile'}</span>
              </button>
            </>
          )}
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
