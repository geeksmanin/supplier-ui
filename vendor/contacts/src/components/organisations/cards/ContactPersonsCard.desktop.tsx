import React, { useState } from 'react';
import { Users, Plus, Check, X, Phone, Mail, Copy } from 'lucide-react';
import { useBusinessProfileAgent } from '../../../hooks/useBusinessProfileAgent';
import { ContactPersonsCardProps } from './types';
import './ProfileAgentCards.css';

export const ContactPersonsCardDesktop: React.FC<ContactPersonsCardProps> = ({
  organisationId,
  persons = [],
  onPersonSaved,
}) => {
  const { saveContactPerson, loading } = useBusinessProfileAgent();
  const [isAdding, setIsAdding] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [designation, setDesignation] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [isPoc, setIsPoc] = useState(true);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleSave = async () => {
    if (!firstName.trim() || !phone.trim()) return;
    const payload = {
      first_name: firstName.trim(),
      last_name: lastName.trim(),
      designation: designation.trim() || 'Key Contact',
      phone_number: phone.trim(),
      email: email.trim(),
      is_poc: isPoc,
      is_primary: persons.length === 0,
    };
    const saved = await saveContactPerson(organisationId, payload);
    if (saved && onPersonSaved) {
      onPersonSaved(saved);
    }
    setFirstName('');
    setLastName('');
    setDesignation('');
    setPhone('');
    setEmail('');
    setIsAdding(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Escape') {
      setIsAdding(false);
    }
  };

  const handleCopy = (key: string, val: string) => {
    navigator.clipboard.writeText(val);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  return (
    <div className="profile-card-container" onKeyDown={isAdding ? handleKeyDown : undefined}>
      <div className="profile-card-header">
        <div className="profile-card-header-left">
          <div className="profile-card-icon-wrap profile-card-icon-contact">
            <Users size={18} />
          </div>
          <div>
            <h5 className="profile-card-title">Authorized Signatories & POCs ({persons.length})</h5>
            <span className="profile-card-subtitle">Key personnel and representatives</span>
          </div>
        </div>

        {!isAdding && (
          <button type="button" onClick={() => setIsAdding(true)} className="profile-card-btn-action">
            <Plus size={14} /> Add Person
          </button>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {persons.map((p, idx) => {
          const itemKey = p.id || String(idx);
          return (
            <div key={itemKey} className="profile-card-item-box">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2px' }}>
                <span className="profile-card-addr-title">
                  {p.first_name} {p.last_name || ''}
                </span>
                <div style={{ display: 'flex', gap: '4px' }}>
                  {p.is_primary && (
                    <span className="profile-card-badge-pill profile-card-badge-primary-poc">Primary</span>
                  )}
                  {p.is_poc && (
                    <span className="profile-card-badge-pill profile-card-badge-poc">POC</span>
                  )}
                </div>
              </div>
              {p.designation && <div className="profile-card-addr-sub" style={{ marginBottom: '4px' }}>{p.designation}</div>}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', fontSize: '11px', marginTop: '4px' }}>
                {p.phone_number && (
                  <span
                    onClick={() => handleCopy(`tel-${itemKey}`, p.phone_number)}
                    title="Click to copy phone"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', cursor: 'pointer' }}
                    className="profile-card-addr-sub"
                  >
                    <Phone size={11} /> {p.phone_number}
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
            </div>
          );
        })}
      </div>

      {isAdding && (
        <div style={{ marginTop: '12px', paddingTop: '10px', borderTop: '1px solid #f3f4f6' }}>
          <div className="profile-card-grid-2" style={{ marginBottom: '6px' }}>
            <input
              type="text"
              placeholder="First Name *"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="profile-card-input profile-card-input-desktop"
            />
            <input
              type="text"
              placeholder="Last Name"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="profile-card-input profile-card-input-desktop"
            />
          </div>
          <div className="profile-card-form-group">
            <input
              type="text"
              placeholder="Designation (e.g. Director, Pharmacist)"
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
              className="profile-card-input profile-card-input-desktop"
            />
          </div>
          <div className="profile-card-grid-2" style={{ marginBottom: '8px' }}>
            <input
              type="tel"
              placeholder="Phone Number *"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="profile-card-input profile-card-input-desktop"
            />
            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="profile-card-input profile-card-input-desktop"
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

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="profile-card-btn-cancel profile-card-btn-cancel-desktop"
            >
              <X size={13} /> Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={loading || !firstName.trim() || !phone.trim()}
              className="profile-card-btn-save profile-card-btn-desktop"
            >
              <Check size={13} /> Save Person
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

