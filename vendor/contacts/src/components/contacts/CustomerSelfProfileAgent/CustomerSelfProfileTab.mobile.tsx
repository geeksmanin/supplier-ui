import React from 'react';
import { User, Phone, Briefcase, Save, RotateCcw, RefreshCw } from 'lucide-react';
import { Select, resolveMediaUrl } from '@geeksman/core-ui';
import { GENDER_OPTIONS, LANGUAGE_OPTIONS } from './CustomerSelfProfileAgent.types';
import {
  CustomerSelfProfileTabViewProps,
  SELF_PROFILE_CONTACT_FIELDS,
} from './CustomerSelfProfileTab.types';
import './CustomerSelfProfileAgent.css';

export const CustomerSelfProfileTabMobile: React.FC<CustomerSelfProfileTabViewProps> = ({
  loading,
  profile,
  formData,
  savingProfile,
  initials,
  handleFieldChange,
  handleResetProfile,
  handleSaveProfile,
  refreshProfile,
}) => {
  return (
    <div className="self-profile-page self-profile-page-mobile">
      <form className="self-profile-container" onSubmit={handleSaveProfile}>
        <div className="self-profile-hero-card self-profile-hero-mobile">
          <div className="self-profile-avatar">
            {formData.photo ? (
              <img
                src={resolveMediaUrl(formData.photo)}
                alt={formData.display_name || 'Customer Avatar'}
                className="self-profile-avatar-img"
              />
            ) : (
              initials || <User size={22} />
            )}
          </div>

          <div className="self-profile-hero-meta" style={{ minWidth: 0 }}>
            <h2 className="self-profile-hero-name" style={{ fontSize: '16px' }}>
              {formData.display_name || 'Customer Profile'}
            </h2>
            <div className="self-profile-hero-sub">
              <span>{formData.email || 'No email configured'}</span>
              <span className="self-profile-pill">{profile?.status || 'ACTIVE'}</span>
            </div>
          </div>

          <button
            type="button"
            className="self-profile-btn self-profile-btn-secondary"
            style={{ minHeight: '44px', padding: '0 12px' }}
            onClick={() => void refreshProfile()}
            disabled={loading || savingProfile}
            aria-label="Refresh profile"
          >
            <RefreshCw size={16} />
          </button>
        </div>

        <section className="self-profile-section-card" style={{ padding: '14px' }}>
          <div className="self-profile-section-header">
            <h3 className="self-profile-section-title">
              <Phone size={16} />
              <span>Personal &amp; Contact Information</span>
            </h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {SELF_PROFILE_CONTACT_FIELDS.map((field) => (
              <div key={field.key} className="self-profile-field">
                <label className="self-profile-label" htmlFor={`${field.id}-mob`}>
                  {field.label}
                </label>
                <input
                  id={`${field.id}-mob`}
                  name={field.key}
                  type={field.type}
                  required={field.required}
                  className="self-profile-input"
                  style={{ minHeight: '44px' }}
                  placeholder={field.placeholder}
                  value={formData[field.key]}
                  onChange={(e) => handleFieldChange(field.key, e.target.value)}
                />
              </div>
            ))}
          </div>
        </section>

        <section className="self-profile-section-card" style={{ padding: '14px' }}>
          <div className="self-profile-section-header">
            <h3 className="self-profile-section-title">
              <Briefcase size={16} />
              <span>Preferences &amp; Bio</span>
            </h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div className="self-profile-field">
              <span className="self-profile-label">Gender</span>
              <Select
                value={formData.gender}
                onChange={(val) => handleFieldChange('gender', String(val || ''))}
                options={GENDER_OPTIONS}
                placeholder="Select gender"
                clearable
                hideDropdownSearch
              />
            </div>

            <div className="self-profile-field">
              <span className="self-profile-label">Preferred Language</span>
              <Select
                value={formData.language}
                onChange={(val) => handleFieldChange('language', String(val || ''))}
                options={LANGUAGE_OPTIONS}
                placeholder="Select language"
                clearable
                hideDropdownSearch
              />
            </div>

            <div className="self-profile-field">
              <label className="self-profile-label" htmlFor="self-dob-mob">
                Date of Birth
              </label>
              <input
                id="self-dob-mob"
                name="date_of_birth"
                type="date"
                className="self-profile-input"
                style={{ minHeight: '44px' }}
                value={formData.date_of_birth}
                onChange={(e) => handleFieldChange('date_of_birth', e.target.value)}
              />
            </div>

            <div className="self-profile-field">
              <label className="self-profile-label" htmlFor="self-anniversary-mob">
                Anniversary
              </label>
              <input
                id="self-anniversary-mob"
                name="anniversary"
                type="date"
                className="self-profile-input"
                style={{ minHeight: '44px' }}
                value={formData.anniversary}
                onChange={(e) => handleFieldChange('anniversary', e.target.value)}
              />
            </div>

            <div className="self-profile-field">
              <label className="self-profile-label" htmlFor="self-profession-mob">
                Profession / Role
              </label>
              <input
                id="self-profession-mob"
                name="profession"
                type="text"
                className="self-profile-input"
                style={{ minHeight: '44px' }}
                placeholder="e.g. Procurement Manager"
                value={formData.profession}
                onChange={(e) => handleFieldChange('profession', e.target.value)}
              />
            </div>

            <div className="self-profile-field">
              <label className="self-profile-label" htmlFor="self-photo-mob">
                Profile Photo URL
              </label>
              <input
                id="self-photo-mob"
                name="photo"
                type="text"
                className="self-profile-input"
                style={{ minHeight: '44px' }}
                placeholder="Optional image URL"
                value={formData.photo}
                onChange={(e) => handleFieldChange('photo', e.target.value)}
              />
            </div>

            <div className="self-profile-field">
              <label className="self-profile-label" htmlFor="self-notes-mob">
                Notes / Bio
              </label>
              <textarea
                id="self-notes-mob"
                name="notes"
                className="self-profile-textarea"
                placeholder="Add delivery instructions or personal bio notes"
                value={formData.notes}
                onChange={(e) => handleFieldChange('notes', e.target.value)}
              />
            </div>
          </div>
        </section>

        <div className="self-profile-actions" style={{ display: 'flex', gap: '10px' }}>
          <button
            type="button"
            className="self-profile-btn self-profile-btn-secondary"
            style={{ flex: 1, minHeight: '46px', justifyContent: 'center' }}
            onClick={handleResetProfile}
            disabled={savingProfile}
          >
            <RotateCcw size={16} />
            <span>Reset</span>
          </button>

          <button
            type="submit"
            className="self-profile-btn self-profile-btn-primary"
            style={{ flex: 2, minHeight: '46px', justifyContent: 'center' }}
            disabled={savingProfile || loading}
          >
            <Save size={16} />
            <span>{savingProfile ? 'Saving...' : 'Save Profile'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
