import React from 'react';
import { MapPin, Loader2, Plus, Edit2, Trash2, Check, X, Building } from 'lucide-react';
import { Select } from '@geeksman/core-ui';
import { PrimaryAddressSectionViewProps } from './usePrimaryAddressSection';
import { primaryAddressStyles as styles } from './PrimaryAddressSection.styles';

export const PrimaryAddressSectionMobile: React.FC<PrimaryAddressSectionViewProps> = ({
  addressLine1,
  onAddressLine1Change,
  addressLine2,
  onAddressLine2Change,
  city,
  onCityChange,
  district,
  onDistrictChange,
  state,
  onStateChange,
  stateOptions,
  pinCode,
  disabled = false,
  errors = {},
  title = 'Primary Registered Address',
  additionalAddresses,
  onAdditionalAddressesChange,
  addressTypeOptions,
  loadingPostal,
  handlePincodeInput,
  districtSelectOptions,
  showAddForm,
  editingIndex,
  draftType,
  setDraftType,
  draftLine1,
  setDraftLine1,
  draftLine2,
  setDraftLine2,
  draftCity,
  setDraftCity,
  draftDistrict,
  setDraftDistrict,
  draftState,
  setDraftState,
  draftPin,
  handleDraftPincodeChange,
  resetDraftForm,
  handleOpenAddForm,
  handleSaveAdditionalAddress,
  handleStartEdit,
  handleRemoveAddress,
}) => {

  return (
    <div style={styles.sectionWrap}>
      {/* Mobile Section Header */}
      <div style={styles.headerWrap}>
        <MapPin size={16} color="#2563EB" />
        <span style={styles.title}>{title}</span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {/* Row 1: Building / Street Address */}
        <div>
          <label style={styles.compactLabel}>Building, Street, Area Address *</label>
          <input
            type="text"
            value={addressLine1}
            disabled={disabled}
            onChange={(e) => onAddressLine1Change(e.target.value)}
            placeholder="e.g. 2nd Floor, CST Building"
            style={errors.addressLine1 ? styles.mobileInputError : styles.mobileInput}
          />
          {errors.addressLine1 && (
            <div style={styles.errorText}>
              {errors.addressLine1}
            </div>
          )}
        </div>

        {/* Row 2: Optional Landmark */}
        {onAddressLine2Change && (
          <div>
            <label style={styles.compactLabel}>Landmark / Locality (Optional)</label>
            <input
              type="text"
              value={addressLine2 || ''}
              disabled={disabled}
              onChange={(e) => onAddressLine2Change(e.target.value)}
              placeholder="e.g. Near Metro Station"
              style={styles.mobileInput}
            />
          </div>
        )}

        {/* Row 3: 2-Column Grid (PIN Code & City) */}
        <div style={styles.mobileGrid2}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <label style={styles.compactLabel}>PIN Code</label>
              {loadingPostal && (
                <div style={styles.pinDetectingWrap}>
                  <Loader2 size={10} className="animate-spin" /> Detecting...
                </div>
              )}
            </div>
            <input
              type="text"
              value={pinCode}
              maxLength={6}
              disabled={disabled}
              onChange={(e) => handlePincodeInput(e.target.value)}
              placeholder="e.g. 400001"
              style={{ ...styles.mobileInput, fontFamily: 'monospace' }}
            />
          </div>

          <div>
            <label style={styles.compactLabel}>City / Town</label>
            <input
              type="text"
              value={city}
              disabled={disabled}
              onChange={(e) => onCityChange(e.target.value)}
              placeholder="e.g. Mumbai"
              style={styles.mobileInput}
            />
          </div>
        </div>

        {/* Row 4: 2-Column Grid (District & State) */}
        <div style={styles.mobileGrid2}>
          <div>
            <label style={styles.compactLabel}>District</label>
            {districtSelectOptions.length > 0 ? (
              <Select
                options={districtSelectOptions}
                value={district || ''}
                disabled={disabled}
                onChange={(val) => onDistrictChange && onDistrictChange(Array.isArray(val) ? val[0] : val)}
                onCreateOption={(custom) => onDistrictChange && onDistrictChange(custom.trim())}
                placeholder="Select district..."
              />
            ) : (
              <input
                type="text"
                value={district || ''}
                disabled={disabled}
                onChange={(e) => onDistrictChange && onDistrictChange(e.target.value)}
                placeholder="e.g. Mumbai City"
                style={styles.mobileInput}
              />
            )}
          </div>

          <div>
            <label style={styles.compactLabel}>State / Union Territory</label>
            <Select
              options={stateOptions}
              value={state}
              disabled={disabled}
              onChange={onStateChange}
              placeholder="Select state..."
            />
          </div>
        </div>
      </div>

      {/* Multi-Address Capability on Mobile */}
      {onAdditionalAddressesChange && (
        <div style={styles.subSectionWrap}>
          {/* Subheader */}
          <div style={styles.subSectionHeader}>
            <div style={styles.subSectionHeaderLeft}>
              <Building size={14} color="#64748B" />
              <span style={styles.subSectionTitle}>Operating Addresses</span>
              <span style={styles.countBadge}>{(additionalAddresses || []).length}</span>
            </div>

            {!showAddForm && (
              <button
                type="button"
                onClick={handleOpenAddForm}
                disabled={disabled}
                style={styles.addToggleBtn}
              >
                <Plus size={12} /> Add Branch
              </button>
            )}
          </div>

          {/* Drawer Form (Mobile) */}
          {showAddForm && (
            <div style={styles.drawerBox}>
              <div style={styles.drawerHeader}>
                <span style={styles.drawerTitle}>
                  {editingIndex !== null ? `✏️ Edit Address #${editingIndex + 1}` : '+ New Operating Address'}
                </span>
                <button type="button" onClick={resetDraftForm} style={styles.closeBtn}>
                  <X size={14} />
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <div>
                  <label style={styles.compactLabel}>Address Type</label>
                  <Select
                    options={addressTypeOptions}
                    value={draftType}
                    onChange={(v) => setDraftType(Array.isArray(v) ? v[0] : v)}
                  />
                </div>

                <div>
                  <label style={styles.compactLabel}>Building, Street Address *</label>
                  <input
                    type="text"
                    value={draftLine1}
                    onChange={(e) => setDraftLine1(e.target.value)}
                    placeholder="e.g. Unit 4, Phase 2"
                    style={styles.mobileInput}
                  />
                </div>

                <div>
                  <label style={styles.compactLabel}>Landmark / Area</label>
                  <input
                    type="text"
                    value={draftLine2}
                    onChange={(e) => setDraftLine2(e.target.value)}
                    placeholder="e.g. Near Cargo Gate"
                    style={styles.mobileInput}
                  />
                </div>

                <div style={styles.mobileGrid2}>
                  <div>
                    <label style={styles.compactLabel}>PIN Code</label>
                    <input
                      type="text"
                      value={draftPin}
                      maxLength={6}
                      onChange={(e) => handleDraftPincodeChange(e.target.value)}
                      placeholder="e.g. 400001"
                      style={{ ...styles.mobileInput, fontFamily: 'monospace' }}
                    />
                  </div>
                  <div>
                    <label style={styles.compactLabel}>City</label>
                    <input
                      type="text"
                      value={draftCity}
                      onChange={(e) => setDraftCity(e.target.value)}
                      placeholder="e.g. Pune"
                      style={styles.mobileInput}
                    />
                  </div>
                </div>

                <div style={styles.mobileGrid2}>
                  <div>
                    <label style={styles.compactLabel}>District</label>
                    <input
                      type="text"
                      value={draftDistrict}
                      onChange={(e) => setDraftDistrict(e.target.value)}
                      placeholder="e.g. Pune"
                      style={styles.mobileInput}
                    />
                  </div>
                  <div>
                    <label style={styles.compactLabel}>State</label>
                    <Select
                      options={stateOptions}
                      value={draftState}
                      onChange={(v) => setDraftState(Array.isArray(v) ? v[0] : v)}
                    />
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.25rem', marginTop: '0.25rem' }}>
                <button
                  type="button"
                  onClick={handleSaveAdditionalAddress}
                  disabled={!draftLine1.trim()}
                  style={draftLine1.trim() ? styles.saveBtnActive : styles.saveBtnDisabled}
                >
                  <Check size={13} /> {editingIndex !== null ? 'Update' : 'Add'}
                </button>
                <button type="button" onClick={resetDraftForm} style={styles.cancelBtn}>
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Additional Addresses Card List (Mobile) */}
          {additionalAddresses && additionalAddresses.length > 0 && (
            <div>
              {additionalAddresses.map((addr, idx) => (
                <div key={addr.id || idx} style={styles.mobileCard}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={styles.typeBadge}>
                      {addr.type}
                    </span>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                      <button
                        type="button"
                        onClick={() => handleStartEdit(idx)}
                        disabled={disabled}
                        title="Edit Address"
                        style={styles.iconEditBtn}
                      >
                        <Edit2 size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveAddress(idx)}
                        disabled={disabled}
                        title="Delete Address"
                        style={styles.iconTrashBtn}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                  <div style={styles.line1Text}>
                    {addr.address_line1}
                  </div>
                  {addr.address_line2 && (
                    <div style={styles.line2Text}>
                      {addr.address_line2}
                    </div>
                  )}
                  <div style={styles.metaText}>
                    {[addr.city, addr.district, addr.state, addr.postal_code].filter(Boolean).join(', ')}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
