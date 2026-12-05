import React from 'react';
import { Phone, Mail, Plus, Trash2, Building2 } from 'lucide-react';
import { CustomerSelfProfileTabViewProps } from './CustomerSelfProfileTab.types';
import './CustomerSelfProfileAgent.css';

interface SelfProfileChannelsSectionProps extends CustomerSelfProfileTabViewProps {
  variant: 'desktop' | 'mobile';
}

export const SelfProfileChannelsSection: React.FC<SelfProfileChannelsSectionProps> = ({
  variant,
  formData,
  handleAddPhone,
  handlePhoneChange,
  handlePrimaryPhoneToggle,
  handleRemovePhone,
  handleAddEmail,
  handleEmailChange,
  handlePrimaryEmailToggle,
  handleRemoveEmail,
}) => {
  const isMobile = variant === 'mobile';
  const cardStyle = isMobile ? { padding: '14px' } : undefined;

  return (
    <>
      <section className="self-profile-section-card" style={cardStyle}>
        <div className="self-profile-two-col">
          <div className="self-profile-subpanel">
            <div className="self-profile-section-header" style={{ paddingBottom: '8px' }}>
              <h3 className="self-profile-section-title">
                <Phone size={15} />
                <span>Phone Numbers ({formData.phones.length})</span>
              </h3>
              <button
                type="button"
                className="self-profile-btn self-profile-btn-secondary"
                style={{ padding: '6px 12px', fontSize: '12px' }}
                onClick={handleAddPhone}
              >
                <Plus size={14} />
                <span>Add Phone</span>
              </button>
            </div>

            {formData.phones.length === 0 ? (
              <div className="self-profile-section-sub">No additional phone numbers added.</div>
            ) : (
              formData.phones.map((p) => (
                <div key={p.clientKey} className="self-profile-inline-row">
                  <input
                    type="tel"
                    className="self-profile-input"
                    style={{ flex: 1, minWidth: '140px' }}
                    placeholder="+91 9876543210"
                    value={p.phone}
                    onChange={(e) => handlePhoneChange(p.clientKey, e.target.value)}
                  />
                  <label className="self-profile-checkbox-row">
                    <input
                      type="checkbox"
                      checked={p.is_primary}
                      onChange={(e) => handlePrimaryPhoneToggle(p.clientKey, e.target.checked)}
                    />
                    <span>Primary</span>
                  </label>
                  <button
                    type="button"
                    className="self-profile-btn self-profile-btn-danger"
                    style={{ padding: '7px 10px' }}
                    onClick={() => handleRemovePhone(p.clientKey)}
                    aria-label="Remove phone number"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))
            )}
          </div>

          <div className="self-profile-subpanel">
            <div className="self-profile-section-header" style={{ paddingBottom: '8px' }}>
              <h3 className="self-profile-section-title">
                <Mail size={15} />
                <span>E-Mail IDs ({formData.emails.length})</span>
              </h3>
              <button
                type="button"
                className="self-profile-btn self-profile-btn-secondary"
                style={{ padding: '6px 12px', fontSize: '12px' }}
                onClick={handleAddEmail}
              >
                <Plus size={14} />
                <span>Add Email</span>
              </button>
            </div>

            {formData.emails.length === 0 ? (
              <div className="self-profile-section-sub">No additional email addresses added.</div>
            ) : (
              formData.emails.map((em) => (
                <div key={em.clientKey} className="self-profile-inline-row">
                  <input
                    type="email"
                    className="self-profile-input"
                    style={{ flex: 1, minWidth: '140px' }}
                    placeholder="name@company.com"
                    value={em.email}
                    onChange={(e) => handleEmailChange(em.clientKey, e.target.value)}
                  />
                  <label className="self-profile-checkbox-row">
                    <input
                      type="checkbox"
                      checked={em.is_primary}
                      onChange={(e) => handlePrimaryEmailToggle(em.clientKey, e.target.checked)}
                    />
                    <span>Primary</span>
                  </label>
                  <button
                    type="button"
                    className="self-profile-btn self-profile-btn-danger"
                    style={{ padding: '7px 10px' }}
                    onClick={() => handleRemoveEmail(em.clientKey)}
                    aria-label="Remove email address"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      <section className="self-profile-section-card" style={cardStyle}>
        <div className="self-profile-section-header">
          <h3 className="self-profile-section-title">
            <Building2 size={16} />
            <span>Linked Companies / Organisations (View Only)</span>
          </h3>
          <span className="self-profile-section-sub">
            Managed by Organisation Primary Contacts or Admins
          </span>
        </div>

        {formData.linked_organisations.length === 0 ? (
          <div className="self-profile-empty">
            You are not currently linked to any company or organisation.
          </div>
        ) : isMobile ? (
          <div className="self-address-list">
            {formData.linked_organisations.map((orgMap) => (
              <div key={orgMap.id || orgMap.organisation_id} className="self-address-item">
                <div>
                  <div className="self-address-badges">
                    <strong>{orgMap.organisation?.name || orgMap.organisation_id}</strong>
                    {orgMap.is_primary && (
                      <span className="self-address-default-badge">Primary Contact</span>
                    )}
                    {orgMap.is_poc && (
                      <span className="self-profile-pill self-profile-pill-blue">POC</span>
                    )}
                  </div>
                  <div className="self-address-text">
                    {[orgMap.designation, orgMap.department, orgMap.organisation?.code]
                      .filter(Boolean)
                      .join(' • ') || 'Member'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="self-profile-table-wrap">
            <table className="self-profile-table">
              <thead>
                <tr>
                  <th>Company / Organisation</th>
                  <th>Code</th>
                  <th>Designation</th>
                  <th>Department</th>
                  <th>Authority</th>
                </tr>
              </thead>
              <tbody>
                {formData.linked_organisations.map((orgMap) => (
                  <tr key={orgMap.id || orgMap.organisation_id}>
                    <td>
                      <strong>{orgMap.organisation?.name || orgMap.organisation_id}</strong>
                    </td>
                    <td>{orgMap.organisation?.code || '—'}</td>
                    <td>{orgMap.designation || '—'}</td>
                    <td>{orgMap.department || '—'}</td>
                    <td>
                      <div className="self-address-badges" style={{ marginBottom: 0 }}>
                        {orgMap.is_primary && (
                          <span className="self-address-default-badge">Primary Contact</span>
                        )}
                        {orgMap.is_poc && (
                          <span className="self-profile-pill self-profile-pill-blue">POC</span>
                        )}
                        {!orgMap.is_primary && !orgMap.is_poc && <span>Member</span>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
};
