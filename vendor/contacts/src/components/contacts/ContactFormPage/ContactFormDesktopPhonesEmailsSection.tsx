import React from 'react';
import { Trash2 } from 'lucide-react';
import { Button } from '@geeksman/core-ui';
import { contactFormStyles } from './ContactForm.styles';

interface ContactFormDesktopPhonesEmailsSectionProps {
  formData: any;
  isView: boolean;
  handleChange: (fields: any) => void;
}

export const ContactFormDesktopPhonesEmailsSection: React.FC<ContactFormDesktopPhonesEmailsSectionProps> = ({
  formData,
  isView,
  handleChange,
}) => {
  const { inputStyle, sectionDiv: sectionDivStyle, sectionTitle: sectionTitleStyle, inlineBox: inlineBoxStyle } = contactFormStyles;

  return (
    <div style={sectionDivStyle}>
      <div style={contactFormStyles.twoColGrid}>
        {/* Phone Numbers Column */}
        <div>
          <h3 style={sectionTitleStyle}>Phone Numbers</h3>
          <div style={inlineBoxStyle}>
            {(formData.phones || []).map((p: any, idx: number) => (
              <div key={p.id || idx} style={contactFormStyles.itemRowFlex}>
                <input
                  type="tel"
                  value={p.phone}
                  onChange={e => {
                    const updated = [...(formData.phones || [])];
                    updated[idx].phone = e.target.value;
                    handleChange({ phones: updated });
                  }}
                  placeholder="Phone number"
                  disabled={isView}
                  style={{ ...inputStyle, flex: 2 }}
                />
                <label style={contactFormStyles.itemRowCheckLabel}>
                  <input
                    type="checkbox"
                    checked={p.is_primary}
                    onChange={e => {
                      const updated = (formData.phones || []).map((item: any, i: number) => ({
                        ...item,
                        is_primary: i === idx ? e.target.checked : false
                      }));
                      const primaryPhone = e.target.checked ? p.phone : formData.phone;
                      handleChange({ phones: updated, phone: primaryPhone });
                    }}
                    disabled={isView}
                  /> Primary
                </label>
                {!isView && (
                  <button
                    type="button"
                    onClick={() => {
                      const updated = (formData.phones || []).filter((_: any, i: number) => i !== idx);
                      handleChange({ phones: updated });
                    }}
                    style={contactFormStyles.trashBtn}
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            ))}
            {!isView && (
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  handleChange({
                    phones: [...(formData.phones || []), { phone: '', is_primary: (formData.phones || []).length === 0 }]
                  });
                }}
                style={contactFormStyles.addMoreBtn}
              >
                + Add Phone Number
              </Button>
            )}
          </div>
        </div>

        {/* Email Addresses Column */}
        <div>
          <h3 style={sectionTitleStyle}>E-Mail IDs</h3>
          <div style={inlineBoxStyle}>
            {(formData.emails || []).map((e: any, idx: number) => (
              <div key={e.id || idx} style={contactFormStyles.itemRowFlex}>
                <input
                  type="email"
                  value={e.email}
                  onChange={val => {
                    const updated = [...(formData.emails || [])];
                    updated[idx].email = val.target.value;
                    handleChange({ emails: updated });
                  }}
                  placeholder="Email ID"
                  disabled={isView}
                  style={{ ...inputStyle, flex: 2 }}
                />
                <label style={contactFormStyles.itemRowCheckLabel}>
                  <input
                    type="checkbox"
                    checked={e.is_primary}
                    onChange={evt => {
                      const updated = (formData.emails || []).map((item: any, i: number) => ({
                        ...item,
                        is_primary: i === idx ? evt.target.checked : false
                      }));
                      const primaryEmail = evt.target.checked ? e.email : formData.email;
                      handleChange({ emails: updated, email: primaryEmail });
                    }}
                    disabled={isView}
                  /> Primary
                </label>
                {!isView && (
                  <button
                    type="button"
                    onClick={() => {
                      const updated = (formData.emails || []).filter((_: any, i: number) => i !== idx);
                      handleChange({ emails: updated });
                    }}
                    style={contactFormStyles.trashBtn}
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            ))}
            {!isView && (
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  handleChange({
                    emails: [...(formData.emails || []), { email: '', is_primary: (formData.emails || []).length === 0 }]
                  });
                }}
                style={contactFormStyles.addMoreBtn}
              >
                + Add Email ID
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
