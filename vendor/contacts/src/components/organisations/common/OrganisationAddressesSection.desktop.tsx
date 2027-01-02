import React from 'react';
import { Edit2, Trash2 } from 'lucide-react';
import { Select } from '@geeksman/core-ui';
import { orgFormStyles } from '../OrganisationForm.styles';

interface Props {
  additionalAddresses: any[];
  addressTypeOptions: any[];
  drafts: any;
}

export const OrganisationAddressesSectionDesktop: React.FC<Props> = ({
  additionalAddresses,
  addressTypeOptions,
  drafts,
}) => {
  const {
    editingAddressIndex,
    handleCancelAddressEdit,
    draftAddrType,
    setDraftAddrType,
    setShowAddAddrTypeModal,
    draftAddrPin,
    handlePincodeChange,
    loadingPostal,
    effectiveStateOptions,
    draftAddrState,
    setDraftAddrState,
    availableDistricts,
    draftAddrDistrict,
    setDraftAddrDistrict,
    draftAddrCity,
    setDraftAddrCity,
    availableAreas,
    draftAddrLine2,
    setDraftAddrLine2,
    draftAddrLine,
    setDraftAddrLine,
    handleSaveAddress,
    handleEditAddress,
    handleRemoveAddress,
  } = drafts;

  return (
    <div style={orgFormStyles.sectionDiv}>
      <h3 style={orgFormStyles.sectionTitle}>
        Multiple Additional Addresses (Branch, Shipping, Warehouse)
      </h3>
      <div style={orgFormStyles.inlineBox}>
        {editingAddressIndex !== null && (
          <div style={orgFormStyles.editingBanner}>
            <span>✏️ Editing Address #{editingAddressIndex + 1} ({additionalAddresses[editingAddressIndex]?.type || 'Address'})</span>
            <button type="button" onClick={handleCancelAddressEdit} style={orgFormStyles.editingCancelBtn}>
              Cancel Edit
            </button>
          </div>
        )}
        <div style={orgFormStyles.entryBar}>
          <div style={orgFormStyles.fieldCol180}>
            <Select
              placeholder="Address Type"
              options={[...(addressTypeOptions || []), { value: '__ADD_NEW_ADDRESS_TYPE__', label: '➕ Add New Address Type...' }]}
              value={draftAddrType}
              style={orgFormStyles.entrySelectStyle}
              onChange={(val) => {
                const selected = Array.isArray(val) ? val[0] : val;
                if (selected === '__ADD_NEW_ADDRESS_TYPE__') setShowAddAddrTypeModal(true);
                else setDraftAddrType(selected);
              }}
            />
          </div>

          <div style={orgFormStyles.fieldCol120}>
            <input
              type="text"
              value={draftAddrPin}
              onChange={e => handlePincodeChange(e.target.value)}
              placeholder="Pincode"
              maxLength={6}
              style={{
                ...orgFormStyles.postalInput,
                border: `1px solid ${loadingPostal ? '#3b82f6' : draftAddrPin.length === 6 ? '#22c55e' : '#cbd5e1'}`,
              }}
            />
            {loadingPostal && <span style={orgFormStyles.statusIconPending}>⏳</span>}
            {!loadingPostal && draftAddrPin.length === 6 && <span style={orgFormStyles.statusIconSuccess}>✓</span>}
          </div>

          <div style={orgFormStyles.fieldCol175}>
            <Select
              placeholder="State"
              options={effectiveStateOptions}
              value={draftAddrState}
              style={orgFormStyles.entrySelectStyle}
              onChange={(val) => setDraftAddrState(Array.isArray(val) ? val[0] : val)}
            />
          </div>

          {availableDistricts.length > 0 ? (
            <div style={orgFormStyles.fieldFlex130}>
              <Select
                placeholder="District"
                options={availableDistricts.map((d: string) => ({ value: d, label: d }))}
                value={draftAddrDistrict}
                style={orgFormStyles.entrySelectStyle}
                onChange={(val) => setDraftAddrDistrict(Array.isArray(val) ? val[0] : val)}
                onCreateOption={(newVal) => setDraftAddrDistrict(newVal.trim())}
                createOptionText={(term) => `Use: "${term}"`}
              />
            </div>
          ) : (
            <input
              type="text"
              value={draftAddrDistrict}
              onChange={e => setDraftAddrDistrict(e.target.value)}
              placeholder="District"
              style={orgFormStyles.smallInputFlex1}
            />
          )}

          <input
            type="text"
            value={draftAddrCity}
            onChange={e => setDraftAddrCity(e.target.value)}
            placeholder="City"
            style={orgFormStyles.smallInputFlex1}
          />

          {availableAreas.length > 0 ? (
            <div style={orgFormStyles.fieldFlex1}>
              <Select
                placeholder="Area / Locality"
                options={availableAreas.map((area: string) => ({ value: area, label: area }))}
                value={draftAddrLine2}
                style={orgFormStyles.entrySelectStyle}
                onChange={(val) => setDraftAddrLine2(Array.isArray(val) ? val[0] : val)}
                onCreateOption={(newVal) => setDraftAddrLine2(newVal.trim())}
                createOptionText={(term) => `Use: "${term}"`}
              />
            </div>
          ) : (
            <input
              type="text"
              value={draftAddrLine2}
              onChange={e => setDraftAddrLine2(e.target.value)}
              placeholder="Area / Locality"
              style={orgFormStyles.smallInputFlex1}
            />
          )}

          <input
            type="text"
            value={draftAddrLine}
            onChange={e => setDraftAddrLine(e.target.value)}
            placeholder="Address Line 1 (Street / Building)"
            style={orgFormStyles.smallInputFlex25}
          />

          <button
            type="button"
            onClick={handleSaveAddress}
            style={editingAddressIndex !== null ? orgFormStyles.primaryBtnUpdate : orgFormStyles.primaryBtnAdd}
          >
            {editingAddressIndex !== null ? '✓ Update Address' : '+ Add Address'}
          </button>
        </div>

        {additionalAddresses.length > 0 && (
          <table style={orgFormStyles.table}>
            <thead>
              <tr style={orgFormStyles.tableHeaderRow}>
                <th style={orgFormStyles.th}>Type</th>
                <th style={orgFormStyles.th}>Address</th>
                <th style={orgFormStyles.th}>Area</th>
                <th style={orgFormStyles.th}>State</th>
                <th style={orgFormStyles.th}>District</th>
                <th style={orgFormStyles.th}>City</th>
                <th style={orgFormStyles.th}>Pincode</th>
                <th style={orgFormStyles.thRight}>Action</th>
              </tr>
            </thead>
            <tbody>
              {additionalAddresses.map((addr, idx) => (
                <tr
                  key={addr.id || idx}
                  style={{
                    ...orgFormStyles.tr,
                    backgroundColor: editingAddressIndex === idx ? '#f0f9ff' : 'transparent',
                    transition: 'background-color 0.2s',
                  }}
                >
                  <td style={orgFormStyles.tdBold}>{addr.type}</td>
                  <td style={orgFormStyles.td}>{addr.line1}</td>
                  <td style={orgFormStyles.td}>{addr.line2 || '—'}</td>
                  <td style={orgFormStyles.td}>{addr.state || '—'}</td>
                  <td style={orgFormStyles.td}>{addr.district || '—'}</td>
                  <td style={orgFormStyles.td}>{addr.city || '—'}</td>
                  <td style={orgFormStyles.td}>{addr.pinCode || '—'}</td>
                  <td style={orgFormStyles.tdRight}>
                    <div style={orgFormStyles.tableActionRow}>
                      <button
                        type="button"
                        onClick={() => handleEditAddress(idx)}
                        title="Edit Address"
                        aria-label={`Edit address ${idx + 1}`}
                        style={{ ...orgFormStyles.iconEditBtn, color: editingAddressIndex === idx ? '#16a34a' : '#2563eb' }}
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveAddress(idx)}
                        title="Remove Address"
                        aria-label={`Remove address ${idx + 1}`}
                        style={orgFormStyles.trashBtn}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
