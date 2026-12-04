import React from 'react';
import { MapPin, Plus, Edit3, Trash2, Save, X } from 'lucide-react';
import { Select, DraftBanner, ConfirmModal } from '@geeksman/core-ui';
import { ADDRESS_TYPE_OPTIONS } from './CustomerSelfProfileAgent.types';
import {
  CustomerSelfAddressesTabViewProps,
  SELF_ADDRESS_TEXT_FIELDS,
} from './CustomerSelfAddressesTab.types';
import './CustomerSelfProfileAgent.css';

export const CustomerSelfAddressesTabDesktop: React.FC<CustomerSelfAddressesTabViewProps> = ({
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
    <div className="self-profile-page">
      <div className="self-profile-container">
        <section className="self-profile-section-card">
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

                  <div className="self-profile-actions">
                    <button
                      type="button"
                      className="self-profile-btn self-profile-btn-secondary"
                      onClick={() => handleEditAddress(addr)}
                    >
                      <Edit3 size={14} />
                      <span>Edit</span>
                    </button>
                    {addr.id && (
                      <button
                        type="button"
                        className="self-profile-btn self-profile-btn-danger"
                        onClick={() => setDeleteAddressId(addr.id || null)}
                      >
                        <Trash2 size={14} />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <form className="self-profile-section-card" onSubmit={handleSaveAddress}>
          <div className="self-profile-section-header">
            <h3 className="self-profile-section-title">
              <Plus size={16} />
              <span>{editingAddressId ? 'Edit Address' : 'Add New Address'}</span>
            </h3>
            {editingAddressId && (
              <button
                type="button"
                className="self-profile-btn self-profile-btn-secondary"
                onClick={handleCancelAddressEdit}
              >
                <X size={14} />
                <span>Cancel Edit</span>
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

          <div className="self-profile-grid">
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
                <label className="self-profile-label" htmlFor={field.id}>
                  {field.label}
                </label>
                <input
                  id={field.id}
                  name={field.key}
                  type="text"
                  required={field.required}
                  className="self-profile-input"
                  placeholder={field.placeholder}
                  value={addressForm[field.key]}
                  onChange={(e) => handleAddressFieldChange(field.key, e.target.value)}
                />
              </div>
            ))}

            <div className="self-profile-field self-profile-field-full">
              <label className="self-profile-checkbox-row" htmlFor="addr-default">
                <input
                  id="addr-default"
                  name="is_default"
                  type="checkbox"
                  checked={addressForm.is_default}
                  onChange={(e) => handleAddressFieldChange('is_default', e.target.checked)}
                />
                <span>Set as default address for this type</span>
              </label>
            </div>
          </div>

          <div className="self-profile-actions">
            <button
              type="submit"
              className="self-profile-btn self-profile-btn-primary"
              disabled={savingAddress}
            >
              <Save size={15} />
              <span>
                {savingAddress ? 'Saving...' : editingAddressId ? 'Update Address' : 'Save Address'}
              </span>
            </button>
          </div>
        </form>
      </div>

      <ConfirmModal
        key={deleteAddressId || 'confirm-delete-address'}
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
