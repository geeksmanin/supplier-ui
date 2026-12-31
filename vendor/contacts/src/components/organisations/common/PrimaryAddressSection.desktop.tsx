import React, { useState, useEffect, useMemo, useRef } from 'react';
import { MapPin, Loader2, Plus, Edit2, Trash2, Check, X, Building } from 'lucide-react';
import { Select, INDIAN_STATES_GST_OPTIONS, findMatchingStateOption } from '@geeksman/core-ui';
import { fetchPostalCodeDetails } from '../../../services/postalService';
import { PrimaryAddressSectionProps, AdditionalAddressItem } from './PrimaryAddressSection.types';
import { primaryAddressStyles as styles } from './PrimaryAddressSection.styles';

const DEFAULT_ADDRESS_TYPES = [
  { value: 'BRANCH', label: 'Branch Office' },
  { value: 'WAREHOUSE', label: 'Warehouse / Godown' },
  { value: 'FACTORY', label: 'Factory / Plant' },
  { value: 'SHIPPING', label: 'Shipping / Delivery' },
  { value: 'BILLING', label: 'Billing Address' },
  { value: 'REGISTERED', label: 'Registered Office' },
];

export const PrimaryAddressSectionDesktop: React.FC<PrimaryAddressSectionProps> = ({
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
  stateOptions = INDIAN_STATES_GST_OPTIONS,
  pinCode,
  onPinCodeChange,
  districtOptions,
  disabled = false,
  errors = {},
  title = 'Primary Registered Address',
  additionalAddresses,
  onAdditionalAddressesChange,
  addressTypeOptions = DEFAULT_ADDRESS_TYPES,
}) => {
  const [loadingPostal, setLoadingPostal] = useState(false);
  const [availableDistricts, setAvailableDistricts] = useState<string[]>([]);
  const lastFetchedPinRef = useRef<string>('');

  // Auto-fetch district and state options whenever a valid 6-digit PIN is entered
  useEffect(() => {
    const cleanPin = (pinCode || '').replace(/\D/g, '').substring(0, 6);
    if (cleanPin.length === 6 && lastFetchedPinRef.current !== cleanPin) {
      lastFetchedPinRef.current = cleanPin;
      setLoadingPostal(true);
      fetchPostalCodeDetails(cleanPin)
        .then((details) => {
          if (details) {
            if (details.city && !city) {
              onCityChange(details.city);
            }
            if (details.districts && details.districts.length > 0) {
              setAvailableDistricts(details.districts);
              if (onDistrictChange && !district) {
                onDistrictChange(details.districts[0]);
              }
            }
            if (details.state && !state) {
              const matchedState = findMatchingStateOption(details.state, stateOptions);
              if (matchedState) {
                onStateChange(matchedState.value);
              }
            }
          }
        })
        .catch((e) => {
          console.warn('Pincode lookup error:', e);
        })
        .finally(() => {
          setLoadingPostal(false);
        });
    } else if (cleanPin.length !== 6 && availableDistricts.length > 0) {
      setAvailableDistricts([]);
      lastFetchedPinRef.current = '';
    }
  }, [pinCode, city, district, state, onCityChange, onDistrictChange, onStateChange, stateOptions, availableDistricts.length]);

  const handlePincodeInput = (val: string) => {
    const cleanPin = val.replace(/\D/g, '').substring(0, 6);
    onPinCodeChange(cleanPin);
  };

  const districtSelectOptions = useMemo(() => {
    if (districtOptions && districtOptions.length > 0) {
      return districtOptions;
    }
    const set = new Set(availableDistricts);
    if (district && district.trim()) {
      set.add(district.trim());
    }
    return Array.from(set).map((d) => ({ value: d, label: d }));
  }, [districtOptions, availableDistricts, district]);

  // Additional Operating Addresses State
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [draftType, setDraftType] = useState('BRANCH');
  const [draftLine1, setDraftLine1] = useState('');
  const [draftLine2, setDraftLine2] = useState('');
  const [draftCity, setDraftCity] = useState('');
  const [draftDistrict, setDraftDistrict] = useState('');
  const [draftState, setDraftState] = useState('');
  const [draftPin, setDraftPin] = useState('');
  const [loadingDraftPostal, setLoadingDraftPostal] = useState(false);

  const handleDraftPincodeChange = (val: string) => {
    const cleanPin = val.replace(/\D/g, '').substring(0, 6);
    setDraftPin(cleanPin);
    if (cleanPin.length === 6) {
      setLoadingDraftPostal(true);
      fetchPostalCodeDetails(cleanPin)
        .then((details) => {
          if (details) {
            if (details.city && !draftCity) setDraftCity(details.city);
            if (details.districts && details.districts.length > 0 && !draftDistrict) {
              setDraftDistrict(details.districts[0]);
            }
            if (details.state && !draftState) {
              const matched = findMatchingStateOption(details.state, stateOptions);
              if (matched) setDraftState(matched.value);
            }
          }
        })
        .catch(() => {})
        .finally(() => setLoadingDraftPostal(false));
    }
  };

  const resetDraftForm = () => {
    setDraftType('BRANCH');
    setDraftLine1('');
    setDraftLine2('');
    setDraftCity('');
    setDraftDistrict('');
    setDraftState('');
    setDraftPin('');
    setEditingIndex(null);
    setShowAddForm(false);
  };

  const handleSaveAdditionalAddress = () => {
    if (!draftLine1.trim() || !onAdditionalAddressesChange) return;
    const currentList = additionalAddresses || [];
    const itemData: AdditionalAddressItem = {
      id: editingIndex !== null ? currentList[editingIndex]?.id || String(Date.now()) : String(Date.now()),
      type: draftType,
      address_line1: draftLine1.trim(),
      address_line2: draftLine2.trim() || undefined,
      city: draftCity.trim() || undefined,
      district: draftDistrict.trim() || undefined,
      state: draftState.trim() || undefined,
      postal_code: draftPin.trim() || undefined,
      country: 'India',
      is_default: false,
    };

    if (editingIndex !== null) {
      const updated = currentList.map((addr, idx) => (idx === editingIndex ? itemData : addr));
      onAdditionalAddressesChange(updated);
    } else {
      onAdditionalAddressesChange([...currentList, itemData]);
    }
    resetDraftForm();
  };

  const handleStartEdit = (idx: number) => {
    if (!additionalAddresses || !additionalAddresses[idx]) return;
    const addr = additionalAddresses[idx];
    setEditingIndex(idx);
    setDraftType(addr.type || 'BRANCH');
    setDraftLine1(addr.address_line1 || '');
    setDraftLine2(addr.address_line2 || '');
    setDraftCity(addr.city || '');
    setDraftDistrict(addr.district || '');
    setDraftState(addr.state || '');
    setDraftPin(addr.postal_code || '');
    setShowAddForm(true);
  };

  const handleRemoveAddress = (idx: number) => {
    if (!additionalAddresses || !onAdditionalAddressesChange) return;
    const updated = additionalAddresses.filter((_, i) => i !== idx);
    onAdditionalAddressesChange(updated);
    if (editingIndex === idx) {
      resetDraftForm();
    }
  };

  return (
    <div style={styles.sectionWrap}>
      {/* Section Header */}
      <div style={styles.headerWrap}>
        <MapPin size={16} color="#2563EB" />
        <span style={styles.title}>{title}</span>
      </div>

      {/* 2-Row Compact Location Inputs (Cohesive 4-Column Grid) */}
      <div style={styles.addressGrid}>
        {/* Row 1: Building / Street Address (Col 1-2) */}
        <div style={{ gridColumn: onAddressLine2Change ? 'span 2' : 'span 4' }}>
          <label style={styles.compactLabel}>Building, Street, Area Address *</label>
          <input
            type="text"
            value={addressLine1}
            disabled={disabled}
            onChange={(e) => onAddressLine1Change(e.target.value)}
            placeholder="e.g. 2nd Floor, General Managers Office, CST Building, Fort"
            style={errors.addressLine1 ? styles.compactInputError : styles.compactInput}
          />
          {errors.addressLine1 && (
            <div style={{ fontSize: '0.6875rem', color: '#EF4444', marginTop: 2 }}>
              {errors.addressLine1}
            </div>
          )}
        </div>

        {/* Row 1: Landmark / Locality (Col 3-4) */}
        {onAddressLine2Change && (
          <div style={{ gridColumn: 'span 2' }}>
            <label style={styles.compactLabel}>Landmark / Locality (Optional)</label>
            <input
              type="text"
              value={addressLine2 || ''}
              disabled={disabled}
              onChange={(e) => onAddressLine2Change(e.target.value)}
              placeholder="e.g. Near Metro Station / Opp City Mall"
              style={styles.compactInput}
            />
          </div>
        )}

        {/* Row 2: Col 1 - PIN Code */}
        <div style={{ gridColumn: 'span 1' }}>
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
            style={styles.pinInput}
          />
        </div>

        {/* Row 2: Col 2 - City / Town */}
        <div style={{ gridColumn: onDistrictChange ? 'span 1' : 'span 2' }}>
          <label style={styles.compactLabel}>City / Town</label>
          <input
            type="text"
            value={city}
            disabled={disabled}
            onChange={(e) => onCityChange(e.target.value)}
            placeholder="e.g. Mumbai"
            style={styles.compactInput}
          />
        </div>

        {/* Row 2: Col 3 - District */}
        {onDistrictChange && (
          <div style={{ gridColumn: 'span 1' }}>
            <label style={styles.compactLabel}>District</label>
            {districtSelectOptions.length > 0 ? (
              <Select
                options={districtSelectOptions}
                value={district || ''}
                disabled={disabled}
                onChange={(val) => onDistrictChange(Array.isArray(val) ? val[0] : val)}
                onCreateOption={(custom) => onDistrictChange(custom.trim())}
                createOptionText={(term) => `Use: "${term}"`}
                placeholder="Select district..."
                style={{ height: '32px' }}
              />
            ) : (
              <input
                type="text"
                value={district || ''}
                disabled={disabled}
                onChange={(e) => onDistrictChange(e.target.value)}
                placeholder="e.g. Mumbai City"
                style={styles.compactInput}
              />
            )}
          </div>
        )}

        {/* Row 2: Col 4 - State / Union Territory */}
        <div style={{ gridColumn: 'span 1' }}>
          <label style={styles.compactLabel}>State / Union Territory</label>
          <Select
            options={stateOptions}
            value={state}
            disabled={disabled}
            onChange={onStateChange}
            placeholder="Select state..."
            style={{ height: '32px' }}
          />
        </div>
      </div>

      {/* Multi-Address Capability (Single Source of Truth) */}
      {onAdditionalAddressesChange && (
        <div style={styles.subSectionWrap}>
          {/* Subheader with count badge & action */}
          <div style={styles.subSectionHeader}>
            <div style={styles.subSectionHeaderLeft}>
              <Building size={14} color="#64748B" />
              <span style={styles.subSectionTitle}>Additional Operating Addresses</span>
              <span style={styles.countBadge}>{(additionalAddresses || []).length}</span>
            </div>

            {!showAddForm && (
              <button
                type="button"
                onClick={() => {
                  setEditingIndex(null);
                  setShowAddForm(true);
                }}
                disabled={disabled}
                style={styles.addToggleBtn}
              >
                <Plus size={12} /> Add Branch / Warehouse
              </button>
            )}
          </div>

          {/* Inline Entry / Edit Drawer */}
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

              {/* Form Line 1: Type (160px) -> Address Line (1.2fr) -> Locality (1fr) */}
              <div style={styles.drawerRow1}>
                <div>
                  <label style={styles.compactLabel}>Address Type</label>
                  <Select
                    options={addressTypeOptions}
                    value={draftType}
                    onChange={(v) => setDraftType(Array.isArray(v) ? v[0] : v)}
                    style={{ height: '32px' }}
                  />
                </div>
                <div>
                  <label style={styles.compactLabel}>Building, Street Address *</label>
                  <input
                    type="text"
                    value={draftLine1}
                    onChange={(e) => setDraftLine1(e.target.value)}
                    placeholder="e.g. Unit 4, Industrial Area, Phase 2"
                    style={styles.compactInput}
                  />
                </div>
                <div>
                  <label style={styles.compactLabel}>Landmark / Area</label>
                  <input
                    type="text"
                    value={draftLine2}
                    onChange={(e) => setDraftLine2(e.target.value)}
                    placeholder="e.g. Near Cargo Gate"
                    style={styles.compactInput}
                  />
                </div>
              </div>

              {/* Form Line 2: PIN (120px) -> City (1fr) -> District (1fr) -> State (1.1fr) -> Actions */}
              <div style={styles.drawerRow2}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <label style={styles.compactLabel}>PIN Code</label>
                    {loadingDraftPostal && (
                      <Loader2 size={10} className="animate-spin" color="#2563EB" />
                    )}
                  </div>
                  <input
                    type="text"
                    value={draftPin}
                    maxLength={6}
                    onChange={(e) => handleDraftPincodeChange(e.target.value)}
                    placeholder="e.g. 400001"
                    style={styles.pinInput}
                  />
                </div>
                <div>
                  <label style={styles.compactLabel}>City / Town</label>
                  <input
                    type="text"
                    value={draftCity}
                    onChange={(e) => setDraftCity(e.target.value)}
                    placeholder="e.g. Pune"
                    style={styles.compactInput}
                  />
                </div>
                <div>
                  <label style={styles.compactLabel}>District</label>
                  <input
                    type="text"
                    value={draftDistrict}
                    onChange={(e) => setDraftDistrict(e.target.value)}
                    placeholder="e.g. Pune District"
                    style={styles.compactInput}
                  />
                </div>
                <div>
                  <label style={styles.compactLabel}>State</label>
                  <Select
                    options={stateOptions}
                    value={draftState}
                    onChange={(v) => setDraftState(Array.isArray(v) ? v[0] : v)}
                    style={{ height: '32px' }}
                  />
                </div>
                <div style={{ display: 'flex', gap: '0.25rem' }}>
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
            </div>
          )}

          {/* Additional Addresses Table */}
          {additionalAddresses && additionalAddresses.length > 0 && (
            <div style={styles.tableWrap}>
              <table style={styles.table}>
                <thead>
                  <tr style={styles.tableHeaderRow}>
                    <th style={{ ...styles.th, width: 100 }}>Type</th>
                    <th style={styles.th}>Address</th>
                    <th style={{ ...styles.th, width: 120 }}>City / Dist</th>
                    <th style={{ ...styles.th, width: 120 }}>State & PIN</th>
                    <th style={{ ...styles.thRight, width: 65 }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {additionalAddresses.map((addr, idx) => (
                    <tr
                      key={addr.id || idx}
                      style={{
                        borderBottom:
                          idx < additionalAddresses.length - 1
                            ? '1px solid #E2E8F0'
                            : 'none',
                        backgroundColor:
                          editingIndex === idx ? '#EFF6FF' : 'transparent',
                      }}
                    >
                      <td style={styles.td}>
                        <span
                          style={{
                            fontSize: '0.6875rem',
                            fontWeight: 700,
                            padding: '2px 6px',
                            borderRadius: '4px',
                            backgroundColor: '#F8FAFC',
                            color: '#2563EB',
                            border: '1px solid #CBD5E1',
                          }}
                        >
                          {addr.type}
                        </span>
                      </td>
                      <td style={styles.td}>
                        <div style={{ fontWeight: 500 }}>{addr.address_line1}</div>
                        {addr.address_line2 && (
                          <div style={{ fontSize: '0.6875rem', color: '#64748B' }}>
                            {addr.address_line2}
                          </div>
                        )}
                      </td>
                      <td style={styles.td}>
                        {[addr.city, addr.district].filter(Boolean).join(', ') || '—'}
                      </td>
                      <td style={styles.td}>
                        <div>{addr.state || '—'}</div>
                        {addr.postal_code && (
                          <div
                            style={{
                              fontSize: '0.6875rem',
                              fontFamily: 'monospace',
                              color: '#64748B',
                            }}
                          >
                            {addr.postal_code}
                          </div>
                        )}
                      </td>
                      <td style={styles.tdRight}>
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
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
