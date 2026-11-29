import React, { useState, useEffect } from 'react';
import { Users, Plus, Trash2, Link2 } from 'lucide-react';
import { useToast } from '@geeksman/core-ui';
import { LinkedContactItem, LinkedContactsSectionProps } from './LinkedContactsSection.types';

export const LinkedContactsSectionMobile: React.FC<LinkedContactsSectionProps> = ({
  contacts = [],
  onChange,
  disabled = false,
  onSearchByPhone,
  title = 'Linked Contacts',
}) => {
  const { showToast } = useToast();

  const [draftName, setDraftName] = useState('');
  const [draftDesignation, setDraftDesignation] = useState('');
  const [draftDepartment, setDraftDepartment] = useState('');
  const [draftPhone, setDraftPhone] = useState('');
  const [draftEmail, setDraftEmail] = useState('');
  const [draftIsPrimary, setDraftIsPrimary] = useState(false);

  // Phone-first detection
  const [phoneMatch, setPhoneMatch] = useState<any | null>(null);

  useEffect(() => {
    if (!onSearchByPhone) return;
    const cleanDigits = draftPhone.replace(/\D/g, '');
    if (cleanDigits.length < 10) {
      setPhoneMatch(null);
      return;
    }

    let isMounted = true;
    const timer = setTimeout(async () => {
      try {
        const results = await onSearchByPhone(cleanDigits);
        if (!isMounted) return;
        if (Array.isArray(results) && results.length > 0) {
          const match = results[0];
          setPhoneMatch({
            id: match.id,
            name: match.name || match.display_name || 'Contact',
            phone: match.mobile || match.phone || cleanDigits,
            email: match.email || '',
            designation: match.designation || '',
            department: match.department || '',
          });
        } else {
          setPhoneMatch(null);
        }
      } catch (err) {
        if (isMounted) setPhoneMatch(null);
      }
    }, 400);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [draftPhone, onSearchByPhone]);

  const handleApplyPhoneMatch = () => {
    if (!phoneMatch) return;
    setDraftName(phoneMatch.name);
    if (phoneMatch.email) setDraftEmail(phoneMatch.email);
    if (phoneMatch.designation) setDraftDesignation(phoneMatch.designation);
    if (phoneMatch.department) setDraftDepartment(phoneMatch.department);
    setPhoneMatch(null);
  };

  const handleAddContact = () => {
    const cleanName = draftName.trim();
    if (!cleanName) {
      showToast('Contact person name is required', 'error');
      return;
    }

    const newContact: LinkedContactItem = {
      id: String(Date.now()),
      name: cleanName,
      designation: draftDesignation.trim() || 'Key Contact',
      department: draftDepartment.trim() || undefined,
      phone: draftPhone.trim(),
      email: draftEmail.trim(),
      is_primary: draftIsPrimary,
      create_new_contact: true,
    };

    let updatedList = [...contacts];
    if (draftIsPrimary) {
      updatedList = updatedList.map((c) => ({ ...c, is_primary: false }));
    }
    updatedList.push(newContact);

    onChange(updatedList);
    setDraftName('');
    setDraftDesignation('');
    setDraftDepartment('');
    setDraftPhone('');
    setDraftEmail('');
    setDraftIsPrimary(false);
    setPhoneMatch(null);
    showToast('Contact person added', 'success');
  };

  const handleRemoveContact = (index: number) => {
    onChange(contacts.filter((_, i) => i !== index));
  };

  const handleTogglePrimary = (index: number) => {
    const updated = contacts.map((c, i) => ({
      ...c,
      is_primary: i === index,
    }));
    onChange(updated);
  };

  return (
    <div style={{ marginBottom: 16 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          marginBottom: 12,
          paddingBottom: 6,
          borderBottom: '1px solid #E2E8F0',
        }}
      >
        <Users size={16} color="#2563EB" />
        <span style={{ fontWeight: 700, fontSize: 13.5, color: '#1E293B' }}>
          {title} ({contacts.length})
        </span>
      </div>

      {/* Mobile Entry Form */}
      <div
        style={{
          backgroundColor: '#F8FAFC',
          border: '1px solid #E2E8F0',
          borderRadius: 12,
          padding: '14px',
          marginBottom: 14,
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
        }}
      >
        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
            Contact Name *
          </label>
          <input
            type="text"
            value={draftName}
            onChange={(e) => setDraftName(e.target.value)}
            placeholder="e.g. Priya Sharma"
            disabled={disabled}
            style={{
              width: '100%',
              height: 44,
              padding: '0 12px',
              fontSize: 13.5,
              borderRadius: 8,
              border: '1.5px solid #CBD5E1',
              backgroundColor: '#FFFFFF',
              boxSizing: 'border-box',
            }}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
            Corporate Designation
          </label>
          <input
            type="text"
            value={draftDesignation}
            onChange={(e) => setDraftDesignation(e.target.value)}
            placeholder="e.g. Director"
            disabled={disabled}
            style={{
              width: '100%',
              height: 44,
              padding: '0 12px',
              fontSize: 13.5,
              borderRadius: 8,
              border: '1px solid #CBD5E1',
              backgroundColor: '#FFFFFF',
              boxSizing: 'border-box',
            }}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
            Direct Phone
          </label>
          <input
            type="tel"
            value={draftPhone}
            onChange={(e) => setDraftPhone(e.target.value)}
            placeholder="e.g. 9876543210"
            disabled={disabled}
            style={{
              width: '100%',
              height: 44,
              padding: '0 12px',
              fontSize: 13.5,
              borderRadius: 8,
              border: '1.5px solid #CBD5E1',
              backgroundColor: '#FFFFFF',
              boxSizing: 'border-box',
            }}
          />
        </div>

        {phoneMatch && (
          <div
            style={{
              padding: '8px 10px',
              backgroundColor: '#ECFDF5',
              border: '1px solid #A7F3D0',
              borderRadius: 8,
              fontSize: 12,
              color: '#065F46',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
            }}
          >
            <span>
              ✨ Found: <strong>{phoneMatch.name}</strong>
            </span>
            <button
              type="button"
              onClick={handleApplyPhoneMatch}
              style={{
                padding: '4px 8px',
                backgroundColor: '#059669',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: 4,
                fontSize: 11,
                fontWeight: 600,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <Link2 size={12} /> Auto-Fill
            </button>
          </div>
        )}

        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
            Direct Email
          </label>
          <input
            type="email"
            value={draftEmail}
            onChange={(e) => setDraftEmail(e.target.value)}
            placeholder="e.g. contact@company.com"
            disabled={disabled}
            style={{
              width: '100%',
              height: 44,
              padding: '0 12px',
              fontSize: 13.5,
              borderRadius: 8,
              border: '1px solid #CBD5E1',
              backgroundColor: '#FFFFFF',
              boxSizing: 'border-box',
            }}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 }}>
          <label
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 13,
              fontWeight: 600,
              color: '#334155',
            }}
          >
            <input
              type="checkbox"
              checked={draftIsPrimary}
              onChange={(e) => setDraftIsPrimary(e.target.checked)}
              disabled={disabled}
            />
            Primary Contact
          </label>

          <button
            type="button"
            onClick={handleAddContact}
            disabled={disabled || !draftName.trim()}
            style={{
              padding: '10px 18px',
              borderRadius: 8,
              border: 'none',
              backgroundColor: disabled || !draftName.trim() ? '#94A3B8' : '#2563EB',
              color: '#FFFFFF',
              fontSize: 13,
              fontWeight: 600,
              cursor: disabled || !draftName.trim() ? 'not-allowed' : 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <Plus size={15} /> Add Contact
          </button>
        </div>
      </div>

      {/* Cards List */}
      {contacts.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {contacts.map((c, idx) => (
            <div
              key={c.id || idx}
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #E2E8F0',
                borderRadius: 10,
                padding: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
              }}
            >
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                  <span style={{ fontWeight: 700, fontSize: 13.5, color: '#0F172A' }}>{c.name}</span>
                  {c.is_primary && (
                    <span
                      style={{
                        padding: '1px 6px',
                        borderRadius: 4,
                        backgroundColor: '#DCFCE7',
                        color: '#15803D',
                        fontSize: 10,
                        fontWeight: 700,
                      }}
                    >
                      Primary
                    </span>
                  )}
                </div>
                <div style={{ fontSize: 12, color: '#334155' }}>{c.designation || 'Key Contact'}</div>
                <div style={{ fontSize: 11, color: '#64748B', marginTop: 2 }}>
                  {c.phone || 'No phone'} {c.email ? `• ${c.email}` : ''}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <button
                  type="button"
                  onClick={() => handleTogglePrimary(idx)}
                  disabled={disabled}
                  style={{
                    padding: '4px 8px',
                    borderRadius: 6,
                    border: '1px solid #E2E8F0',
                    fontSize: 11,
                    fontWeight: 600,
                    backgroundColor: c.is_primary ? '#DCFCE7' : '#FFFFFF',
                    color: c.is_primary ? '#15803D' : '#64748B',
                    cursor: disabled ? 'not-allowed' : 'pointer',
                  }}
                >
                  {c.is_primary ? '★ Primary' : 'Set Primary'}
                </button>
                <button
                  type="button"
                  onClick={() => handleRemoveContact(idx)}
                  disabled={disabled}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 6,
                    color: '#EF4444',
                    cursor: disabled ? 'not-allowed' : 'pointer',
                  }}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div
          style={{
            border: '1px dashed #CBD5E1',
            borderRadius: 10,
            padding: 14,
            textAlign: 'center',
            color: '#64748B',
            fontSize: 12,
            backgroundColor: '#F8FAFC',
          }}
        >
          No linked contacts added yet.
        </div>
      )}
    </div>
  );
};
