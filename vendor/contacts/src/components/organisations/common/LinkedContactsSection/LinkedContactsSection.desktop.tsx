import React, { useState, useEffect } from 'react';
import { Users, Plus, Trash2, CheckCircle2, Link2 } from 'lucide-react';
import { useToast } from '@geeksman/core-ui';
import { LinkedContactItem, LinkedContactsSectionProps } from './LinkedContactsSection.types';
import { orgFormStyles } from '../../OrganisationForm.styles';

export const LinkedContactsSectionDesktop: React.FC<LinkedContactsSectionProps> = ({
  contacts = [],
  onChange,
  disabled = false,
  onSearchByPhone,
  title = 'Linked Contact Persons & Designations',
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
  const [searchingPhone, setSearchingPhone] = useState(false);

  useEffect(() => {
    if (!onSearchByPhone) return;
    const cleanDigits = draftPhone.replace(/\D/g, '');
    if (cleanDigits.length < 10) {
      setPhoneMatch(null);
      return;
    }

    let isMounted = true;
    const timer = setTimeout(async () => {
      setSearchingPhone(true);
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
      } finally {
        if (isMounted) setSearchingPhone(false);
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
    <div style={{ marginBottom: 20 }}>
      <div style={orgFormStyles.sectionTitleWrap}>
        <Users size={18} color="#2563EB" />
        <span style={orgFormStyles.sectionTitle}>
          {title} ({contacts.length})
        </span>
      </div>

      {/* Entry Bar */}
      <div
        style={{
          backgroundColor: '#F8FAFC',
          border: '1px solid #E2E8F0',
          borderRadius: 12,
          padding: '16px',
          marginBottom: 16,
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '12px',
            alignItems: 'flex-end',
          }}
        >
          {/* Contact Person Name */}
          <div>
            <label style={orgFormStyles.labelStyle}>Contact Person Name *</label>
            <input
              type="text"
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              placeholder="e.g. Priya Sharma"
              disabled={disabled}
              style={orgFormStyles.inputStyle}
            />
          </div>

          {/* Corporate Designation */}
          <div>
            <label style={orgFormStyles.labelStyle}>Corporate Designation</label>
            <input
              type="text"
              value={draftDesignation}
              onChange={(e) => setDraftDesignation(e.target.value)}
              placeholder="e.g. Director / Head of Accounts"
              disabled={disabled}
              style={orgFormStyles.inputStyle}
            />
          </div>

          {/* Department */}
          <div>
            <label style={orgFormStyles.labelStyle}>Department (Optional)</label>
            <input
              type="text"
              value={draftDepartment}
              onChange={(e) => setDraftDepartment(e.target.value)}
              placeholder="e.g. Finance / Logistics"
              disabled={disabled}
              style={orgFormStyles.inputStyle}
            />
          </div>

          {/* Phone with Auto-Check */}
          <div>
            <label style={orgFormStyles.labelStyle}>Direct Phone</label>
            <input
              type="tel"
              value={draftPhone}
              onChange={(e) => setDraftPhone(e.target.value)}
              placeholder="e.g. 9876543210"
              disabled={disabled}
              style={orgFormStyles.inputStyle}
            />
          </div>

          {/* Direct Email */}
          <div>
            <label style={orgFormStyles.labelStyle}>Direct Email</label>
            <input
              type="email"
              value={draftEmail}
              onChange={(e) => setDraftEmail(e.target.value)}
              placeholder="e.g. priya@company.com"
              disabled={disabled}
              style={orgFormStyles.inputStyle}
            />
          </div>

          {/* Primary Checkbox & Add Button */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <label
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '13px',
                fontWeight: 600,
                color: '#334155',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              <input
                type="checkbox"
                checked={draftIsPrimary}
                onChange={(e) => setDraftIsPrimary(e.target.checked)}
                disabled={disabled}
              />
              Primary
            </label>

            <button
              type="button"
              onClick={handleAddContact}
              disabled={disabled || !draftName.trim()}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                padding: '10px 18px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: disabled || !draftName.trim() ? '#94A3B8' : '#2563EB',
                color: '#FFFFFF',
                fontWeight: 600,
                fontSize: '13px',
                cursor: disabled || !draftName.trim() ? 'not-allowed' : 'pointer',
                whiteSpace: 'nowrap',
                height: '42px',
                flex: 1,
              }}
            >
              <Plus size={16} /> Add Contact
            </button>
          </div>
        </div>

        {/* Phone Match Auto-Fill Notification */}
        {phoneMatch && (
          <div
            style={{
              marginTop: 10,
              padding: '8px 12px',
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
              ✨ Found existing contact in directory: <strong>{phoneMatch.name}</strong>
              {phoneMatch.designation ? ` (${phoneMatch.designation})` : ''}
            </span>
            <button
              type="button"
              onClick={handleApplyPhoneMatch}
              style={{
                padding: '3px 8px',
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
              <Link2 size={12} /> Auto-Fill Details
            </button>
          </div>
        )}
      </div>

      {/* Linked Contacts Table */}
      {contacts.length > 0 ? (
        <div
          style={{
            border: '1px solid #E2E8F0',
            borderRadius: 10,
            overflow: 'hidden',
            backgroundColor: '#FFFFFF',
          }}
        >
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <thead>
              <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0', textAlign: 'left' }}>
                <th style={{ padding: '10px 14px', color: '#64748B', fontWeight: 600 }}>Name</th>
                <th style={{ padding: '10px 14px', color: '#64748B', fontWeight: 600 }}>Designation</th>
                <th style={{ padding: '10px 14px', color: '#64748B', fontWeight: 600 }}>Department</th>
                <th style={{ padding: '10px 14px', color: '#64748B', fontWeight: 600 }}>Phone</th>
                <th style={{ padding: '10px 14px', color: '#64748B', fontWeight: 600 }}>Email</th>
                <th style={{ padding: '10px 14px', color: '#64748B', fontWeight: 600, textAlign: 'center' }}>
                  Role
                </th>
                <th style={{ padding: '10px 14px', color: '#64748B', fontWeight: 600, textAlign: 'right' }}>
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {contacts.map((c, idx) => (
                <tr
                  key={c.id || idx}
                  style={{
                    borderBottom: idx === contacts.length - 1 ? 'none' : '1px solid #F1F5F9',
                  }}
                >
                  <td style={{ padding: '10px 14px', fontWeight: 600, color: '#1E293B' }}>{c.name}</td>
                  <td style={{ padding: '10px 14px', color: '#334155' }}>{c.designation || '—'}</td>
                  <td style={{ padding: '10px 14px', color: '#64748B' }}>{c.department || '—'}</td>
                  <td style={{ padding: '10px 14px', color: '#334155', fontFamily: 'monospace' }}>
                    {c.phone || '—'}
                  </td>
                  <td style={{ padding: '10px 14px', color: '#334155' }}>{c.email || '—'}</td>
                  <td style={{ padding: '10px 14px', textAlign: 'center' }}>
                    <button
                      type="button"
                      onClick={() => handleTogglePrimary(idx)}
                      disabled={disabled}
                      style={{
                        padding: '2px 8px',
                        borderRadius: 6,
                        border: 'none',
                        fontSize: '11px',
                        fontWeight: 600,
                        cursor: disabled ? 'not-allowed' : 'pointer',
                        backgroundColor: c.is_primary ? '#DCFCE7' : '#F1F5F9',
                        color: c.is_primary ? '#15803D' : '#64748B',
                      }}
                    >
                      {c.is_primary ? '★ Primary POC' : 'Set Primary'}
                    </button>
                  </td>
                  <td style={{ padding: '10px 14px', textAlign: 'right' }}>
                    <button
                      type="button"
                      onClick={() => handleRemoveContact(idx)}
                      disabled={disabled}
                      style={{
                        background: 'none',
                        border: 'none',
                        padding: '4px',
                        color: '#EF4444',
                        cursor: disabled ? 'not-allowed' : 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                      }}
                      title="Remove Contact"
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div
          style={{
            border: '1px dashed #CBD5E1',
            borderRadius: 10,
            padding: '16px',
            textAlign: 'center',
            color: '#64748B',
            fontSize: '13px',
            backgroundColor: '#F8FAFC',
          }}
        >
          No additional contact persons linked yet. Add key personnel, department heads, or accounts in-charge above.
        </div>
      )}
    </div>
  );
};
