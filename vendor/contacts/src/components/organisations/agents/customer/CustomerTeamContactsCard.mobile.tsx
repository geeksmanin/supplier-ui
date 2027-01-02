import React from 'react';
import { Users, Plus, Check, X, Phone, Mail, Star, Trash2, Lock } from 'lucide-react';
import { ConfirmModal } from '@geeksman/core-ui';
import { DesignationSelect } from '../../../contacts/common/DesignationSelect';
import { CustomerTeamContactsCardViewProps } from './useCustomerTeamContactsCard';
import '../../cards/ProfileAgentCards.css';

export const CustomerTeamContactsCardMobile: React.FC<CustomerTeamContactsCardViewProps> = ({
  persons,
  canManage,
  loading,
  isAdding,
  setIsAdding,
  designation,
  setDesignation,
  phone,
  setPhone,
  isPoc,
  setIsPoc,
  isPartialPhone,
  searchingPhone,
  matchedUser,
  searchNotFound,
  searchError,
  confirmAction,
  setConfirmAction,
  hasAssignedPrimary,
  isPersonPrimary,
  handleSave,
  resetLinkForm,
  handleConfirmAction,
}) => {
  return (
    <div className="profile-card-container">
      <div className="profile-card-header">
        <div className="profile-card-header-left" style={{ gap: '10px' }}>
          <div
            className="profile-card-icon-wrap profile-card-icon-contact"
            style={{ width: '40px', height: '40px', borderRadius: '10px' }}
          >
            <Users size={20} />
          </div>
          <div>
            <h5 className="profile-card-title" style={{ fontSize: '15px' }}>
              Signatories &amp; POCs ({persons.length})
            </h5>
            <span className="profile-card-subtitle">Key personnel &amp; Primary Contact</span>
          </div>
        </div>

        {canManage && !isAdding && (
          <button
            type="button"
            onClick={() => setIsAdding(true)}
            className="profile-card-btn-action"
            style={{ minHeight: '44px', padding: '0 8px', fontSize: '13px' }}
          >
            <Plus size={15} /> Link User
          </button>
        )}
      </div>

      {!canManage && (
        <div
          data-testid={hasAssignedPrimary ? 'team-readonly-notice' : 'team-no-primary-notice'}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 12px',
            marginBottom: '10px',
            borderRadius: '10px',
            backgroundColor: hasAssignedPrimary ? 'var(--bg-subtle)' : 'var(--bg-warning)',
            border: hasAssignedPrimary ? '1px solid var(--border-color)' : '1px solid var(--border-warning)',
            color: hasAssignedPrimary ? 'var(--text-secondary)' : 'var(--color-warning)',
            fontSize: '12px',
          }}
        >
          <Lock size={14} />
          <span>
            {hasAssignedPrimary
              ? 'View only — only the Primary Contact can assign or manage organisation contacts.'
              : 'No Primary Contact is assigned for this organisation yet. Contact Admin / Support to assign a Primary Contact.'}
          </span>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {persons.map((p, idx) => {
          const itemKey = p.id || String(idx);
          const primaryFlag = isPersonPrimary(p);
          return (
            <div key={itemKey} className="profile-card-item-box" style={{ padding: '12px 14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span className="profile-card-addr-title" style={{ fontSize: '14px' }}>
                  {p.first_name} {p.last_name || ''}
                </span>
                <div style={{ display: 'flex', gap: '4px' }}>
                  {primaryFlag && (
                    <span className="profile-card-badge-pill profile-card-badge-primary-poc">Primary Contact</span>
                  )}
                  {p.is_poc && (
                    <span className="profile-card-badge-pill profile-card-badge-poc">POC</span>
                  )}
                </div>
              </div>
              {p.designation && (
                <div className="profile-card-addr-sub" style={{ fontSize: '12px', marginBottom: '8px' }}>
                  {p.designation}
                </div>
              )}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '6px' }}>
                {p.phone_number && (
                  <a
                    href={`tel:${p.phone_number}`}
                    className="profile-card-btn-action"
                    style={{
                      minHeight: '40px',
                      padding: '0 12px',
                      borderRadius: '8px',
                      backgroundColor: 'rgba(0, 122, 255, 0.08)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      textDecoration: 'none',
                      fontSize: '12px',
                    }}
                  >
                    <Phone size={13} /> {p.phone_number}
                  </a>
                )}
                {p.email && (
                  <a
                    href={`mailto:${p.email}`}
                    className="profile-card-btn-action"
                    style={{
                      minHeight: '40px',
                      padding: '0 12px',
                      borderRadius: '8px',
                      backgroundColor: 'rgba(0, 122, 255, 0.08)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      textDecoration: 'none',
                      fontSize: '12px',
                    }}
                  >
                    <Mail size={13} /> Email
                  </a>
                )}
              </div>

              {canManage && p.id && !primaryFlag && (
                <div style={{ display: 'flex', gap: '8px', marginTop: '10px', paddingTop: '8px', borderTop: '1px solid var(--border-subtle, #f1f5f9)' }}>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => setConfirmAction({ type: 'promote', person: p })}
                    className="profile-card-btn-action"
                    style={{ flex: 1, minHeight: '40px', justifyContent: 'center', fontSize: '12px' }}
                  >
                    <Star size={13} /> Make Primary
                  </button>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => setConfirmAction({ type: 'remove', person: p })}
                    className="profile-card-btn-cancel profile-card-btn-cancel-mobile"
                    style={{ flex: 1, minHeight: '40px', justifyContent: 'center', fontSize: '12px' }}
                  >
                    <Trash2 size={13} /> Remove
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {canManage && isAdding && (
        <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid var(--border-subtle, #f3f4f6)' }}>
          <div className="profile-card-form-group">
            <input
              type="tel"
              data-testid="link-user-phone-input"
              placeholder="Enter complete 10-digit mobile number *"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="profile-card-input profile-card-input-mobile"
            />
          </div>

          {isPartialPhone && (
            <div style={{ fontSize: '12px', color: '#b45309', marginBottom: '10px' }}>
              Enter a complete 10-digit mobile number (partial number is not allowed).
            </div>
          )}

          {searchingPhone && (
            <div
              className="profile-card-item-box animate-pulse"
              style={{ height: '52px', marginBottom: '10px', backgroundColor: 'var(--bg-subtle, #f1f5f9)' }}
              aria-busy="true"
            />
          )}

          {searchError && (
            <div style={{ fontSize: '12px', color: '#dc2626', marginBottom: '10px' }}>
              {searchError}
            </div>
          )}

          {searchNotFound && (
            <div style={{ fontSize: '12px', color: '#dc2626', marginBottom: '10px' }}>
              No registered user found with this 10-digit mobile number.
            </div>
          )}

          {matchedUser && (
            <div
              className="profile-card-item-box"
              style={{ marginBottom: '12px', backgroundColor: '#f0fdf4', borderColor: '#86efac', padding: '12px' }}
            >
              <div style={{ fontSize: '14px', fontWeight: 700, color: '#166534' }}>
                {matchedUser.display_name || `${matchedUser.first_name || ''} ${matchedUser.last_name || ''}`.trim()}
              </div>
              <div style={{ fontSize: '12px', color: '#15803d', marginTop: '2px' }}>
                {matchedUser.mobile || matchedUser.phone}
                {matchedUser.email ? ` • ${matchedUser.email}` : ''}
              </div>
            </div>
          )}

          {matchedUser && (
            <>
              <div className="profile-card-form-group">
                <DesignationSelect
                  customerScope
                  testId="team-designation-select"
                  value={designation}
                  onChange={setDesignation}
                  placeholder="Select Designation *"
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minHeight: '44px', marginBottom: '12px' }}>
                <input
                  type="checkbox"
                  id="is_poc_chk_mob"
                  checked={isPoc}
                  onChange={(e) => setIsPoc(e.target.checked)}
                  style={{ width: '18px', height: '18px', borderRadius: '4px' }}
                />
                <label htmlFor="is_poc_chk_mob" className="profile-card-checkbox-label" style={{ fontSize: '13px' }}>
                  Authorized Point of Contact (POC)
                </label>
              </div>
            </>
          )}

          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              type="button"
              onClick={resetLinkForm}
              className="profile-card-btn-cancel profile-card-btn-cancel-mobile"
              style={{ flex: 1, justifyContent: 'center' }}
            >
              <X size={15} /> Cancel
            </button>
            <button
              type="button"
              onClick={() => void handleSave()}
              disabled={loading || !matchedUser?.id || !designation.trim()}
              className="profile-card-btn-save profile-card-btn-mobile"
              style={{ flex: 1, justifyContent: 'center' }}
            >
              <Check size={15} /> Link User
            </button>
          </div>
        </div>
      )}

      <ConfirmModal
        key={confirmAction ? `${confirmAction.type}-${confirmAction.person.id}` : 'confirm-cust-contact-action-mob'}
        isOpen={Boolean(confirmAction)}
        title={confirmAction?.type === 'promote' ? 'Transfer Primary Contact' : 'Remove Contact'}
        message={
          confirmAction?.type === 'promote'
            ? `Make ${confirmAction.person.first_name} the Primary Contact? Only the Primary Contact can manage organisation settings and team assignments.`
            : `Remove ${confirmAction?.person.first_name || 'this contact'} from this organisation?`
        }
        confirmText={confirmAction?.type === 'promote' ? 'Make Primary' : 'Remove'}
        cancelText="Cancel"
        variant={confirmAction?.type === 'remove' ? 'danger' : 'primary'}
        onConfirm={() => void handleConfirmAction()}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
};

