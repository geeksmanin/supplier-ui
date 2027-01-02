import React from 'react';
import { Users, Plus, Check, X, Phone, Mail, Copy, Star, Trash2, Lock } from 'lucide-react';
import { ConfirmModal } from '@geeksman/core-ui';
import { DesignationSelect } from '../../../contacts/common/DesignationSelect';
import { CustomerTeamContactsCardViewProps } from './useCustomerTeamContactsCard';
import '../../cards/ProfileAgentCards.css';

export const CustomerTeamContactsCardDesktop: React.FC<CustomerTeamContactsCardViewProps> = ({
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
  copiedKey,
  confirmAction,
  setConfirmAction,
  hasAssignedPrimary,
  isPersonPrimary,
  handleSave,
  resetLinkForm,
  handleKeyDown,
  handleCopy,
  handleConfirmAction,
}) => {
  return (
    <div className="profile-card-container" onKeyDown={isAdding ? handleKeyDown : undefined}>
      <div className="profile-card-header">
        <div className="profile-card-header-left">
          <div className="profile-card-icon-wrap profile-card-icon-contact">
            <Users size={18} />
          </div>
          <div>
            <h5 className="profile-card-title">Authorized Signatories &amp; POCs ({persons.length})</h5>
            <span className="profile-card-subtitle">Key personnel and Primary Contact authority</span>
          </div>
        </div>

        {canManage && !isAdding && (
          <button type="button" onClick={() => setIsAdding(true)} className="profile-card-btn-action">
            <Plus size={14} /> Link User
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
            padding: '8px 10px',
            marginBottom: '10px',
            borderRadius: '8px',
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
          const fullName = `${p.first_name} ${p.last_name || ''}`.trim();
          return (
            <div key={itemKey} className="profile-card-item-box">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '2px' }}>
                <span className="profile-card-addr-title">{fullName}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  {primaryFlag && (
                    <span className="profile-card-badge-pill profile-card-badge-primary-poc">Primary Contact</span>
                  )}
                  {p.is_poc && (
                    <span className="profile-card-badge-pill profile-card-badge-poc">POC</span>
                  )}
                </div>
              </div>
              {p.designation && <div className="profile-card-addr-sub" style={{ marginBottom: '4px' }}>{p.designation}</div>}
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginTop: '4px' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', fontSize: '11px' }}>
                  {p.phone_number && (
                    <span
                      onClick={() => handleCopy(`tel-${itemKey}`, p.phone_number)}
                      title="Click to copy phone"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', cursor: 'pointer' }}
                      className="profile-card-addr-sub"
                    >
                      <Phone size={11} /> {p.phone_number}
                      <Copy size={10} />
                      {copiedKey === `tel-${itemKey}` && <span className="profile-card-copied-text">Copied</span>}
                    </span>
                  )}
                  {p.email && (
                    <span
                      onClick={() => handleCopy(`email-${itemKey}`, p.email!)}
                      title="Click to copy email"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', cursor: 'pointer' }}
                      className="profile-card-addr-sub"
                    >
                      <Mail size={11} /> {p.email}
                      {copiedKey === `email-${itemKey}` && <span className="profile-card-copied-text">Copied</span>}
                    </span>
                  )}
                </div>

                {canManage && p.id && !primaryFlag && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => setConfirmAction({ type: 'promote', person: p })}
                      className="profile-card-btn-action"
                      style={{ fontSize: '11px', padding: '3px 8px' }}
                      title="Transfer Primary Contact authority to this member"
                    >
                      <Star size={11} /> Make Primary
                    </button>
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => setConfirmAction({ type: 'remove', person: p })}
                      className="profile-card-btn-cancel profile-card-btn-cancel-desktop"
                      style={{ fontSize: '11px', padding: '3px 8px' }}
                      title="Remove contact from organisation"
                    >
                      <Trash2 size={11} /> Remove
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {canManage && isAdding && (
        <div style={{ marginTop: '12px', paddingTop: '10px', borderTop: '1px solid var(--border-subtle, #f3f4f6)' }}>
          <div className="profile-card-form-group">
            <input
              type="tel"
              data-testid="link-user-phone-input"
              placeholder="Enter complete 10-digit mobile number *"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="profile-card-input profile-card-input-desktop"
            />
          </div>

          {isPartialPhone && (
            <div style={{ fontSize: '12px', color: '#b45309', marginBottom: '8px' }}>
              Enter a complete 10-digit mobile number (partial number is not allowed).
            </div>
          )}

          {searchingPhone && (
            <div
              className="profile-card-item-box animate-pulse"
              style={{ height: '48px', marginBottom: '8px', backgroundColor: 'var(--bg-subtle, #f1f5f9)' }}
              aria-busy="true"
            />
          )}

          {searchError && (
            <div style={{ fontSize: '12px', color: '#dc2626', marginBottom: '8px' }}>
              {searchError}
            </div>
          )}

          {searchNotFound && (
            <div style={{ fontSize: '12px', color: '#dc2626', marginBottom: '8px' }}>
              No registered user found with this 10-digit mobile number.
            </div>
          )}

          {matchedUser && (
            <div
              className="profile-card-item-box"
              style={{ marginBottom: '10px', backgroundColor: '#f0fdf4', borderColor: '#86efac' }}
            >
              <div style={{ fontSize: '13px', fontWeight: 700, color: '#166534' }}>
                {matchedUser.display_name || `${matchedUser.first_name || ''} ${matchedUser.last_name || ''}`.trim()}
              </div>
              <div style={{ fontSize: '11px', color: '#15803d', marginTop: '2px' }}>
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

              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
                <input
                  type="checkbox"
                  id="is_poc_chk_dt"
                  checked={isPoc}
                  onChange={(e) => setIsPoc(e.target.checked)}
                  style={{ borderRadius: '4px' }}
                />
                <label htmlFor="is_poc_chk_dt" className="profile-card-checkbox-label">
                  Authorized Point of Contact (POC)
                </label>
              </div>
            </>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
            <button
              type="button"
              onClick={resetLinkForm}
              className="profile-card-btn-cancel profile-card-btn-cancel-desktop"
            >
              <X size={13} /> Cancel
            </button>
            <button
              type="button"
              onClick={() => void handleSave()}
              disabled={loading || !matchedUser?.id || !designation.trim()}
              className="profile-card-btn-save profile-card-btn-desktop"
            >
              <Check size={13} /> Link User
            </button>
          </div>
        </div>
      )}

      <ConfirmModal
        key={confirmAction ? `${confirmAction.type}-${confirmAction.person.id}` : 'confirm-cust-contact-action'}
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

