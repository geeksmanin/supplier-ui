import React, { useState } from 'react';
import { MapPin, Plus, Check, X, Copy } from 'lucide-react';
import { useBusinessProfileAgent } from '../../../hooks/useBusinessProfileAgent';
import { AddressListCardProps } from './types';
import './ProfileAgentCards.css';

export const AddressListCardMobile: React.FC<AddressListCardProps> = ({
  organisationId,
  addresses = [],
  onAddressSaved,
}) => {
  const { saveAddress, loading } = useBusinessProfileAgent();
  const [isAdding, setIsAdding] = useState(false);
  const [line1, setLine1] = useState('');
  const [line2, setLine2] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pincode, setPincode] = useState('');
  const [type, setType] = useState<'BILLING' | 'SHIPPING'>('BILLING');
  const [isDefault, setIsDefault] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleSave = async () => {
    if (!line1.trim() || !city.trim() || !state.trim()) return;
    const payload = {
      address_line1: line1.trim(),
      address_line2: line2.trim(),
      city: city.trim(),
      state: state.trim(),
      postal_code: pincode.trim(),
      type,
      is_default: isDefault,
      country: 'India',
    };
    const saved = await saveAddress(organisationId, payload);
    if (saved && onAddressSaved) {
      onAddressSaved(saved);
    }
    setLine1('');
    setLine2('');
    setCity('');
    setState('');
    setPincode('');
    setIsAdding(false);
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="profile-card-container">
      <div className="profile-card-header">
        <div className="profile-card-header-left" style={{ gap: '10px' }}>
          <div
            className="profile-card-icon-wrap profile-card-icon-address"
            style={{ width: '40px', height: '40px', borderRadius: '10px' }}
          >
            <MapPin size={20} />
          </div>
          <div>
            <h5 className="profile-card-title" style={{ fontSize: '15px' }}>
              Addresses ({addresses.length})
            </h5>
            <span className="profile-card-subtitle">Billing & delivery locations</span>
          </div>
        </div>

        {!isAdding && (
          <button
            type="button"
            onClick={() => setIsAdding(true)}
            className="profile-card-btn-action"
            style={{ minHeight: '44px', padding: '0 8px', fontSize: '13px' }}
          >
            <Plus size={15} /> Add
          </button>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {addresses.map((addr, idx) => {
          const formatted = `${addr.address_line1}${addr.address_line2 ? `, ${addr.address_line2}` : ''}, ${[addr.city, addr.state, addr.postal_code].filter(Boolean).join(', ')}`;
          const itemKey = addr.id || String(idx);
          return (
            <div key={itemKey} className="profile-card-item-box" style={{ padding: '12px 14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span
                    className={`profile-card-badge-pill ${
                      addr.type === 'BILLING' ? 'profile-card-badge-billing' : 'profile-card-badge-shipping'
                    }`}
                  >
                    {addr.type}
                  </span>
                  {addr.is_default && (
                    <span className="profile-card-badge-pill profile-card-badge-default">Default</span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(itemKey, formatted)}
                  className="profile-card-btn-action profile-card-copy-btn"
                  style={{ minHeight: '36px', padding: '0 6px' }}
                >
                  <Copy size={14} />
                  {copiedId === itemKey && <span className="profile-card-copied-text">Copied</span>}
                </button>
              </div>
              <div className="profile-card-addr-title">
                {addr.address_line1} {addr.address_line2 ? `, ${addr.address_line2}` : ''}
              </div>
              <div className="profile-card-addr-sub">
                {[addr.city, addr.state, addr.postal_code].filter(Boolean).join(', ')}
              </div>
            </div>
          );
        })}
      </div>

      {isAdding && (
        <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #f3f4f6' }}>
          <div className="profile-card-toggle-group">
            <button
              type="button"
              onClick={() => setType('BILLING')}
              className={`profile-card-toggle-btn profile-card-toggle-btn-mobile ${
                type === 'BILLING' ? 'active' : ''
              }`}
            >
              Billing
            </button>
            <button
              type="button"
              onClick={() => setType('SHIPPING')}
              className={`profile-card-toggle-btn profile-card-toggle-btn-mobile ${
                type === 'SHIPPING' ? 'active' : ''
              }`}
            >
              Shipping
            </button>
          </div>

          <div className="profile-card-form-group">
            <input
              type="text"
              placeholder="Address Line 1 *"
              value={line1}
              onChange={(e) => setLine1(e.target.value)}
              className="profile-card-input profile-card-input-mobile"
            />
          </div>
          <div className="profile-card-form-group">
            <input
              type="text"
              placeholder="Address Line 2"
              value={line2}
              onChange={(e) => setLine2(e.target.value)}
              className="profile-card-input profile-card-input-mobile"
            />
          </div>
          <div className="profile-card-form-group">
            <input
              type="text"
              placeholder="City *"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="profile-card-input profile-card-input-mobile"
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '8px' }}>
            <input
              type="text"
              placeholder="State *"
              value={state}
              onChange={(e) => setState(e.target.value)}
              className="profile-card-input profile-card-input-mobile"
            />
            <input
              type="text"
              placeholder="Pincode"
              value={pincode}
              onChange={(e) => setPincode(e.target.value)}
              className="profile-card-input profile-card-input-mobile"
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minHeight: '44px', marginBottom: '12px' }}>
            <input
              type="checkbox"
              id="is_default_addr_mob"
              checked={isDefault}
              onChange={(e) => setIsDefault(e.target.checked)}
              style={{ width: '18px', height: '18px', borderRadius: '4px' }}
            />
            <label htmlFor="is_default_addr_mob" className="profile-card-checkbox-label" style={{ fontSize: '13px' }}>
              Set as default {type.toLowerCase()} address
            </label>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="profile-card-btn-cancel profile-card-btn-cancel-mobile"
              style={{ flex: 1, justifyContent: 'center' }}
            >
              <X size={15} /> Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={loading || !line1.trim() || !city.trim() || !state.trim()}
              className="profile-card-btn-save profile-card-btn-mobile"
              style={{ flex: 1, justifyContent: 'center' }}
            >
              <Check size={15} /> Save
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
