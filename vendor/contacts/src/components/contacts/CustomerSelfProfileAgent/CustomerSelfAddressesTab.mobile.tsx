import React from 'react';
import { MapPin, Plus, Edit3, Trash2, Save, X } from 'lucide-react';
import { Select, DraftBanner, ConfirmModal } from '@geeksman/core-ui';
import { ADDRESS_TYPE_OPTIONS } from './CustomerSelfProfileAgent.types';
import {
  CustomerSelfAddressesTabViewProps,
  SELF_ADDRESS_TEXT_FIELDS,
} from './CustomerSelfAddressesTab.types';
import './CustomerSelfProfileAgent.css';

export const CustomerSelfAddressesTabMobile: React.FC<CustomerSelfAddressesTabViewProps> = ({
  addresses,
  editingAddressId,
  addressForm,
  savingAddress,
  deleteAddressId,
  setDeleteAddressId,
  addressDraft,
  handleAddressFieldChange,
  handleEditAddress,
  handleCancelAddressEdit,
  handleSaveAddress,
  handleConfirmDeleteAddress,
}) => {
  return (
    <div className="self-profile-page self-profile-page-mobile">
      <div className="self-profile-container">
        <section className="self-profile-section-card" style={{ padding: '14px' }}>
          <div className="self-profile-section-header">
            <h3 className="self-profile-section-title">
              <MapPin size={16} />
              <span>Saved Addresses ({addresses.length})</span>
            </h3>
          </div>

          {addresses.length === 0 ? (
            <div className="self-profile-empty">
              No saved addresses yet. Add a billing or delivery address below.
            </div>
          ) : (
            <div className="self-address-list">
              {addresses.map((addr, idx) => (
                <div
                  key={addr.id || `${addr.type}-${addr.address_line1 || idx}`}
                  className="self-address-item"
                  style={{ flexDirection: 'column', alignItems: 'stretch', gap: '10px' }}
                >
                  <div>
                    <div className="self-address-badges">
                      <span className="self-address-type-badge">{addr.type || 'ADDRESS'}</span>
                      {addr.is_default && <span className="self-address-default-badge">Default</span>}
                      {addr.label && <strong>{addr.label}</strong>}
                    </div>
                    <div className="self-address-text">
                      {[
                        addr.address_line1,
                        addr.address_line2,
                        addr.district,
                        addr.city,
                        addr.state,
                        addr.postal_code,
                        addr.country,
                      ]
                        .filter(Boolean)
                        .join(', ')}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      type="button"
                      className="self-profile-btn self-profile-btn-secondary"
                      style={{ flex: 1, minHeight: '42px', justifyContent: 'center' }}
                      onClick={() => handleEditAddress(addr)}
                    >
                      <Edit3 size={15} />
                      <span>Edit</span>
                    </button>
                    {addr.id && (
                      <button
                        type="button"
                        className="self-profile-btn self-profile-btn-danger"
                        style={{ flex: 1, minHeight: '42px', justifyContent: 'center' }}
                        onClick={() => setDeleteAddressId(addr.id || null)}
                      >
                        <Trash2 size={15} />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <form className="self-profile-section-card" style={{ padding: '14px' }} onSubmit={handleSaveAddress}>
          <div className="self-profile-section-header">
            <h3 className="self-profile-section-title">
              <Plus size={16} />
              <span>{editingAddressId ? 'Edit Address' : 'Add New Address'}</span>
            </h3>
            {editingAddressId && (
              <button
                type="button"
                className="self-profile-btn self-profile-btn-secondary"
                style={{ minHeight: '40px' }}
                onClick={handleCancelAddressEdit}
              >
                <X size={14} />
                <span>Cancel</span>
              </button>
            )}
          </div>

          {!editingAddressId && (
            <DraftBanner
              hasDraft={addressDraft.hasDraft}
              draftTime={addressDraft.draftTime}
              onRestore={addressDraft.handleRestoreDraft}
              onDiscard={addressDraft.handleDismissDraft}
            />
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div className="self-profile-field">
              <span className="self-profile-label">Address Type *</span>
              <Select
                value={addressForm.type}
                onChange={(val) => handleAddressFieldChange('type', String(val || 'SHIPPING'))}
                options={ADDRESS_TYPE_OPTIONS}
                placeholder="Select address type"
                hideDropdownSearch
              />
            </div>

            {SELF_ADDRESS_TEXT_FIELDS.map((field) => (
              <div key={field.key} className="self-profile-field">
                <label className="self-profile-label" htmlFor={`${field.id}-mob`}>
                  {field.label}
                </label>
                <input
                  id={`${field.id}-mob`}
                  name={field.key}
                  type="text"
                  required={field.required}
                  className="self-profile-input"
                  style={{ minHeight: '44px' }}
                  placeholder={field.placeholder}
                  value={addressForm[field.key]}
                  onChange={(e) => handleAddressFieldChange(field.key, e.target.value)}
                />
              </div>
            ))}

            <label
              className="self-profile-checkbox-row"
              htmlFor="addr-default-mob"
              style={{ minHeight: '44px' }}
            >
              <input
                id="addr-default-mob"
                name="is_default"
                type="checkbox"
                checked={addressForm.is_default}
                onChange={(e) => handleAddressFieldChange('is_default', e.target.checked)}
              />
              <span>Set as default address for this type</span>
            </label>
          </div>

          <button
            type="submit"
            className="self-profile-btn self-profile-btn-primary"
            style={{ width: '100%', minHeight: '46px', justifyContent: 'center' }}
            disabled={savingAddress}
          >
            <Save size={16} />
            <span>
              {savingAddress ? 'Saving...' : editingAddressId ? 'Update Address' : 'Save Address'}
            </span>
          </button>
        </form>
      </div>

      <ConfirmModal
        key={deleteAddressId || 'confirm-delete-address-mob'}
        isOpen={Boolean(deleteAddressId)}
        title="Delete Address"
        message="Are you sure you want to remove this saved address?"
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
        onConfirm={() => void handleConfirmDeleteAddress()}
        onCancel={() => setDeleteAddressId(null)}
      />
    </div>
  );
};
