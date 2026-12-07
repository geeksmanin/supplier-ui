import React, { useRef } from 'react';
import { Button, Input, Select, ImageUpload, fetchPostalCodeDetails, INDIAN_STATES_GST_OPTIONS, findMatchingStateOption, DraftBanner } from '@geeksman/core-ui';
import { BankAccountSectionMobile } from '../../common/BankAccountSection';
import { contactFormStyles } from './ContactForm.styles';

interface ContactFormPageMobileProps {
  label: string;
  isEdit: boolean;
  isView: boolean;
  loading: boolean;
  codeExists: boolean;
  formData: any;
  organisations: any[];
  setOrganisations: React.Dispatch<React.SetStateAction<any[]>>;
  contactTypes: any[];
  documentTypes: any[];
  addressTypes: any[];
  showAddOrgModal: boolean;
  setShowAddOrgModal: (show: boolean) => void;
  handleChange: (fields: any) => void;
  handleSave: () => void;
  handleCancel: () => void;
  handleSubmit: (e: React.FormEvent) => void;
  hasDraft?: boolean;
  draftTime?: string | null;
  discardDraft?: () => void;
  handleRestoreDraft?: () => void;
  autoGenerateCode?: boolean;
  handleAutoGenerateToggle?: (checked: boolean) => void;
  handleClearForm?: () => void;
  inlineFieldRowStyle: React.CSSProperties;
  inlineLabelStyle: React.CSSProperties;
  inlineInputWrapperStyle: React.CSSProperties;
  inputStyle: React.CSSProperties;
}

export const ContactFormPageMobile: React.FC<ContactFormPageMobileProps> = ({
  label,
  isEdit,
  isView,
  loading,
  codeExists,
  formData,
  organisations,
  setOrganisations,
  contactTypes,
  documentTypes,
  addressTypes,
  showAddOrgModal,
  setShowAddOrgModal,
  handleChange,
  handleSave,
  handleCancel,
  handleSubmit,
  hasDraft,
  draftTime,
  discardDraft,
  handleRestoreDraft,
  autoGenerateCode = false,
  handleAutoGenerateToggle,
  handleClearForm,
  inlineFieldRowStyle,
  inlineLabelStyle,
  inlineInputWrapperStyle,
  inputStyle
}) => {
  // Org label cache — populated by async transform, read in onChange
  const orgLabelCacheRef = useRef<Record<string, string>>({});

  return (
    <form onSubmit={handleSubmit} style={contactFormStyles.mobileContainer}>
      {/* Mobile Top Title Bar */}
      <div style={contactFormStyles.mobileTitleBar}>
        <h1 style={contactFormStyles.mobileTitle}>
          {isView ? `View ${label}` : isEdit ? `Edit ${label}` : `New ${label}`}
        </h1>
        <span style={contactFormStyles.mobileSubtitle}>
          {isEdit ? `Updating details for ${formData.display_name}` : `Create a new ${label.toLowerCase()} record`}
        </span>
      </div>

      {hasDraft && discardDraft && (
        <DraftBanner
          draftTime={draftTime}
          onDiscard={discardDraft}
          onRestore={handleRestoreDraft}
        />
      )}

      {/* Basic Information Stack */}
      <div style={contactFormStyles.mobileCard}>
        <h2 style={contactFormStyles.mobileCardHeader}>
          Basic Information
        </h2>

        <div style={contactFormStyles.mobilePhotoRow}>
          <ImageUpload
            folder="contact-photos"
            label=""
            value={formData.photo ? [formData.photo] : []}
            onChange={urls => handleChange({ photo: urls[0] || '' })}
          />
          <div style={contactFormStyles.mobilePhotoTextWrap}>
            <span style={contactFormStyles.mobilePhotoLabel}>Profile Photo</span>
          </div>
        </div>

        <div style={contactFormStyles.mobileFieldCol}>
          <label style={contactFormStyles.mobileFieldLabel}>Code *</label>
          <input
            type="text"
            value={autoGenerateCode ? '' : formData.code}
            onChange={e => handleChange({ code: e.target.value })}
            style={{
              ...inputStyle,
              borderColor: codeExists ? '#ef4444' : '#cbd5e1',
              backgroundColor: autoGenerateCode ? '#f8fafc' : '#ffffff'
            }}
            disabled={isView || isEdit || autoGenerateCode}
            placeholder={autoGenerateCode ? 'Auto-generated code' : `e.g. ${label.toUpperCase()}-1001`}
          />
          {codeExists && <span style={contactFormStyles.codeError}>Code already in use</span>}
          {!isEdit && handleAutoGenerateToggle && (
            <label style={contactFormStyles.checkboxLabel}>
              <input
                type="checkbox"
                checked={autoGenerateCode}
                onChange={e => handleAutoGenerateToggle(e.target.checked)}
              />
              Auto-generate Code
            </label>
          )}
        </div>

        <div style={contactFormStyles.mobileFieldCol}>
          <label style={contactFormStyles.mobileFieldLabel}>Display Name *</label>
          <input
            type="text"
            name="display_name"
            placeholder="Display Name"
            value={formData.display_name}
            onChange={e => handleChange({ display_name: e.target.value })}
            style={inputStyle}
            disabled={isView}
            required
          />
        </div>

        <div style={contactFormStyles.mobileFieldCol}>
          <label style={contactFormStyles.mobileFieldLabel}>Mobile</label>
          <input
            type="text"
            value={formData.mobile}
            onChange={e => handleChange({ mobile: e.target.value })}
            style={inputStyle}
            disabled={isView}
          />
        </div>

        <div style={contactFormStyles.mobileFieldCol}>
          <label style={contactFormStyles.mobileFieldLabel}>Email</label>
          <input
            type="email"
            value={formData.email}
            onChange={e => handleChange({ email: e.target.value })}
            style={inputStyle}
            disabled={isView}
          />
        </div>
      </div>

      {/* Demographic Details Stack */}
      <div style={contactFormStyles.mobileCard}>
        <h2 style={contactFormStyles.mobileCardHeader}>
          Demographic Details
        </h2>
        <div style={contactFormStyles.mobileFieldCol}>
          <label style={contactFormStyles.mobileFieldLabel}>Gender</label>
          <Select
            value={formData.gender}
            onChange={val => handleChange({ gender: String(val) })}
            placeholder="Select Gender"
            disabled={isView}
            options={[
              { value: 'Male', label: 'Male' },
              { value: 'Female', label: 'Female' },
              { value: 'Other', label: 'Other' }
            ]}
          />
        </div>
        <div style={contactFormStyles.mobileFieldCol}>
          <label style={contactFormStyles.mobileFieldLabel}>Date of Birth</label>
          <input
            type="date"
            value={formData.date_of_birth}
            onChange={e => handleChange({ date_of_birth: e.target.value })}
            disabled={isView}
            style={inputStyle}
          />
        </div>
        <div style={contactFormStyles.mobileFieldCol}>
          <label style={contactFormStyles.mobileFieldLabel}>Anniversary</label>
          <input
            type="date"
            value={formData.anniversary}
            onChange={e => handleChange({ anniversary: e.target.value })}
            disabled={isView}
            style={inputStyle}
          />
        </div>
        <div style={contactFormStyles.mobileFieldCol}>
          <label style={contactFormStyles.mobileFieldLabel}>Religion</label>
          <input
            type="text"
            value={formData.religion}
            onChange={e => handleChange({ religion: e.target.value })}
            placeholder="Religion"
            disabled={isView}
            style={inputStyle}
          />
        </div>
        <div style={contactFormStyles.mobileFieldCol}>
          <label style={contactFormStyles.mobileFieldLabel}>Profession</label>
          <input
            type="text"
            value={formData.profession}
            onChange={e => handleChange({ profession: e.target.value })}
            placeholder="Profession"
            disabled={isView}
            style={inputStyle}
          />
        </div>
      </div>

      {/* Multiple Phones & Emails Stack */}
      <div style={contactFormStyles.mobileCard}>
        <div style={contactFormStyles.mobileBetweenHeader}>
          <h2 style={contactFormStyles.mobileSectionTitle}>Phone Numbers</h2>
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
              + Add Phone
            </Button>
          )}
        </div>
        {(formData.phones || []).map((p: any, idx: number) => (
          <div key={idx} style={contactFormStyles.itemRowFlex}>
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
              style={{ ...inputStyle, flex: 1 }}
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
              /> Pri
            </label>
          </div>
        ))}

        <div style={contactFormStyles.mobileBetweenHeader}>
          <h2 style={contactFormStyles.mobileSectionTitle}>Emails</h2>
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
              + Add Email
            </Button>
          )}
        </div>
        {(formData.emails || []).map((e: any, idx: number) => (
          <div key={idx} style={contactFormStyles.itemRowFlex}>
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
              style={{ ...inputStyle, flex: 1 }}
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
              /> Pri
            </label>
          </div>
        ))}
      </div>


      {/* Address Details Stack */}
      <div style={contactFormStyles.mobileCard}>
        <div style={contactFormStyles.mobileBetweenHeader}>
          <h3 style={contactFormStyles.mobileSectionTitle}>Address Details</h3>
          {!isView && (
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                const newAddr = { type: 'BILLING', address_line1: '', address_line2: '', district: '', city: '', state: '', postal_code: '', is_default: false };
                handleChange({ addresses: [...formData.addresses, newAddr] });
              }}
              style={contactFormStyles.addMoreBtn}
            >
              + Add Address
            </Button>
          )}
        </div>

        {formData.addresses.map((addr: any, idx: number) => (
          <div key={idx} style={contactFormStyles.mobileSubCard}>
            <Select
              value={addr.type}
              onChange={val => {
                const updated = [...formData.addresses];
                updated[idx].type = String(val);
                handleChange({ addresses: updated });
              }}
              options={[
                { value: 'BILLING', label: 'Billing' },
                { value: 'SHIPPING', label: 'Shipping' },
                { value: 'REGISTERED', label: 'Registered' },
                { value: 'BRANCH', label: 'Branch' }
              ]}
              disabled={isView}
            />
            <div style={contactFormStyles.mobilePinStateCol}>
              <input
                type="text"
                placeholder="Pincode"
                maxLength={6}
                value={addr.postal_code || ''}
                onChange={e => {
                  const pin = e.target.value.replace(/\D/g, '').slice(0, 6);
                  const updated = [...formData.addresses];
                  updated[idx].postal_code = pin;
                  handleChange({ addresses: updated });
                  if (pin.length === 6) {
                    fetchPostalCodeDetails(pin).then(details => {
                      if (details) {
                        const nextAddrs = [...formData.addresses];
                        if (nextAddrs[idx]) {
                          if (details.districts && details.districts.length > 0) {
                            nextAddrs[idx].district = details.districts[0];
                          } else if (details.city) {
                            nextAddrs[idx].district = details.city;
                          }
                          if (details.city) nextAddrs[idx].city = details.city;
                          if (details.state) {
                            const matched = findMatchingStateOption(details.state, INDIAN_STATES_GST_OPTIONS);
                            nextAddrs[idx].state = matched ? matched.value : details.state;
                          }
                          handleChange({ addresses: nextAddrs });
                        }
                      }
                    });
                  }
                }}
                style={inputStyle}
                disabled={isView}
              />
              <div style={{ minWidth: 0 }}>
                <Select
                  placeholder="State"
                  options={INDIAN_STATES_GST_OPTIONS}
                  value={addr.state}
                  onChange={val => {
                    const updated = [...formData.addresses];
                    updated[idx].state = Array.isArray(val) ? val[0] : val;
                    handleChange({ addresses: updated });
                  }}
                  disabled={isView}
                />
              </div>
            </div>
            <div style={contactFormStyles.mobileTwoCol}>
              <input
                type="text"
                placeholder="District"
                value={addr.district || ''}
                onChange={e => {
                  const updated = [...formData.addresses];
                  updated[idx].district = e.target.value;
                  handleChange({ addresses: updated });
                }}
                style={inputStyle}
                disabled={isView}
              />
              <input
                type="text"
                placeholder="City"
                value={addr.city}
                onChange={e => {
                  const updated = [...formData.addresses];
                  updated[idx].city = e.target.value;
                  handleChange({ addresses: updated });
                }}
                style={inputStyle}
                disabled={isView}
              />
            </div>
            <input
              type="text"
              placeholder="Area / Locality"
              value={addr.address_line2 || ''}
              onChange={e => {
                const updated = [...formData.addresses];
                updated[idx].address_line2 = e.target.value;
                handleChange({ addresses: updated });
              }}
              style={inputStyle}
              disabled={isView}
            />
            <input
              type="text"
              placeholder="Address Line 1"
              value={addr.address_line1}
              onChange={e => {
                const updated = [...formData.addresses];
                updated[idx].address_line1 = e.target.value;
                handleChange({ addresses: updated });
              }}
              style={inputStyle}
              disabled={isView}
            />
          </div>
        ))}
      </div>

      {/* Document Attachments Stack */}
      <div style={contactFormStyles.mobileCard}>
        <div style={contactFormStyles.mobileBetweenHeader}>
          <h3 style={contactFormStyles.mobileSectionTitle}>Document Attachments</h3>
          {!isView && (
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                const newDoc = { document_type: 'GST_CERTIFICATE', name: '', file_id: '', file_url: '' };
                handleChange({ documents: [...formData.documents, newDoc] });
              }}
              style={contactFormStyles.addMoreBtn}
            >
              + Attach Doc
            </Button>
          )}
        </div>

        {formData.documents.map((doc: any, idx: number) => (
          <div key={idx} style={contactFormStyles.mobileSubCard}>
            <Select
              value={doc.document_type}
              onChange={val => {
                const updated = [...formData.documents];
                updated[idx].document_type = String(val);
                handleChange({ documents: updated });
              }}
              options={[
                { value: 'GST_CERTIFICATE', label: 'GST Certificate' },
                { value: 'PAN_CARD', label: 'PAN Card' },
                { value: 'MSME_CERTIFICATE', label: 'MSME Certificate' },
                { value: 'TRADE_LICENSE', label: 'Trade License' },
                { value: 'PASSPORT', label: 'Passport' },
                { value: 'OTHER', label: 'Other Document' }
              ]}
              disabled={isView}
            />
            <input
              type="text"
              placeholder="Document Name"
              value={doc.name}
              onChange={e => {
                const updated = [...formData.documents];
                updated[idx].name = e.target.value;
                handleChange({ documents: updated });
              }}
              style={inputStyle}
              disabled={isView}
            />
          </div>
        ))}
      </div>

      {/* Multi-Organisation Mappings Stack */}
      <div style={contactFormStyles.mobileCard}>
        <div style={contactFormStyles.mobileBetweenHeader}>
          <h3 style={contactFormStyles.mobileSectionTitle}>
            Linked Organisations
          </h3>
        </div>

        {formData.linked_organisations.map((orgMap: any, idx: number) => (
          <div key={idx} style={contactFormStyles.mobileSubCard}>
            <Select
              value={orgMap.organisation_id}
              onChange={val => {
                const updated = [...formData.linked_organisations];
                const newId = String(val);
                updated[idx].organisation_id = newId;
                if (orgLabelCacheRef.current[newId]) {
                  updated[idx].organisation_name = orgLabelCacheRef.current[newId];
                }
                handleChange({ linked_organisations: updated });
              }}
              placeholder="Select Organisation..."
              disabled={isView}
              async={{
                url: '/contacts/organisations',
                searchParam: 'search',
                minSearchLength: 0,
                transform: (res: any) => {
                  const list = res?.data || [];
                  const opts = list.map((org: any) => ({
                    value: org.id,
                    label: `${org.name} (${org.code})`
                  }));
                  opts.forEach((o: any) => { orgLabelCacheRef.current[o.value] = o.label; });
                  return opts;
                }
              }}
              options={orgMap.organisation_id ? [{ value: orgMap.organisation_id, label: orgMap.organisation_name || orgLabelCacheRef.current[orgMap.organisation_id] || orgMap.organisation_id }] : []}
            />
            <input
              type="text"
              placeholder="Designation (e.g. CTO)"
              value={orgMap.designation}
              onChange={e => {
                const updated = [...formData.linked_organisations];
                updated[idx].designation = e.target.value;
                handleChange({ linked_organisations: updated });
              }}
              style={inputStyle}
              disabled={isView}
            />
            <input
              type="text"
              placeholder="Department (e.g. R&D)"
              value={orgMap.department}
              onChange={e => {
                const updated = [...formData.linked_organisations];
                updated[idx].department = e.target.value;
                handleChange({ linked_organisations: updated });
              }}
              style={inputStyle}
              disabled={isView}
            />
            <div style={contactFormStyles.mobileCheckRow}>
              <label style={contactFormStyles.itemRowCheckLabel}>
                <input
                  type="checkbox"
                  checked={orgMap.is_primary}
                  onChange={e => {
                    const updated = formData.linked_organisations.map((item: any, i: number) => ({
                      ...item,
                      is_primary: i === idx ? e.target.checked : false
                    }));
                    handleChange({ linked_organisations: updated });
                  }}
                  disabled={isView}
                /> Primary
              </label>
              <label style={contactFormStyles.itemRowCheckLabel}>
                <input
                  type="checkbox"
                  checked={orgMap.is_poc}
                  onChange={e => {
                    const updated = [...formData.linked_organisations];
                    updated[idx].is_poc = e.target.checked;
                    handleChange({ linked_organisations: updated });
                  }}
                  disabled={isView}
                /> POC
              </label>
            </div>
          </div>
        ))}
        {!isView && (
          <Button
            type="button"
            variant="primary"
            onClick={() => {
              handleChange({
                linked_organisations: [
                  ...formData.linked_organisations,
                  { organisation_id: '', organisation_name: '', designation: '', department: '', is_primary: false, is_poc: false }
                ]
              });
            }}
            style={{ width: '100%', marginTop: '0.5rem', fontSize: '0.85rem' }}
          >
            + Link Organisation
          </Button>
        )}
      </div>

      {/* Bank Information Section */}
      <div style={contactFormStyles.bankSectionWrap}>
        <BankAccountSectionMobile
          accounts={formData.bank_accounts || []}
          onChange={(accounts) => handleChange({ bank_accounts: accounts })}
          defaultAccountHolderName={formData.display_name}
          readonly={isView}
        />
      </div>

      {/* Mobile Sticky Bottom Action Bar */}
      <div style={contactFormStyles.mobileStickyBottom}>
        <Button type="button" variant="secondary" onClick={handleCancel} style={contactFormStyles.mobileStickyBtn}>
          {isView ? 'Back' : 'Cancel'}
        </Button>
        {!isView && (
          <Button type="submit" variant="primary" disabled={loading || codeExists} style={contactFormStyles.mobileStickyBtn}>
            {loading ? 'Saving...' : 'Save Profile'}
          </Button>
        )}
      </div>
    </form>
  );
};
