import React from 'react';
import { MapPin, Plus, Edit3, Trash2, X } from 'lucide-react';
import { Select } from '@geeksman/core-ui';
import { CustomerSelfProfileTabViewProps } from './CustomerSelfProfileTab.types';
import './CustomerSelfProfileAgent.css';

interface SelfProfileAddressesSectionProps extends CustomerSelfProfileTabViewProps {
  variant: 'desktop' | 'mobile';
}

export const SelfProfileAddressesSection: React.FC<SelfProfileAddressesSectionProps> = ({
  variant,
  formData,
  addressTypeOptions,
  stateOptions,
  editingAddressKey,
  addressDraft,
  availableAreas,
  availableDistricts,
  loadingPostal,
  setDeleteAddressKey,
  handleAddressDraftChange,
  handlePincodeChange,
  handleCommitAddress,
  handleEditAddress,
  handleCancelAddressEdit,
}) => {
  const isMobile = variant === 'mobile';
  const idSuffix = isMobile ? '-mob' : '';
  const cardStyle = isMobile ? { padding: '14px' } : undefined;
  const inputStyle = isMobile ? { minHeight: '44px' } : undefined;

  return (
    <section className="self-profile-section-card" id="self-addresses-section" style={cardStyle}>
      <div className="self-profile-section-header">
        <h3 className="self-profile-section-title">
          <MapPin size={16} />
          <span>Addresses ({formData.addresses.length})</span>
        </h3>
        {editingAddressKey && (
          <button
            type="button"
            className="self-profile-btn self-profile-btn-secondary"
            onClick={handleCancelAddressEdit}
          >
            <X size={14} />
            <span>{isMobile ? 'Cancel' : 'Cancel Address Edit'}</span>
          </button>
        )}
      </div>

      <div className="self-profile-subpanel">
        <div
          className={isMobile ? '' : 'self-profile-grid'}
          style={isMobile ? { display: 'flex', flexDirection: 'column', gap: '12px' } : undefined}
        >
          <div className="self-profile-field">
            <span className="self-profile-label">Address Type</span>
            <Select
              value={addressDraft.type}
              onChange={(val) => handleAddressDraftChange('type', String(val || 'SHIPPING'))}
              options={addressTypeOptions}
              placeholder="Address Type"
              hideDropdownSearch
            />
          </div>

          <div className="self-profile-field">
            <label className="self-profile-label" htmlFor={`self-addr-label${idSuffix}`}>
              Address Label
            </label>
            <input
              id={`self-addr-label${idSuffix}`}
              type="text"
              className="self-profile-input"
              style={inputStyle}
              placeholder="e.g. Home, Main Warehouse"
              value={addressDraft.label}
              onChange={(e) => handleAddressDraftChange('label', e.target.value)}
            />
          </div>

          <div className="self-profile-field">
            <label className="self-profile-label" htmlFor={`self-addr-pin${idSuffix}`}>
              Pincode {loadingPostal ? '(Looking up...)' : ''}
            </label>
            <input
              id={`self-addr-pin${idSuffix}`}
              type="text"
              maxLength={6}
              className="self-profile-input"
              style={inputStyle}
              placeholder="6-digit Pincode"
              value={addressDraft.postal_code}
              onChange={(e) => void handlePincodeChange(e.target.value)}
            />
          </div>

          <div className="self-profile-field">
            <span className="self-profile-label">State</span>
            <Select
              value={addressDraft.state}
              onChange={(val) => handleAddressDraftChange('state', String(val || ''))}
              options={stateOptions}
              placeholder="Select state"
              clearable
            />
          </div>

          <div className="self-profile-field">
            <label className="self-profile-label" htmlFor={`self-addr-dist${idSuffix}`}>
              District
            </label>
            {availableDistricts.length > 1 ? (
              <Select
                value={addressDraft.district}
                onChange={(val) => handleAddressDraftChange('district', String(val || ''))}
                options={availableDistricts.map((d) => ({ value: d, label: d }))}
                placeholder="Select district"
                clearable
              />
            ) : (
              <input
                id={`self-addr-dist${idSuffix}`}
                type="text"
                className="self-profile-input"
                style={inputStyle}
                placeholder="District"
                value={addressDraft.district}
                onChange={(e) => handleAddressDraftChange('district', e.target.value)}
              />
            )}
          </div>

          <div className="self-profile-field">
            <label className="self-profile-label" htmlFor={`self-addr-city${idSuffix}`}>
              City *
            </label>
            <input
              id={`self-addr-city${idSuffix}`}
              type="text"
              className="self-profile-input"
              style={inputStyle}
              placeholder="City"
              value={addressDraft.city}
              onChange={(e) => handleAddressDraftChange('city', e.target.value)}
            />
          </div>

          <div className="self-profile-field">
            <label className="self-profile-label" htmlFor={`self-addr-area${idSuffix}`}>
              Area / Locality
            </label>
            {availableAreas.length > 0 ? (
              <Select
                value={addressDraft.address_line2}
                onChange={(val) => handleAddressDraftChange('address_line2', String(val || ''))}
                options={availableAreas.map((a) => ({ value: a, label: a }))}
                placeholder="Select area"
                clearable
              />
            ) : (
              <input
                id={`self-addr-area${idSuffix}`}
                type="text"
                className="self-profile-input"
                style={inputStyle}
                placeholder="Area, landmark, or locality"
                value={addressDraft.address_line2}
                onChange={(e) => handleAddressDraftChange('address_line2', e.target.value)}
              />
            )}
          </div>

          <div className="self-profile-field">
            <label className="self-profile-label" htmlFor={`self-addr-line1${idSuffix}`}>
              Street / Building *
            </label>
            <input
              id={`self-addr-line1${idSuffix}`}
              type="text"
              className="self-profile-input"
              style={inputStyle}
              placeholder="Flat, building, street name"
              value={addressDraft.address_line1}
              onChange={(e) => handleAddressDraftChange('address_line1', e.target.value)}
            />
          </div>

          <div className="self-profile-field">
            <label className="self-profile-label" htmlFor={`self-addr-country${idSuffix}`}>
              Country
            </label>
            <input
              id={`self-addr-country${idSuffix}`}
              type="text"
              className="self-profile-input"
              style={inputStyle}
              placeholder="India"
              value={addressDraft.country}
              onChange={(e) => handleAddressDraftChange('country', e.target.value)}
            />
          </div>
        </div>

        <div className="self-profile-actions" style={{ justifyContent: 'space-between' }}>
          <label className="self-profile-checkbox-row">
            <input
              type="checkbox"
              checked={addressDraft.is_default}
              onChange={(e) => handleAddressDraftChange('is_default', e.target.checked)}
            />
            <span>Set as default address</span>
          </label>

          <button
            type="button"
            className="self-profile-btn self-profile-btn-primary"
            style={isMobile ? { width: '100%', minHeight: '44px' } : undefined}
            onClick={handleCommitAddress}
          >
            <Plus size={14} />
            <span>
              {editingAddressKey ? 'Update Address in List' : 'Add Address to Profile'}
            </span>
          </button>
        </div>
      </div>

      {formData.addresses.length === 0 ? (
        <div className="self-profile-empty">
          No saved addresses yet. Add one above and click Save Profile.
        </div>
      ) : isMobile ? (
        <div className="self-address-list">
          {formData.addresses.map((addr) => (
            <div key={addr.clientKey} className="self-address-item">
              <div>
                <div className="self-address-badges">
                  <span className="self-address-type-badge">{addr.type}</span>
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
                  ]
                    .filter(Boolean)
                    .join(', ')}
                </div>
              </div>
              <div className="self-profile-actions" style={{ width: '100%' }}>
                <button
                  type="button"
                  className="self-profile-btn self-profile-btn-secondary"
                  style={{ flex: 1, minHeight: '40px' }}
                  onClick={() => handleEditAddress(addr)}
                >
                  <Edit3 size={14} />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  className="self-profile-btn self-profile-btn-danger"
                  style={{ flex: 1, minHeight: '40px' }}
                  onClick={() => setDeleteAddressKey(addr.clientKey || null)}
                >
                  <Trash2 size={14} />
                  <span>Remove</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="self-profile-table-wrap">
          <table className="self-profile-table">
            <thead>
              <tr>
                <th>Type</th>
                <th>Label</th>
                <th>Street / Area</th>
                <th>City / District</th>
                <th>State</th>
                <th>Pincode</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {formData.addresses.map((addr) => (
                <tr key={addr.clientKey}>
                  <td>
                    <div className="self-address-badges" style={{ marginBottom: 0 }}>
                      <span className="self-address-type-badge">{addr.type}</span>
                      {addr.is_default && (
                        <span className="self-address-default-badge">Default</span>
                      )}
                    </div>
                  </td>
                  <td>{addr.label || '—'}</td>
                  <td>{[addr.address_line1, addr.address_line2].filter(Boolean).join(', ') || '—'}</td>
                  <td>{[addr.city, addr.district].filter(Boolean).join(', ') || '—'}</td>
                  <td>{addr.state || '—'}</td>
                  <td>{addr.postal_code || '—'}</td>
                  <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <div className="self-profile-actions">
                      <button
                        type="button"
                        className="self-profile-btn self-profile-btn-secondary"
                        style={{ padding: '6px 10px' }}
                        onClick={() => handleEditAddress(addr)}
                      >
                        <Edit3 size={13} />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        className="self-profile-btn self-profile-btn-danger"
                        style={{ padding: '6px 10px' }}
                        onClick={() => setDeleteAddressKey(addr.clientKey || null)}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};
