import React from 'react';
import { Phone, Briefcase, UserCheck } from 'lucide-react';
import { Select, ImageUpload } from '@geeksman/core-ui';
import { GENDER_OPTIONS, LANGUAGE_OPTIONS } from './CustomerSelfProfileAgent.types';
import {
  CustomerSelfProfileTabViewProps,
  SELF_PROFILE_ESSENTIAL_FIELDS,
  SELF_PROFILE_OPTIONAL_CONTACT_FIELDS,
} from './CustomerSelfProfileTab.types';
import './CustomerSelfProfileAgent.css';

interface SelfProfileBasicsSectionProps extends CustomerSelfProfileTabViewProps {
  variant: 'desktop' | 'mobile';
}

export const SelfProfileEssentialSection: React.FC<SelfProfileBasicsSectionProps> = ({
  variant,
  formData,
  handleFieldChange,
}) => {
  const isMobile = variant === 'mobile';
  const idSuffix = isMobile ? '-mob' : '';

  return (
    <section
      className={`self-profile-section-card self-profile-essential-card${isMobile ? ' self-profile-card-mobile' : ''}`}
    >
      <div className="self-profile-section-header">
        <h3 className="self-profile-section-title">
          <UserCheck size={16} />
          <span>Essential Profile Details</span>
        </h3>
        <span className="self-profile-section-sub">Required account &amp; contact details</span>
      </div>

      <div className={isMobile ? 'self-profile-mobile-stack' : 'self-profile-essential-grid'}>
        {SELF_PROFILE_ESSENTIAL_FIELDS.map((field) => (
          <div key={field.key} className="self-profile-field">
            <label className="self-profile-label" htmlFor={`${field.id}${idSuffix}`}>
              {field.label}
            </label>
            <input
              id={`${field.id}${idSuffix}`}
              data-testid={field.testId}
              name={field.key}
              type={field.type}
              required={field.required}
              className={`self-profile-input${isMobile ? ' self-profile-input-mobile' : ''}`}
              placeholder={field.placeholder}
              value={formData[field.key]}
              onChange={(e) => handleFieldChange(field.key, e.target.value)}
            />
          </div>
        ))}
      </div>
    </section>
  );
};

export const SelfProfileBasicsSection: React.FC<SelfProfileBasicsSectionProps> = ({
  variant,
  profile,
  formData,
  handleFieldChange,
}) => {
  const isMobile = variant === 'mobile';
  const idSuffix = isMobile ? '-mob' : '';
  const cardStyle = isMobile ? { padding: '14px' } : undefined;
  const inputStyle = isMobile ? { minHeight: '44px' } : undefined;
  const gridClass = isMobile ? '' : 'self-profile-grid';
  const stackStyle = isMobile
    ? { display: 'flex', flexDirection: 'column' as const, gap: '12px' }
    : undefined;

  return (
    <>
      <section className="self-profile-section-card" style={cardStyle}>
        <div className="self-profile-section-header">
          <h3 className="self-profile-section-title">
            <Phone size={16} />
            <span>Additional Contact Information</span>
          </h3>
          {profile?.code && (
            <span className="self-profile-section-sub">Contact Code: {profile.code}</span>
          )}
        </div>

        <div className={gridClass} style={stackStyle}>
          <div className="self-profile-field">
            <label className="self-profile-label" htmlFor={`self-contact-code${idSuffix}`}>
              Contact Code
            </label>
            <input
              id={`self-contact-code${idSuffix}`}
              type="text"
              disabled
              className="self-profile-input"
              style={inputStyle}
              value={profile?.code || 'Auto-assigned'}
            />
          </div>

          {SELF_PROFILE_OPTIONAL_CONTACT_FIELDS.map((field) => (
            <div key={field.key} className="self-profile-field">
              <label className="self-profile-label" htmlFor={`${field.id}${idSuffix}`}>
                {field.label}
              </label>
              <input
                id={`${field.id}${idSuffix}`}
                name={field.key}
                type={field.type}
                required={field.required}
                className="self-profile-input"
                style={inputStyle}
                placeholder={field.placeholder}
                value={formData[field.key]}
                onChange={(e) => handleFieldChange(field.key, e.target.value)}
              />
            </div>
          ))}
        </div>
      </section>

      <section className="self-profile-section-card" style={cardStyle}>
        <div className="self-profile-section-header">
          <h3 className="self-profile-section-title">
            <Briefcase size={16} />
            <span>Demographic Details &amp; Preferences</span>
          </h3>
        </div>

        <div className="self-profile-photo-upload-row">
          <span className="self-profile-label">Profile Photo</span>
          <ImageUpload
            folder="contact-photos"
            label={isMobile ? 'Update Profile Picture' : ''}
            value={formData.photo ? [formData.photo] : []}
            onChange={(urls) => handleFieldChange('photo', urls[0] || '')}
            enableImageEditor
          />
        </div>

        <div className={gridClass} style={stackStyle}>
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
            <label className="self-profile-label" htmlFor={`self-dob${idSuffix}`}>
              Date of Birth
            </label>
            <input
              id={`self-dob${idSuffix}`}
              name="date_of_birth"
              type="date"
              className="self-profile-input"
              style={inputStyle}
              value={formData.date_of_birth}
              onChange={(e) => handleFieldChange('date_of_birth', e.target.value)}
            />
          </div>

          <div className="self-profile-field">
            <label className="self-profile-label" htmlFor={`self-anniversary${idSuffix}`}>
              Anniversary
            </label>
            <input
              id={`self-anniversary${idSuffix}`}
              name="anniversary"
              type="date"
              className="self-profile-input"
              style={inputStyle}
              value={formData.anniversary}
              onChange={(e) => handleFieldChange('anniversary', e.target.value)}
            />
          </div>

          <div className="self-profile-field">
            <label className="self-profile-label" htmlFor={`self-religion${idSuffix}`}>
              Religion
            </label>
            <input
              id={`self-religion${idSuffix}`}
              name="religion"
              type="text"
              className="self-profile-input"
              style={inputStyle}
              placeholder="Optional"
              value={formData.religion}
              onChange={(e) => handleFieldChange('religion', e.target.value)}
            />
          </div>

          <div className="self-profile-field">
            <label className="self-profile-label" htmlFor={`self-profession${idSuffix}`}>
              Profession / Role
            </label>
            <input
              id={`self-profession${idSuffix}`}
              name="profession"
              type="text"
              className="self-profile-input"
              style={inputStyle}
              placeholder="e.g. Procurement Manager"
              value={formData.profession}
              onChange={(e) => handleFieldChange('profession', e.target.value)}
            />
          </div>

          <div className="self-profile-field">
            <label className="self-profile-label" htmlFor={`self-photo-url${idSuffix}`}>
              Profile Photo URL
            </label>
            <input
              id={`self-photo-url${idSuffix}`}
              name="photo"
              type="text"
              className="self-profile-input"
              style={inputStyle}
              placeholder="Uploaded automatically or paste image URL"
              value={formData.photo}
              onChange={(e) => handleFieldChange('photo', e.target.value)}
            />
          </div>

          <div className="self-profile-field self-profile-field-full">
            <label className="self-profile-label" htmlFor={`self-notes${idSuffix}`}>
              Notes / Bio
            </label>
            <textarea
              id={`self-notes${idSuffix}`}
              name="notes"
              className="self-profile-textarea"
              placeholder="Add delivery instructions or personal bio notes"
              value={formData.notes}
              onChange={(e) => handleFieldChange('notes', e.target.value)}
            />
          </div>
        </div>
      </section>
    </>
  );
};
