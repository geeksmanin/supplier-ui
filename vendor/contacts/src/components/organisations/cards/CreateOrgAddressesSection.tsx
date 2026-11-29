import React from 'react';
import { MapPin, Plus, Trash2, Edit2, Loader2, Check } from 'lucide-react';
import { Select, SelectOption, INDIAN_STATES_GST_OPTIONS } from '@geeksman/core-ui';
import { AddressItemData } from './CreateOrganisationCard.types';
import { ADDRESS_TYPE_OPTIONS } from '../hooks/useOrganisationFormCard';

export interface CreateOrgAddressesSectionProps {
  addresses: AddressItemData[];
  addressTypeOptions?: SelectOption[];
  draftAddrType: string;
  setDraftAddrType: (v: string) => void;
  draftAddrLine: string;
  setDraftAddrLine: (v: string) => void;
  draftAddrLine2: string;
  setDraftAddrLine2: (v: string) => void;
  draftAddrCity: string;
  setDraftAddrCity: (v: string) => void;
  draftAddrDistrict: string;
  setDraftAddrDistrict: (v: string) => void;
  draftAddrState: string;
  setDraftAddrState: (v: string) => void;
  draftAddrPin: string;
  handlePincodeChange: (pin: string) => void;
  loadingPostal: boolean;
  editingAddressIndex: number | null;
  handleSaveAddress: () => void;
  handleEditAddress: (idx: number) => void;
  handleCancelAddressEdit: () => void;
  handleRemoveAddress: (idx: number) => void;
}

export const CreateOrgAddressesSection: React.FC<CreateOrgAddressesSectionProps> = ({
  addresses,
  addressTypeOptions,
  draftAddrType,
  setDraftAddrType,
  draftAddrLine,
  setDraftAddrLine,
  draftAddrLine2,
  setDraftAddrLine2,
  draftAddrCity,
  setDraftAddrCity,
  draftAddrDistrict,
  setDraftAddrDistrict,
  draftAddrState,
  setDraftAddrState,
  draftAddrPin,
  handlePincodeChange,
  loadingPostal,
  editingAddressIndex,
  handleSaveAddress,
  handleEditAddress,
  handleCancelAddressEdit,
  handleRemoveAddress,
}) => {
  return (
    <div className="business-create-section">
      <div className="business-section-title">
        <MapPin size={16} color="var(--primary, #008069)" />
        <span>3. Multiple Operating Addresses (Registered, Branch, Warehouse, Shipping) ({addresses.length})</span>
      </div>

      {editingAddressIndex !== null && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--primary-light)', borderRadius: 8, marginBottom: 12, border: '1px solid var(--border-color)' }}>
          <span style={{ fontSize: 13, color: 'var(--primary)', fontWeight: 600 }}>
            ✏️ Editing Address #{editingAddressIndex + 1} ({addresses[editingAddressIndex]?.type})
          </span>
          <button type="button" onClick={handleCancelAddressEdit} className="business-btn-update" style={{ padding: '4px 10px', fontSize: 12 }}>
            Cancel Edit
          </button>
        </div>
      )}

      {/* Inline Entry Bar */}
      <div style={{ background: 'var(--bg-secondary)', padding: 14, borderRadius: 10, border: '1px solid var(--border-color)', marginBottom: 14 }}>
        <div className="business-form-grid-3" style={{ marginBottom: 10 }}>
          <div className="business-field-group">
            <label className="business-field-label">Address Type</label>
            <Select
              options={addressTypeOptions && addressTypeOptions.length > 0 ? addressTypeOptions : ADDRESS_TYPE_OPTIONS}
              value={draftAddrType}
              onChange={(val) => setDraftAddrType(Array.isArray(val) ? val[0] : val)}
            />
          </div>

          <div className="business-field-group">
            <label className="business-field-label">Pincode (Auto-lookup)</label>
            <div style={{ position: 'relative' }}>
              <input
                type="text"
                value={draftAddrPin}
                onChange={(e) => handlePincodeChange(e.target.value)}
                placeholder="e.g. 400001"
                maxLength={6}
                className="business-field-input"
              />
              {loadingPostal && (
                <Loader2 size={14} className="animate-spin" style={{ position: 'absolute', right: 10, top: 12, color: 'var(--primary)' }} />
              )}
            </div>
          </div>

          <div className="business-field-group">
            <label className="business-field-label">State</label>
            <Select
              options={INDIAN_STATES_GST_OPTIONS}
              value={draftAddrState}
              onChange={(val) => setDraftAddrState(Array.isArray(val) ? val[0] : val)}
            />
          </div>
        </div>

        <div className="business-form-grid-3" style={{ marginBottom: 10 }}>
          <div className="business-field-group">
            <label className="business-field-label">District</label>
            <input
              type="text"
              value={draftAddrDistrict}
              onChange={(e) => setDraftAddrDistrict(e.target.value)}
              placeholder="e.g. Mumbai"
              className="business-field-input"
            />
          </div>

          <div className="business-field-group">
            <label className="business-field-label">City</label>
            <input
              type="text"
              value={draftAddrCity}
              onChange={(e) => setDraftAddrCity(e.target.value)}
              placeholder="e.g. Fort, Mumbai"
              className="business-field-input"
            />
          </div>

          <div className="business-field-group">
            <label className="business-field-label">Area / Locality</label>
            <input
              type="text"
              value={draftAddrLine2}
              onChange={(e) => setDraftAddrLine2(e.target.value)}
              placeholder="e.g. Nariman Point"
              className="business-field-input"
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
          <div className="business-field-group" style={{ flex: 1 }}>
            <label className="business-field-label">Building / Street Address</label>
            <input
              type="text"
              value={draftAddrLine}
              onChange={(e) => setDraftAddrLine(e.target.value)}
              placeholder="Building, Floor, Street name"
              className="business-field-input"
            />
          </div>

          <button
            type="button"
            onClick={handleSaveAddress}
            className="business-btn-create"
            style={{ padding: '9px 18px', fontSize: 13, height: 40, whiteSpace: 'nowrap' }}
          >
            {editingAddressIndex !== null ? (
              <>
                <Check size={14} /> Update Address
              </>
            ) : (
              <>
                <Plus size={14} /> Add Address
              </>
            )}
          </button>
        </div>
      </div>

      {/* Added Addresses Table */}
      {addresses.length > 0 && (
        <div style={{ overflowX: 'auto', border: '1px solid var(--border-color)', borderRadius: 8 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                <th style={{ padding: '8px 12px', fontWeight: 600 }}>Type</th>
                <th style={{ padding: '8px 12px', fontWeight: 600 }}>Address</th>
                <th style={{ padding: '8px 12px', fontWeight: 600 }}>City / District</th>
                <th style={{ padding: '8px 12px', fontWeight: 600 }}>State & PIN</th>
                <th style={{ padding: '8px 12px', fontWeight: 600, textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {addresses.map((addr, idx) => (
                <tr key={addr.id || idx} style={{ borderBottom: '1px solid var(--border-color)', background: editingAddressIndex === idx ? 'var(--primary-light)' : 'var(--bg-primary)' }}>
                  <td style={{ padding: '8px 12px', fontWeight: 600, color: 'var(--text-primary)' }}>
                    <span style={{ display: 'inline-block', padding: '2px 8px', borderRadius: 4, background: 'var(--bg-secondary)', fontSize: 11, color: 'var(--text-secondary)' }}>
                      {addr.type}
                    </span>
                    {addr.isPrimary && (
                      <span style={{ marginLeft: 6, display: 'inline-block', padding: '2px 6px', borderRadius: 4, background: 'var(--primary-light)', fontSize: 10, color: 'var(--primary)', fontWeight: 700 }}>
                        PRIMARY
                      </span>
                    )}
                  </td>
                  <td style={{ padding: '8px 12px', color: 'var(--text-secondary)' }}>
                    {addr.line1} {addr.line2 ? `, ${addr.line2}` : ''}
                  </td>
                  <td style={{ padding: '8px 12px', color: 'var(--text-secondary)' }}>
                    {addr.city || addr.district || '—'}
                  </td>
                  <td style={{ padding: '8px 12px', color: 'var(--text-secondary)' }}>
                    {addr.state} {addr.pinCode ? `(${addr.pinCode})` : ''}
                  </td>
                  <td style={{ padding: '8px 12px', textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: 6 }}>
                      <button
                        type="button"
                        onClick={() => handleEditAddress(idx)}
                        title="Edit address"
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--primary)', padding: 4 }}
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveAddress(idx)}
                        title="Remove address"
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--danger)', padding: 4 }}
                      >
                        <Trash2 size={14} />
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
  );
};
