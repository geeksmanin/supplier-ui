import React from 'react';
import { UserCheck } from 'lucide-react';
import {
  CustomerSelfProfileTabViewProps,
  SELF_PROFILE_ESSENTIAL_FIELDS,
} from './CustomerSelfProfileTab.types';
import './CustomerSelfProfileAgent.css';

interface SelfProfileEssentialSectionProps extends CustomerSelfProfileTabViewProps {
  variant: 'desktop' | 'mobile';
}

export const SelfProfileEssentialSection: React.FC<SelfProfileEssentialSectionProps> = ({
  variant,
  isEditing,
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
        <span className="self-profile-section-sub">
          {isEditing ? 'Required account & contact details' : 'Click Edit Profile to update details'}
        </span>
      </div>

      <div className={isMobile ? 'self-profile-mobile-stack' : 'self-profile-essential-grid'}>
        {SELF_PROFILE_ESSENTIAL_FIELDS.map((field) => {
          const cleanLabel = isEditing ? field.label : field.label.replace(/\s*\*$/, '');
          const valueTestId = field.testId ? field.testId.replace('-input', '-value') : undefined;
          const trimmed = (formData[field.key] || '').trim();
          return (
            <div key={field.key} className="self-profile-field">
              <label className="self-profile-label" htmlFor={`${field.id}${idSuffix}`}>
                {cleanLabel}
              </label>
              {isEditing ? (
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
              ) : (
                <div
                  data-testid={valueTestId}
                  className={`self-profile-readonly-value${!trimmed ? ' self-profile-readonly-empty' : ''}`}
                >
                  {trimmed || 'Not provided'}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
