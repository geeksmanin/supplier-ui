import React from 'react';
import { Button, Select, ImageUpload, DraftBanner } from '@geeksman/core-ui';
import { BankAccountSectionMobile } from '../../common/BankAccountSection';
import { contactFormStyles } from './ContactForm.styles';
import { ContactFormMobileAddressesSection } from './ContactFormMobileAddressesSection';
import { ContactFormMobileDocumentsSection } from './ContactFormMobileDocumentsSection';
import { ContactFormMobileLinkedOrgsSection } from './ContactFormMobileLinkedOrgsSection';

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
  handleMobileAddressPincodeChange: (idx: number, pinValue: string) => void;
  orgLabelCacheRef: React.MutableRefObject<Record<string, string>>;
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
  handleChange,
  handleCancel,
  handleSubmit,
  hasDraft,
  draftTime,
  discardDraft,
  handleRestoreDraft,
  autoGenerateCode = false,
  handleAutoGenerateToggle,
  handleMobileAddressPincodeChange,
  orgLabelCacheRef,
  inputStyle
}) => {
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


      <ContactFormMobileAddressesSection
        formData={formData}
        isView={isView}
        inputStyle={inputStyle}
        handleChange={handleChange}
        handleMobileAddressPincodeChange={handleMobileAddressPincodeChange}
      />

      <ContactFormMobileDocumentsSection
        formData={formData}
        isView={isView}
        inputStyle={inputStyle}
        handleChange={handleChange}
      />

      <ContactFormMobileLinkedOrgsSection
        formData={formData}
        isView={isView}
        inputStyle={inputStyle}
        orgLabelCacheRef={orgLabelCacheRef}
        handleChange={handleChange}
      />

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
