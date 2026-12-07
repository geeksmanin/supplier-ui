import React from 'react';
import { User, Plus, Trash2, CheckCircle2, Star } from 'lucide-react';
import { ContactPersonItemData } from './CreateOrganisationCard.types';

export interface CreateOrgContactsSectionProps {
  contacts: ContactPersonItemData[];
  draftContactName: string;
  setDraftContactName: (v: string) => void;
  draftContactDesignation: string;
  setDraftContactDesignation: (v: string) => void;
  draftContactDepartment: string;
  setDraftContactDepartment: (v: string) => void;
  draftContactPhone: string;
  setDraftContactPhone: (v: string) => void;
  draftContactEmail: string;
  setDraftContactEmail: (v: string) => void;
  draftContactIsPrimary: boolean;
  setDraftContactIsPrimary: (v: boolean) => void;
  handleAddContact: () => void;
  handleRemoveContact: (idx: number) => void;
  handleSetPrimaryContact: (idx: number) => void;
}

export const CreateOrgContactsSection: React.FC<CreateOrgContactsSectionProps> = ({
  contacts,
  draftContactName,
  setDraftContactName,
  draftContactDesignation,
  setDraftContactDesignation,
  draftContactDepartment,
  setDraftContactDepartment,
  draftContactPhone,
  setDraftContactPhone,
  draftContactEmail,
  setDraftContactEmail,
  draftContactIsPrimary,
  setDraftContactIsPrimary,
  handleAddContact,
  handleRemoveContact,
  handleSetPrimaryContact,
}) => {
  return (
    <div className="business-create-section">
      <div className="business-section-title">
        <User size={16} color="var(--primary, #008069)" />
        <span>5. Linked Contact Persons & Key Authorised Signatories ({contacts.length})</span>
      </div>

      {/* Inline Entry Bar */}
      <div style={{ background: 'var(--bg-secondary)', padding: 14, borderRadius: 10, border: '1px solid var(--border-color)', marginBottom: 14 }}>
        <div className="business-form-grid-3" style={{ marginBottom: 10 }}>
          <div className="business-field-group">
            <label className="business-field-label">Contact Person Name</label>
            <input
              type="text"
              value={draftContactName}
              onChange={(e) => setDraftContactName(e.target.value)}
              placeholder="e.g. Rajesh Sharma"
              className="business-field-input"
            />
          </div>

          <div className="business-field-group">
            <label className="business-field-label">Corporate Designation</label>
            <input
              type="text"
              value={draftContactDesignation}
              onChange={(e) => setDraftContactDesignation(e.target.value)}
              placeholder="e.g. Director / Purchase Head"
              className="business-field-input"
            />
          </div>

          <div className="business-field-group">
            <label className="business-field-label">Department (Optional)</label>
            <input
              type="text"
              value={draftContactDepartment}
              onChange={(e) => setDraftContactDepartment(e.target.value)}
              placeholder="e.g. Procurement / Finance"
              className="business-field-input"
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div className="business-field-group" style={{ flex: 1, minWidth: 160 }}>
            <label className="business-field-label">Direct Mobile / Phone</label>
            <input
              type="tel"
              value={draftContactPhone}
              onChange={(e) => setDraftContactPhone(e.target.value)}
              placeholder="e.g. 9876543210"
              className="business-field-input"
            />
          </div>

          <div className="business-field-group" style={{ flex: 1, minWidth: 180 }}>
            <label className="business-field-label">Direct Email</label>
            <input
              type="email"
              value={draftContactEmail}
              onChange={(e) => setDraftContactEmail(e.target.value)}
              placeholder="e.g. rajesh@company.com"
              className="business-field-input"
            />
          </div>

          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-secondary)', cursor: 'pointer', paddingBottom: 10 }}>
            <input
              type="checkbox"
              checked={draftContactIsPrimary}
              onChange={(e) => setDraftContactIsPrimary(e.target.checked)}
            />
            Primary POC
          </label>

          <button
            type="button"
            onClick={handleAddContact}
            className="business-btn-create"
            style={{ padding: '9px 18px', fontSize: 13, height: 40, whiteSpace: 'nowrap' }}
          >
            <Plus size={14} /> Add Contact
          </button>
        </div>
      </div>

      {/* Added Contacts Table */}
      {contacts.length > 0 && (
        <div style={{ overflowX: 'auto', border: '1px solid var(--border-color)', borderRadius: 8 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                <th style={{ padding: '8px 12px', fontWeight: 600 }}>Name</th>
                <th style={{ padding: '8px 12px', fontWeight: 600 }}>Designation</th>
                <th style={{ padding: '8px 12px', fontWeight: 600 }}>Department</th>
                <th style={{ padding: '8px 12px', fontWeight: 600 }}>Phone</th>
                <th style={{ padding: '8px 12px', fontWeight: 600 }}>Email</th>
                <th style={{ padding: '8px 12px', fontWeight: 600, textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {contacts.map((contact, idx) => (
                <tr key={contact.id || idx} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: '8px 12px', fontWeight: 600, color: 'var(--text-primary)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span>{contact.name}</span>
                      {contact.is_primary && (
                        <span style={{ display: 'inline-block', padding: '1px 6px', borderRadius: 4, background: 'var(--primary-light)', fontSize: 10, color: 'var(--primary)', fontWeight: 700 }}>
                          PRIMARY
                        </span>
                      )}
                    </div>
                  </td>
                  <td style={{ padding: '8px 12px', color: 'var(--text-secondary)' }}>
                    {contact.designation || '—'}
                  </td>
                  <td style={{ padding: '8px 12px', color: 'var(--text-secondary)' }}>
                    {contact.department || '—'}
                  </td>
                  <td style={{ padding: '8px 12px', color: 'var(--text-secondary)' }}>
                    {contact.phone || '—'}
                  </td>
                  <td style={{ padding: '8px 12px', color: 'var(--text-secondary)' }}>
                    {contact.email || '—'}
                  </td>
                  <td style={{ padding: '8px 12px', textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}>
                      {!contact.is_primary && (
                        <button
                          type="button"
                          onClick={() => handleSetPrimaryContact(idx)}
                          title="Make Primary Contact"
                          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', fontSize: 11, fontWeight: 600 }}
                        >
                          Set Primary
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleRemoveContact(idx)}
                        title="Remove contact"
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
