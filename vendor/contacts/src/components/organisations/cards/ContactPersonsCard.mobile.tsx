import React, { useState } from 'react';
import { Users, Plus, Check, X, Phone, Mail } from 'lucide-react';
import { useBusinessProfileAgent } from '../../../hooks/useBusinessProfileAgent';
import { ContactPersonsCardProps } from './types';
import './ProfileAgentCards.css';

export const ContactPersonsCardMobile: React.FC<ContactPersonsCardProps> = ({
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

  return (
    <div className="profile-card-container">
      <div className="profile-card-header">
        <div className="profile-card-header-left" style={{ gap: '10px' }}>
          <div
            className="profile-card-icon-wrap profile-card-icon-contact"
            style={{ width: '40px', height: '40px', borderRadius: '10px' }}
          >
            <Users size={20} />
          </div>
          <div>
            <h5 className="profile-card-title" style={{ fontSize: '15px' }}>
              Signatories & POCs ({persons.length})
            </h5>
            <span className="profile-card-subtitle">Key personnel</span>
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
        {persons.map((p, idx) => {
          const itemKey = p.id || String(idx);
          return (
            <div key={itemKey} className="profile-card-item-box" style={{ padding: '12px 14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span className="profile-card-addr-title" style={{ fontSize: '14px' }}>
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
              {p.designation && (
                <div className="profile-card-addr-sub" style={{ fontSize: '12px', marginBottom: '8px' }}>
                  {p.designation}
                </div>
              )}
              <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                {p.phone_number && (
                  <a
                    href={`tel:${p.phone_number}`}
                    className="profile-card-btn-action"
                    style={{
                      minHeight: '40px',
                      padding: '0 12px',
                      borderRadius: '8px',
                      backgroundColor: 'rgba(0, 122, 255, 0.08)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      textDecoration: 'none',
                      fontSize: '12px',
                    }}
                  >
                    <Phone size={13} /> {p.phone_number}
                  </a>
                )}
                {p.email && (
                  <a
                    href={`mailto:${p.email}`}
                    className="profile-card-btn-action"
                    style={{
                      minHeight: '40px',
                      padding: '0 12px',
                      borderRadius: '8px',
                      backgroundColor: 'rgba(0, 122, 255, 0.08)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      textDecoration: 'none',
                      fontSize: '12px',
                    }}
                  >
                    <Mail size={13} /> Email
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {isAdding && (
        <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #f3f4f6' }}>
          <div className="profile-card-form-group">
            <input
              type="text"
              placeholder="First Name *"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="profile-card-input profile-card-input-mobile"
            />
          </div>
          <div className="profile-card-form-group">
            <input
              type="text"
              placeholder="Last Name"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="profile-card-input profile-card-input-mobile"
            />
          </div>
          <div className="profile-card-form-group">
            <input
              type="text"
              placeholder="Designation (e.g. Director, Pharmacist)"
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
              className="profile-card-input profile-card-input-mobile"
            />
          </div>
          <div className="profile-card-form-group">
            <input
              type="tel"
              placeholder="Phone Number *"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="profile-card-input profile-card-input-mobile"
            />
          </div>
          <div className="profile-card-form-group">
            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="profile-card-input profile-card-input-mobile"
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minHeight: '44px', marginBottom: '12px' }}>
            <input
              type="checkbox"
              id="is_poc_chk_mob"
              checked={isPoc}
              onChange={(e) => setIsPoc(e.target.checked)}
              style={{ width: '18px', height: '18px', borderRadius: '4px' }}
            />
            <label htmlFor="is_poc_chk_mob" className="profile-card-checkbox-label" style={{ fontSize: '13px' }}>
              Authorized Point of Contact (POC)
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
              disabled={loading || !firstName.trim() || !phone.trim()}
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

