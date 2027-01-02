import React from 'react';
import { Trash2 } from 'lucide-react';
import { Button, Select } from '@geeksman/core-ui';
import { contactFormStyles } from './ContactForm.styles';

interface ContactFormDesktopAddressesSectionProps {
  formData: any;
  isView: boolean;
  addressTypeOptions: Array<{ value: string; label: string }>;
  effectiveStateOptions: Array<{ value: string; label: string }>;
  draftAddrType: string;
  setDraftAddrType: (v: string) => void;
  draftAddrPin: string;
  loadingPostal: boolean;
  draftAddrState: string;
  setDraftAddrState: (v: string) => void;
  draftAddrDistrict: string;
  setDraftAddrDistrict: (v: string) => void;
  availableDistricts: string[];
  draftAddrCity: string;
  setDraftAddrCity: (v: string) => void;
  draftAddrArea: string;
  setDraftAddrArea: (v: string) => void;
  availableAreas: string[];
  setAvailableAreas: React.Dispatch<React.SetStateAction<string[]>>;
  draftAddrLine: string;
  setDraftAddrLine: (v: string) => void;
  updateDraftAddress: (updates: any) => void;
  handlePincodeChange: (pinValue: string) => void;
  handleAddAddress: () => void;
  handleRemoveAddress: (idx: number) => void;
  showAddAddrTypeModal: boolean;
  setShowAddAddrTypeModal: (v: boolean) => void;
  newAddrTypeName: string;
  setNewAddrTypeName: (v: string) => void;
  addingAddrType: boolean;
  handleCreateAddrType: () => void;
}

export const ContactFormDesktopAddressesSection: React.FC<ContactFormDesktopAddressesSectionProps> = ({
  formData,
  isView,
  addressTypeOptions,
  effectiveStateOptions,
  draftAddrType,
  setDraftAddrType,
  draftAddrPin,
  loadingPostal,
  draftAddrState,
  setDraftAddrState,
  draftAddrDistrict,
  setDraftAddrDistrict,
  availableDistricts,
  draftAddrCity,
  setDraftAddrCity,
  draftAddrArea,
  setDraftAddrArea,
  availableAreas,
  setAvailableAreas,
  draftAddrLine,
  setDraftAddrLine,
  updateDraftAddress,
  handlePincodeChange,
  handleAddAddress,
  handleRemoveAddress,
  showAddAddrTypeModal,
  setShowAddAddrTypeModal,
  newAddrTypeName,
  setNewAddrTypeName,
  addingAddrType,
  handleCreateAddrType,
}) => {
  const { inputStyle, sectionDiv: sectionDivStyle, sectionTitle: sectionTitleStyle, inlineBox: inlineBoxStyle } = contactFormStyles;

  return (
    <>
      <div style={sectionDivStyle}>
        <h3 style={sectionTitleStyle}>Multiple Additional Addresses (Branch, Shipping, Warehouse)</h3>
        <div style={inlineBoxStyle}>
          {/* Always-visible draft entry bar */}
          <div style={contactFormStyles.entryBar}>
            {/* 1. Address Type */}
            <div style={contactFormStyles.addressTypeWrap}>
              <Select
                placeholder="Address Type"
                options={[
                  ...(addressTypeOptions || []),
                  { value: '__ADD_NEW_ADDRESS_TYPE__', label: '➕ Add New Address Type...' }
                ]}
                value={draftAddrType}
                style={{ height: '36px', fontSize: '0.85rem' }}
                onChange={val => {
                  const selected = Array.isArray(val) ? val[0] : val;
                  if (selected === '__ADD_NEW_ADDRESS_TYPE__') {
                    setShowAddAddrTypeModal(true);
                  } else {
                    setDraftAddrType(selected);
                    updateDraftAddress({ type: selected });
                  }
                }}
              />
            </div>

            {/* 2. Pincode First */}
            <div style={contactFormStyles.pincodeWrap}>
              <input
                type="text"
                value={draftAddrPin}
                onChange={e => handlePincodeChange(e.target.value)}
                placeholder="Pincode"
                maxLength={6}
                style={{
                  ...contactFormStyles.postalInput,
                  border: `1px solid ${loadingPostal ? '#3b82f6' : draftAddrPin.length === 6 ? '#22c55e' : '#cbd5e1'}`
                }}
              />
              {loadingPostal && (
                <span style={contactFormStyles.postalStatusLoading}>⏳</span>
              )}
              {!loadingPostal && draftAddrPin.length === 6 && (
                <span style={contactFormStyles.postalStatusSuccess}>✓</span>
              )}
            </div>

            {/* 3. State Dropdown */}
            <div style={contactFormStyles.stateWrap}>
              <Select
                placeholder="State"
                options={effectiveStateOptions}
                value={draftAddrState}
                style={{ height: '36px', fontSize: '0.85rem' }}
                onChange={val => {
                  const st = Array.isArray(val) ? val[0] : val;
                  setDraftAddrState(st);
                  updateDraftAddress({ state: st });
                }}
              />
            </div>

            {/* 4. District */}
            {availableDistricts.length > 1 ? (
              <div style={contactFormStyles.districtWrap}>
                <Select
                  placeholder="District"
                  options={availableDistricts.map(d => ({ value: d, label: d }))}
                  value={draftAddrDistrict}
                  style={{ height: '36px', fontSize: '0.85rem' }}
                  onChange={val => {
                    const dt = Array.isArray(val) ? val[0] : val;
                    setDraftAddrDistrict(dt);
                    updateDraftAddress({ district: dt });
                  }}
                  onCreateOption={newVal => {
                    const dt = newVal.trim();
                    setDraftAddrDistrict(dt);
                    updateDraftAddress({ district: dt });
                  }}
                  createOptionText={term => `Use: "${term}"`}
                />
              </div>
            ) : (
              <input
                type="text"
                value={draftAddrDistrict}
                onChange={e => {
                  setDraftAddrDistrict(e.target.value);
                  updateDraftAddress({ district: e.target.value });
                }}
                placeholder="District"
                style={contactFormStyles.districtInput}
              />
            )}

            {/* 5. City */}
            <input
              type="text"
              value={draftAddrCity}
              onChange={e => {
                setDraftAddrCity(e.target.value);
                updateDraftAddress({ city: e.target.value });
              }}
              placeholder="City"
              style={contactFormStyles.cityInput}
            />

            {/* 5. Area / Locality */}
            <div style={contactFormStyles.areaWrap}>
              <Select
                placeholder="Area / Locality"
                options={availableAreas.map(a => ({ value: a, label: a }))}
                value={draftAddrArea}
                style={{ height: '36px', fontSize: '0.85rem' }}
                onChange={val => {
                  const ar = Array.isArray(val) ? val[0] : val;
                  setDraftAddrArea(ar);
                  updateDraftAddress({ area: ar });
                }}
                onCreateOption={newVal => {
                  const trimmed = newVal.trim();
                  if (trimmed) {
                    if (!availableAreas.includes(trimmed)) {
                      setAvailableAreas(prev => [trimmed, ...prev]);
                    }
                    setDraftAddrArea(trimmed);
                    updateDraftAddress({ area: trimmed });
                  }
                }}
                createOptionText={term => `Use custom area: "${term}"`}
                clearable
              />
            </div>

            {/* 6. Address Line 1 */}
            <input
              type="text"
              value={draftAddrLine}
              onChange={e => {
                setDraftAddrLine(e.target.value);
                updateDraftAddress({ line: e.target.value });
              }}
              placeholder="Building, Street Address"
              style={contactFormStyles.lineInput}
            />

            {/* 7. Action Button */}
            <button
              type="button"
              onClick={handleAddAddress}
              style={contactFormStyles.primaryBtnAdd}
            >
              + Add Address
            </button>
          </div>

          {/* Address list table */}
          {(formData.addresses || []).length > 0 && (
            <table style={contactFormStyles.table}>
              <thead>
                <tr style={contactFormStyles.tableHeaderRow}>
                  <th style={contactFormStyles.th}>Type</th>
                  <th style={contactFormStyles.th}>Address</th>
                  <th style={contactFormStyles.th}>Area</th>
                  <th style={contactFormStyles.th}>State</th>
                  <th style={contactFormStyles.th}>District</th>
                  <th style={contactFormStyles.th}>City</th>
                  <th style={contactFormStyles.th}>Pincode</th>
                  {!isView && <th style={contactFormStyles.thRight}>Action</th>}
                </tr>
              </thead>
              <tbody>
                {(formData.addresses || []).map((addr: any, idx: number) => (
                  <tr key={addr.id || idx} style={contactFormStyles.tr}>
                    <td style={contactFormStyles.tdBold}>{addr.type}</td>
                    <td style={contactFormStyles.td}>{addr.address_line1}</td>
                    <td style={contactFormStyles.td}>{addr.address_line2 || '—'}</td>
                    <td style={contactFormStyles.td}>{addr.state || '—'}</td>
                    <td style={contactFormStyles.td}>{addr.district || '—'}</td>
                    <td style={contactFormStyles.td}>{addr.city || '—'}</td>
                    <td style={contactFormStyles.td}>{addr.postal_code || '—'}</td>
                    {!isView && (
                      <td style={contactFormStyles.tdRight}>
                        <button type="button" onClick={() => handleRemoveAddress(idx)} style={contactFormStyles.trashBtn}>
                          <Trash2 size={16} />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Inline Add Address Type Modal */}
      {showAddAddrTypeModal && (
        <div style={contactFormStyles.modalOverlay}>
          <div style={contactFormStyles.modalBox}>
            <h3 style={contactFormStyles.modalTitle}>Add New Address Type</h3>
            <input
              type="text"
              autoFocus
              value={newAddrTypeName}
              onChange={e => setNewAddrTypeName(e.target.value)}
              placeholder="e.g. Factory Address"
              style={{ ...inputStyle, marginBottom: '1rem' }}
              onKeyDown={e => { if (e.key === 'Enter') handleCreateAddrType(); if (e.key === 'Escape') setShowAddAddrTypeModal(false); }}
            />
            <div style={contactFormStyles.modalFooter}>
              <Button variant="secondary" onClick={() => setShowAddAddrTypeModal(false)} type="button">Cancel</Button>
              <Button variant="primary" onClick={handleCreateAddrType} disabled={addingAddrType} type="button">
                {addingAddrType ? 'Creating...' : 'Create'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
