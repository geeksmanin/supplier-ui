import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, Save, Trash2, Building2 } from 'lucide-react';
import { Button, Select, ImageUpload, DraftBanner, findMatchingStateOption, INDIAN_STATES_GST_OPTIONS } from '@geeksman/core-ui';
import { fetchPostalCodeDetails } from '../../../services/postalService';
import { usePicklistMaster } from '../../../hooks/usePicklistMaster';
import { BankAccountSectionDesktop } from '../../common/BankAccountSection';
import { contactFormStyles } from './ContactForm.styles';

export interface ContactFormPageDesktopProps {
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
  addressTypeOptions: Array<{ value: string; label: string }>;
  setAddressTypeOptions: React.Dispatch<React.SetStateAction<Array<{ value: string; label: string }>>>;
  documentTypeOptions: Array<{ value: string; label: string }>;
  setDocumentTypeOptions: React.Dispatch<React.SetStateAction<Array<{ value: string; label: string }>>>;
  stateOptions: Array<{ value: string; label: string }>;
  handleChange: (fields: any) => void;
  handleSave: () => void;
  handleCancel: () => void;
  handleSubmit: (e: React.FormEvent) => void;
  hasDraft?: boolean;
  draftRestored?: boolean;
  draftTime?: string | null;
  discardDraft?: () => void;
  handleRestoreDraft?: () => void;
  autoGenerateCode?: boolean;
  handleAutoGenerateToggle?: (checked: boolean) => void;
  handleClearForm?: () => void;
}

export const ContactFormPageDesktop: React.FC<ContactFormPageDesktopProps> = ({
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
  addressTypeOptions,
  setAddressTypeOptions,
  documentTypeOptions,
  setDocumentTypeOptions,
  stateOptions,
  handleChange,
  handleSave,
  handleCancel,
  handleSubmit,
  hasDraft,
  draftRestored,
  draftTime,
  discardDraft,
  handleRestoreDraft,
  autoGenerateCode = false,
  handleAutoGenerateToggle,
  handleClearForm,
}) => {
  const { createItem } = usePicklistMaster();

  // ── Address draft state ──────────────────────────────────────────────────────
  const [draftAddrType, setDraftAddrType] = useState(formData.draft_address?.type || '');
  const [draftAddrLine, setDraftAddrLine] = useState(formData.draft_address?.line || '');
  const [draftAddrArea, setDraftAddrArea] = useState(formData.draft_address?.area || '');
  const [draftAddrDistrict, setDraftAddrDistrict] = useState(formData.draft_address?.district || '');
  const [draftAddrState, setDraftAddrState] = useState(formData.draft_address?.state || '');
  const [draftAddrCity, setDraftAddrCity] = useState(formData.draft_address?.city || '');
  const [draftAddrPin, setDraftAddrPin] = useState(formData.draft_address?.pincode || '');
  const [availableAreas, setAvailableAreas] = useState<string[]>([]);
  const [availableDistricts, setAvailableDistricts] = useState<string[]>([]);
  const [loadingPostal, setLoadingPostal] = useState(false);

  const effectiveStateOptions = stateOptions && stateOptions.length > 0 ? stateOptions : INDIAN_STATES_GST_OPTIONS;

  // Track draft address restoration
  const lastDraftAddrRef = useRef<any>(formData.draft_address || null);

  useEffect(() => {
    if (formData.draft_address && formData.draft_address !== lastDraftAddrRef.current) {
      lastDraftAddrRef.current = formData.draft_address;
      setDraftAddrPin(formData.draft_address.pincode || '');
      setDraftAddrDistrict(formData.draft_address.district || '');
      setDraftAddrCity(formData.draft_address.city || '');
      setDraftAddrState(formData.draft_address.state || '');
      setDraftAddrLine(formData.draft_address.line || '');
      setDraftAddrArea(formData.draft_address.area || '');
      setDraftAddrType(formData.draft_address.type || '');
    }
  }, [formData.draft_address]);

  const updateDraftAddress = (updates: Partial<{ type: string; line: string; area: string; district: string; city: string; state: string; pincode: string }>) => {
    const nextDraft = {
      type: draftAddrType,
      line: draftAddrLine,
      area: draftAddrArea,
      district: draftAddrDistrict,
      city: draftAddrCity,
      state: draftAddrState,
      pincode: draftAddrPin,
      ...updates
    };
    lastDraftAddrRef.current = nextDraft;
    handleChange({ draft_address: nextDraft });
  };

  const handlePincodeChange = async (pinValue: string) => {
    const cleanPin = pinValue.replace(/\D/g, '').slice(0, 6);
    setDraftAddrPin(cleanPin);
    updateDraftAddress({ pincode: cleanPin });

    if (cleanPin.length === 6) {
      setLoadingPostal(true);
      try {
        const details = await fetchPostalCodeDetails(cleanPin);
        if (details) {
          let updatedDistrict = draftAddrDistrict;
          let updatedCity = draftAddrCity;
          let updatedState = draftAddrState;
          let updatedArea = draftAddrArea;

          if (details.districts && details.districts.length > 0) {
            setAvailableDistricts(details.districts);
            setDraftAddrDistrict(details.districts[0]);
            updatedDistrict = details.districts[0];
          } else if (details.city) {
            setDraftAddrDistrict(details.city);
            updatedDistrict = details.city;
          }

          if (details.city) {
            setDraftAddrCity(details.city);
            updatedCity = details.city;
          }
          if (details.state) {
            const matched = findMatchingStateOption(details.state, effectiveStateOptions);
            const stVal = matched ? matched.value : details.state;
            setDraftAddrState(stVal);
            updatedState = stVal;
          }
          if (details.areas && details.areas.length > 0) {
            setAvailableAreas(details.areas);
            if (!draftAddrArea) {
              setDraftAddrArea(details.areas[0]);
              updatedArea = details.areas[0];
            }
          }
          updateDraftAddress({ pincode: cleanPin, district: updatedDistrict, city: updatedCity, state: updatedState, area: updatedArea });
        }
      } finally {
        setLoadingPostal(false);
      }
    } else {
      setAvailableAreas([]);
      setAvailableDistricts([]);
    }
  };

  // ── Org label cache (populated by async transform so onChange can read the label) ──
  const orgLabelCacheRef = useRef<Record<string, string>>({});

  // ── Document draft state ─────────────────────────────────────────────────────
  const [draftDocType, setDraftDocType] = useState('');
  const [draftDocFile, setDraftDocFile] = useState<File | null>(null);
  const [draftDocName, setDraftDocName] = useState('');

  // ── Linked Organisation draft state ──────────────────────────────────────────
  const [draftOrgId, setDraftOrgId] = useState('');
  const [draftOrgName, setDraftOrgName] = useState('');
  const [draftOrgDesignation, setDraftOrgDesignation] = useState('');
  const [draftOrgDepartment, setDraftOrgDepartment] = useState('');
  const [draftOrgIsPrimary, setDraftOrgIsPrimary] = useState(false);
  const [draftOrgIsPOC, setDraftOrgIsPOC] = useState(false);

  // ── Inline master creation modals ────────────────────────────────────────────
  const [showAddAddrTypeModal, setShowAddAddrTypeModal] = useState(false);
  const [newAddrTypeName, setNewAddrTypeName] = useState('');
  const [addingAddrType, setAddingAddrType] = useState(false);

  const [showAddDocTypeModal, setShowAddDocTypeModal] = useState(false);
  const [newDocTypeName, setNewDocTypeName] = useState('');
  const [addingDocType, setAddingDocType] = useState(false);

  const handleCreateAddrType = async () => {
    if (!newAddrTypeName.trim()) return;
    setAddingAddrType(true);
    try {
      const code = newAddrTypeName.trim().toUpperCase().replace(/[^A-Z0-9]/g, '_');
      await createItem('/contacts/address-types', { code, name: newAddrTypeName.trim(), status: 'ACTIVE' });
      const newOpt = { value: newAddrTypeName.trim(), label: newAddrTypeName.trim() };
      setAddressTypeOptions(prev => [...prev, newOpt]);
      setDraftAddrType(newAddrTypeName.trim());
      setNewAddrTypeName('');
      setShowAddAddrTypeModal(false);
    } catch (err) {
      console.error('Failed to create address type:', err);
    } finally {
      setAddingAddrType(false);
    }
  };

  const handleCreateDocType = async () => {
    if (!newDocTypeName.trim()) return;
    setAddingDocType(true);
    try {
      const code = newDocTypeName.trim().toUpperCase().replace(/[^A-Z0-9]/g, '_');
      await createItem('/contacts/document-types', { code, name: newDocTypeName.trim(), status: 'ACTIVE' });
      const newOpt = { value: newDocTypeName.trim(), label: newDocTypeName.trim() };
      setDocumentTypeOptions(prev => [...prev, newOpt]);
      setDraftDocType(newDocTypeName.trim());
      setNewDocTypeName('');
      setShowAddDocTypeModal(false);
    } catch (err) {
      console.error('Failed to create document type:', err);
    } finally {
      setAddingDocType(false);
    }
  };

  const handleAddAddress = () => {
    if (!draftAddrLine.trim() && !draftAddrPin.trim()) return;
    const selectedType = draftAddrType || (addressTypeOptions.length > 0 ? addressTypeOptions[0].value : 'General Address');
    const newAddr = {
      id: String(Date.now()),
      type: selectedType,
      address_line1: draftAddrLine.trim(),
      address_line2: draftAddrArea.trim(),
      district: draftAddrDistrict.trim(),
      city: draftAddrCity.trim(),
      state: draftAddrState.trim(),
      postal_code: draftAddrPin.trim(),
      country: 'India',
      is_default: (formData.addresses || []).length === 0
    };
    const clearedDraft = { type: '', line: '', area: '', district: '', city: '', state: '', pincode: '' };
    lastDraftAddrRef.current = clearedDraft;
    handleChange({
      addresses: [...(formData.addresses || []), newAddr],
      draft_address: clearedDraft
    });
    setDraftAddrLine(''); setDraftAddrArea(''); setDraftAddrDistrict(''); setDraftAddrCity(''); setDraftAddrState(''); setDraftAddrPin('');
    setAvailableAreas([]); setAvailableDistricts([]);
  };

  const handleClearFormWithDrafts = () => {
    const clearedDraft = { type: '', line: '', area: '', district: '', city: '', state: '', pincode: '' };
    lastDraftAddrRef.current = clearedDraft;
    setDraftAddrLine('');
    setDraftAddrArea('');
    setDraftAddrDistrict('');
    setDraftAddrCity('');
    setDraftAddrState('');
    setDraftAddrPin('');
    setDraftAddrType('');
    setAvailableAreas([]);
    setAvailableDistricts([]);
    setDraftDocName('');
    setDraftDocType('');
    setDraftDocFile(null);
    handleClearForm?.();
  };

  const handleRemoveAddress = (idx: number) => {
    handleChange({ addresses: (formData.addresses || []).filter((_: any, i: number) => i !== idx) });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setDraftDocFile(file);
      if (!draftDocName) setDraftDocName(file.name);
    }
  };

  const handleAddDocument = () => {
    if (!draftDocName.trim() && !draftDocFile) return;
    const fileName = draftDocFile ? draftDocFile.name : draftDocName.trim();
    const fileSize = draftDocFile ? `${(draftDocFile.size / 1024).toFixed(1)} KB` : 'N/A';
    const selectedDocType = draftDocType || (documentTypeOptions.length > 0 ? documentTypeOptions[0].value : 'Document');
    const newDoc = {
      id: String(Date.now()),
      name: fileName,
      document_type: selectedDocType,
      docType: selectedDocType,
      fileSize,
      file_id: '',
      uploadedAt: new Date().toISOString().split('T')[0]
    };
    handleChange({ documents: [...(formData.documents || []), newDoc] });
    setDraftDocName(''); setDraftDocFile(null);
  };

  const handleRemoveDocument = (idx: number) => {
    handleChange({ documents: (formData.documents || []).filter((_: any, i: number) => i !== idx) });
  };

  const handleAddLinkedOrg = () => {
    if (!draftOrgId) return;
    const name = draftOrgName || orgLabelCacheRef.current[draftOrgId] || draftOrgId;
    const newOrg = {
      organisation_id: draftOrgId,
      organisation_name: name,
      designation: draftOrgDesignation.trim(),
      department: draftOrgDepartment.trim(),
      is_primary: draftOrgIsPrimary,
      is_poc: draftOrgIsPOC
    };

    let updated = [...(formData.linked_organisations || [])];
    if (draftOrgIsPrimary) {
      updated = updated.map((item: any) => ({ ...item, is_primary: false }));
    }

    handleChange({ linked_organisations: [...updated, newOrg] });
    setDraftOrgId('');
    setDraftOrgName('');
    setDraftOrgDesignation('');
    setDraftOrgDepartment('');
    setDraftOrgIsPrimary(false);
    setDraftOrgIsPOC(false);
  };

  const handleRemoveLinkedOrg = (idx: number) => {
    handleChange({
      linked_organisations: (formData.linked_organisations || []).filter((_: any, i: number) => i !== idx)
    });
  };

  const { inputStyle, labelStyle, sectionDiv: sectionDivStyle, sectionTitle: sectionTitleStyle, inlineBox: inlineBoxStyle } = contactFormStyles;

  return (
    <form onSubmit={handleSubmit} style={contactFormStyles.pageContainer}>

      {/* ── Sticky Header ── */}
      <div style={contactFormStyles.headerContainer}>
        <div style={contactFormStyles.headerLeft}>
          <button
            type="button"
            onClick={handleCancel}
            style={contactFormStyles.backButton}
            title="Back to list (Esc)"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 style={contactFormStyles.headerTitle}>
              {isEdit ? `Edit ${label} Profile` : `New ${label}`}
            </h1>
            <p style={contactFormStyles.headerSubtitle}>
              {isEdit
                ? `Updating profile details for ${formData.display_name}`
                : `Create a new ${label.toLowerCase()} record`}
            </p>
          </div>
        </div>

        <div style={contactFormStyles.headerActions}>
          {!isEdit && handleClearForm && (
            <Button
              type="button"
              variant="danger"
              onClick={handleClearFormWithDrafts}
              style={contactFormStyles.actionBtn}
            >
              Clear Form
            </Button>
          )}
          <Button type="button" variant="secondary" onClick={handleCancel} style={contactFormStyles.actionBtn}>
            Cancel
          </Button>
          {!isView && (
            <Button type="submit" variant="primary" disabled={loading || codeExists} style={contactFormStyles.saveBtn}>
              <Save size={14} style={contactFormStyles.saveIcon} />
              {loading ? 'Saving...' : 'Save Profile'}
            </Button>
          )}
        </div>
      </div>

      {/* ── Main Form Card ── */}
      <div style={contactFormStyles.mainCard}>

        {(hasDraft || draftRestored) && discardDraft && (
          <DraftBanner
            draftTime={draftTime}
            onDiscard={discardDraft}
            onRestore={handleRestoreDraft}
          />
        )}

        {/* ── Profile Photo Row ── */}
        <div style={contactFormStyles.photoRow}>
          <ImageUpload
            folder="contact-photos"
            label=""
            value={formData.photo ? [formData.photo] : []}
            onChange={urls => handleChange({ photo: urls[0] || '' })}
          />
          <div>
            <div style={contactFormStyles.photoLabel}>Profile Photo</div>
            <div style={contactFormStyles.photoSubtext}>Upload contact avatar or company logo</div>
          </div>
        </div>

        {/* ── Basic Information Grid ── */}
        <div style={contactFormStyles.fieldGrid}>

          {/* Contact Code */}
          <div>
            <label style={labelStyle}>Code *</label>
            <input
              type="text"
              value={autoGenerateCode ? '' : formData.code}
              onChange={e => handleChange({ code: e.target.value })}
              disabled={isView || isEdit || autoGenerateCode}
              placeholder={autoGenerateCode ? 'Auto-generated code' : `e.g. ${label.toUpperCase()}-1001`}
              style={{
                ...inputStyle,
                backgroundColor: autoGenerateCode ? '#f8fafc' : '#ffffff',
                border: codeExists ? '1px solid #ef4444' : '1px solid #cbd5e1'
              }}
            />
            {codeExists && <span style={{ color: '#ef4444', fontSize: '0.75rem' }}>Code already in use</span>}
            {!isEdit && handleAutoGenerateToggle && (
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: '#64748b', marginTop: '4px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={autoGenerateCode}
                  onChange={e => handleAutoGenerateToggle(e.target.checked)}
                />
                Auto-generate Code
              </label>
            )}
          </div>

          {/* Display Name */}
          <div>
            <label style={labelStyle}>Display Name <span style={{ color: '#ef4444' }}>*</span></label>
            <input
              type="text"
              name="display_name"
              value={formData.display_name}
              onChange={e => handleChange({ display_name: e.target.value })}
              placeholder={`e.g. ${label} Full Name`}
              required
              disabled={isView}
              style={inputStyle}
            />
          </div>


          {/* Contact Type */}
          <div>
            <label style={labelStyle}>Contact Type</label>
            <Select
              value={formData.contact_type}
              onChange={val => handleChange({ contact_type: String(val) })}
              placeholder="Select Type"
              disabled={isView}
              options={
                contactTypes.length > 0
                  ? contactTypes.map((ct: any) => ({ value: ct.code, label: ct.name }))
                  : [
                      { value: 'CUSTOMER', label: 'Customer' },
                      { value: 'SUPPLIER', label: 'Supplier' },
                      { value: 'VENDOR', label: 'Vendor' },
                      { value: 'STAFF', label: 'Staff' }
                    ]
              }
            />
          </div>

          {/* Status */}
          <div>
            <label style={labelStyle}>Status</label>
            <Select
              value={formData.status}
              onChange={val => handleChange({ status: String(val) })}
              disabled={isView}
              options={[
                { value: 'ACTIVE', label: 'Active' },
                { value: 'INACTIVE', label: 'Inactive' }
              ]}
              placeholder="Select Status"
            />
          </div>
        </div>

        {/* ── Primary Communication Details ── */}
        <div style={sectionDivStyle}>
          <h3 style={sectionTitleStyle}>Primary Communication Details</h3>
          <div style={contactFormStyles.fieldGrid}>
            <div>
              <label style={labelStyle}>Primary Mobile / Phone</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={e => handleChange({ phone: e.target.value })}
                placeholder="e.g. +91 9876543210"
                disabled={isView}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Mobile</label>
              <input
                type="tel"
                value={formData.mobile}
                onChange={e => handleChange({ mobile: e.target.value })}
                placeholder="e.g. +91 9876543210"
                disabled={isView}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Primary E-Mail ID</label>
              <input
                type="email"
                value={formData.email}
                onChange={e => handleChange({ email: e.target.value })}
                placeholder="e.g. contact@domain.com"
                disabled={isView}
                style={inputStyle}
              />
            </div>
          </div>
        </div>
        {/* ── Demographic Details ── */}
        <div style={sectionDivStyle}>
          <h3 style={sectionTitleStyle}>Demographic Details</h3>
          <div style={contactFormStyles.fieldGrid}>
            <div>
              <label style={labelStyle}>Gender</label>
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
            <div>
              <label style={labelStyle}>Date of Birth</label>
              <input
                type="date"
                value={formData.date_of_birth}
                onChange={e => handleChange({ date_of_birth: e.target.value })}
                disabled={isView}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Anniversary</label>
              <input
                type="date"
                value={formData.anniversary}
                onChange={e => handleChange({ anniversary: e.target.value })}
                disabled={isView}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Religion</label>
              <input
                type="text"
                value={formData.religion}
                onChange={e => handleChange({ religion: e.target.value })}
                placeholder="e.g. Christian, Hindu, Muslim, etc."
                disabled={isView}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Profession</label>
              <input
                type="text"
                value={formData.profession}
                onChange={e => handleChange({ profession: e.target.value })}
                placeholder="e.g. Doctor, Engineer, Artist"
                disabled={isView}
                style={inputStyle}
              />
            </div>
          </div>
        </div>

        {/* ── Multiple Phone Numbers & Emails ── */}
        <div style={sectionDivStyle}>
          <div style={contactFormStyles.twoColGrid}>
            {/* Phone Numbers Column */}
            <div>
              <h3 style={sectionTitleStyle}>Phone Numbers</h3>
              <div style={inlineBoxStyle}>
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
                          // Sync to main phone column if primary is checked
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
                          // Sync to main email column if primary is checked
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

        {/* ── Multiple Additional Addresses Section ── */}
        <div style={sectionDivStyle}>
          <h3 style={sectionTitleStyle}>Multiple Additional Addresses (Branch, Shipping, Warehouse)</h3>
          <div style={inlineBoxStyle}>
            {/* Always-visible draft entry bar */}
            <div style={contactFormStyles.entryBar}>
              {/* 1. Address Type */}
              <div style={contactFormStyles.addressTypeWrap}>
                <Select
                  placeholder="Address Type"
                  options={[
                    ...(addressTypeOptions || []),
                    { value: '__ADD_NEW_ADDRESS_TYPE__', label: '➕ Add New Address Type...' }
                  ]}
                  value={draftAddrType}
                  onChange={val => {
                    const selected = Array.isArray(val) ? val[0] : val;
                    if (selected === '__ADD_NEW_ADDRESS_TYPE__') {
                      setShowAddAddrTypeModal(true);
                    } else {
                      setDraftAddrType(selected);
                      updateDraftAddress({ type: selected });
                    }
                  }}
                />
              </div>

              {/* 2. Pincode First - Triggers autofill of State, City, and Area options */}
              <div style={contactFormStyles.pincodeWrap}>
                <input
                  type="text"
                  value={draftAddrPin}
                  onChange={e => handlePincodeChange(e.target.value)}
                  placeholder="Pincode"
                  maxLength={6}
                  style={{
                    ...contactFormStyles.postalInput,
                    border: `1px solid ${loadingPostal ? '#3b82f6' : draftAddrPin.length === 6 ? '#22c55e' : '#cbd5e1'}`
                  }}
                />
                {loadingPostal && (
                  <span style={contactFormStyles.postalStatusLoading}>⏳</span>
                )}
                {!loadingPostal && draftAddrPin.length === 6 && (
                  <span style={contactFormStyles.postalStatusSuccess}>✓</span>
                )}
              </div>

              {/* 3. State Dropdown (Complete 37 Indian States) */}
              <div style={contactFormStyles.stateWrap}>
                <Select
                  placeholder="State"
                  options={effectiveStateOptions}
                  value={draftAddrState}
                  onChange={val => {
                    const st = Array.isArray(val) ? val[0] : val;
                    setDraftAddrState(st);
                    updateDraftAddress({ state: st });
                  }}
                />
              </div>

              {/* 4. District (Dropdown if multiple districts; or input) */}
              {availableDistricts.length > 1 ? (
                <div style={contactFormStyles.districtWrap}>
                  <Select
                    placeholder="District"
                    options={availableDistricts.map(d => ({ value: d, label: d }))}
                    value={draftAddrDistrict}
                    onChange={val => {
                      const dt = Array.isArray(val) ? val[0] : val;
                      setDraftAddrDistrict(dt);
                      updateDraftAddress({ district: dt });
                    }}
                    onCreateOption={newVal => {
                      const dt = newVal.trim();
                      setDraftAddrDistrict(dt);
                      updateDraftAddress({ district: dt });
                    }}
                    createOptionText={term => `Use: "${term}"`}
                  />
                </div>
              ) : (
                <input
                  type="text"
                  value={draftAddrDistrict}
                  onChange={e => {
                    setDraftAddrDistrict(e.target.value);
                    updateDraftAddress({ district: e.target.value });
                  }}
                  placeholder="District"
                  style={contactFormStyles.districtInput}
                />
              )}

              {/* 5. City */}
              <input
                type="text"
                value={draftAddrCity}
                onChange={e => {
                  setDraftAddrCity(e.target.value);
                  updateDraftAddress({ city: e.target.value });
                }}
                placeholder="City"
                style={contactFormStyles.cityInput}
              />

              {/* 5. Area / Locality (Expanding Custom Dropdown with all Pincode Areas) */}
              <div style={contactFormStyles.areaWrap}>
                <Select
                  placeholder="Area / Locality"
                  options={availableAreas.map(a => ({ value: a, label: a }))}
                  value={draftAddrArea}
                  onChange={val => {
                    const ar = Array.isArray(val) ? val[0] : val;
                    setDraftAddrArea(ar);
                    updateDraftAddress({ area: ar });
                  }}
                  onCreateOption={newVal => {
                    const trimmed = newVal.trim();
                    if (trimmed) {
                      if (!availableAreas.includes(trimmed)) {
                        setAvailableAreas(prev => [trimmed, ...prev]);
                      }
                      setDraftAddrArea(trimmed);
                      updateDraftAddress({ area: trimmed });
                    }
                  }}
                  createOptionText={term => `Use custom area: "${term}"`}
                  clearable
                />
              </div>

              {/* 6. Address Line 1 */}
              <input
                type="text"
                value={draftAddrLine}
                onChange={e => {
                  setDraftAddrLine(e.target.value);
                  updateDraftAddress({ line: e.target.value });
                }}
                placeholder="Building, Street Address"
                style={contactFormStyles.lineInput}
              />

              {/* 7. Action Button */}
              <button
                type="button"
                onClick={handleAddAddress}
                style={contactFormStyles.primaryBtnAdd}
              >
                + Add Address
              </button>
            </div>

            {/* Address list table */}
            {(formData.addresses || []).length > 0 && (
              <table style={contactFormStyles.table}>
                <thead>
                  <tr style={contactFormStyles.tableHeaderRow}>
                    <th style={contactFormStyles.th}>Type</th>
                    <th style={contactFormStyles.th}>Address</th>
                    <th style={contactFormStyles.th}>Area</th>
                    <th style={contactFormStyles.th}>State</th>
                    <th style={contactFormStyles.th}>District</th>
                    <th style={contactFormStyles.th}>City</th>
                    <th style={contactFormStyles.th}>Pincode</th>
                    {!isView && <th style={contactFormStyles.thRight}>Action</th>}
                  </tr>
                </thead>
                <tbody>
                  {(formData.addresses || []).map((addr: any, idx: number) => (
                    <tr key={addr.id || idx} style={contactFormStyles.tr}>
                      <td style={contactFormStyles.tdBold}>{addr.type}</td>
                      <td style={contactFormStyles.td}>{addr.address_line1}</td>
                      <td style={contactFormStyles.td}>{addr.address_line2 || '—'}</td>
                      <td style={contactFormStyles.td}>{addr.state || '—'}</td>
                      <td style={contactFormStyles.td}>{addr.district || '—'}</td>
                      <td style={contactFormStyles.td}>{addr.city || '—'}</td>
                      <td style={contactFormStyles.td}>{addr.postal_code || '—'}</td>
                      {!isView && (
                        <td style={contactFormStyles.tdRight}>
                          <button type="button" onClick={() => handleRemoveAddress(idx)} style={contactFormStyles.trashBtn}>
                            <Trash2 size={16} />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* ── Document Attachments Section ── */}
        <div style={sectionDivStyle}>
          <h3 style={sectionTitleStyle}>Document Attachments (ID Proof, GST Certificate, PAN Card)</h3>
          <div style={inlineBoxStyle}>
            {/* Always-visible draft entry bar */}
            <div style={contactFormStyles.entryBar}>
              <div style={contactFormStyles.docTypeWrap}>
                <Select
                  placeholder="Document Type"
                  options={[
                    ...(documentTypeOptions || []),
                    { value: '__ADD_NEW_DOC_TYPE__', label: '➕ Add New Document Type...' }
                  ]}
                  value={draftDocType}
                  onChange={val => {
                    const selected = Array.isArray(val) ? val[0] : val;
                    if (selected === '__ADD_NEW_DOC_TYPE__') {
                      setShowAddDocTypeModal(true);
                    } else {
                      setDraftDocType(selected);
                    }
                  }}
                />
              </div>
              <input
                type="file"
                id="contact-doc-file-input"
                style={{ display: 'none' }}
                onChange={handleFileChange}
                accept=".pdf,.png,.jpg,.jpeg,.docx,.xlsx"
              />
              <button
                type="button"
                onClick={() => document.getElementById('contact-doc-file-input')?.click()}
                style={contactFormStyles.fileUploadBtn}
              >
                📁 {draftDocFile ? draftDocFile.name : 'Choose File to Upload...'}
              </button>
              <input
                type="text"
                value={draftDocName}
                onChange={e => setDraftDocName(e.target.value)}
                placeholder="Custom Display Name (Optional)"
                style={contactFormStyles.docNameInput}
              />
              <button
                type="button"
                onClick={handleAddDocument}
                style={contactFormStyles.primaryBtnAdd}
              >
                + Attach Document
              </button>
            </div>

            {/* Document list table */}
            {(formData.documents || []).length > 0 && (
              <table style={contactFormStyles.table}>
                <thead>
                  <tr style={contactFormStyles.tableHeaderRow}>
                    <th style={contactFormStyles.th}>Type</th>
                    <th style={contactFormStyles.th}>File Name</th>
                    <th style={contactFormStyles.th}>File Size</th>
                    <th style={contactFormStyles.th}>Date</th>
                    {!isView && <th style={contactFormStyles.thRight}>Action</th>}
                  </tr>
                </thead>
                <tbody>
                  {(formData.documents || []).map((doc: any, idx: number) => (
                    <tr key={doc.id || idx} style={contactFormStyles.tr}>
                      <td style={contactFormStyles.tdBold}>{doc.docType || doc.document_type}</td>
                      <td style={contactFormStyles.td}>{doc.name}</td>
                      <td style={contactFormStyles.td}>
                        <span style={contactFormStyles.badgeTag}>
                          {doc.fileSize || 'N/A'}
                        </span>
                      </td>
                      <td style={contactFormStyles.td}>{doc.uploadedAt || '—'}</td>
                      {!isView && (
                        <td style={contactFormStyles.tdRight}>
                          <button type="button" onClick={() => handleRemoveDocument(idx)} style={contactFormStyles.trashBtn}>
                            <Trash2 size={16} />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* ── Linked Organisations, Designations & Departments ── */}
        <div style={contactFormStyles.orgSection}>
          <div style={contactFormStyles.orgSectionHeader}>
            <Building2 size={18} color="#1a56db" />
            <h3 style={contactFormStyles.orgSectionTitle}>
              Linked Organisations, Designations & Departments
            </h3>
          </div>
          <div style={contactFormStyles.orgCardWrap}>
            {/* Always-visible draft entry bar */}
            {!isView && (
              <div style={contactFormStyles.entryBar}>
                <div style={contactFormStyles.orgSelectWrap}>
                  <Select
                    placeholder="Select Organisation..."
                    value={draftOrgId}
                    onChange={val => {
                      const newId = String(Array.isArray(val) ? val[0] : val);
                      setDraftOrgId(newId);
                      if (orgLabelCacheRef.current[newId]) {
                        setDraftOrgName(orgLabelCacheRef.current[newId]);
                      }
                    }}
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
                    options={draftOrgId ? [{ value: draftOrgId, label: draftOrgName || draftOrgId }] : []}
                  />
                </div>
                <input
                  type="text"
                  placeholder="Designation"
                  value={draftOrgDesignation}
                  onChange={e => setDraftOrgDesignation(e.target.value)}
                  style={contactFormStyles.orgInput}
                />
                <input
                  type="text"
                  placeholder="Department"
                  value={draftOrgDepartment}
                  onChange={e => setDraftOrgDepartment(e.target.value)}
                  style={contactFormStyles.orgInput}
                />
                <label style={contactFormStyles.orgCheckLabel}>
                  <input
                    type="checkbox"
                    checked={draftOrgIsPrimary}
                    onChange={e => setDraftOrgIsPrimary(e.target.checked)}
                  /> Primary
                </label>
                <label style={contactFormStyles.orgCheckLabel}>
                  <input
                    type="checkbox"
                    checked={draftOrgIsPOC}
                    onChange={e => setDraftOrgIsPOC(e.target.checked)}
                  /> POC
                </label>
                <button
                  type="button"
                  onClick={handleAddLinkedOrg}
                  style={contactFormStyles.primaryBtnAdd}
                >
                  + Link Organisation
                </button>
              </div>
            )}

            {/* List of committed linked organisations */}
            {(formData.linked_organisations || []).length > 0 && (
              <table style={contactFormStyles.tableMarginTop}>
                <thead>
                  <tr style={contactFormStyles.tableHeaderRow}>
                    <th style={contactFormStyles.th}>Organisation</th>
                    <th style={contactFormStyles.th}>Designation</th>
                    <th style={contactFormStyles.th}>Department</th>
                    <th style={contactFormStyles.th}>Primary</th>
                    <th style={contactFormStyles.th}>POC</th>
                    {!isView && <th style={contactFormStyles.thRight}>Action</th>}
                  </tr>
                </thead>
                <tbody>
                  {(formData.linked_organisations || []).map((orgMap: any, idx: number) => (
                    <tr key={orgMap.organisation_id || idx} style={contactFormStyles.tr}>
                      <td style={contactFormStyles.tdBold}>{orgMap.organisation_name || orgMap.organisation_id}</td>
                      <td style={contactFormStyles.td}>{orgMap.designation || '—'}</td>
                      <td style={contactFormStyles.td}>{orgMap.department || '—'}</td>
                      <td style={contactFormStyles.td}>{orgMap.is_primary ? '✅ Yes' : 'No'}</td>
                      <td style={contactFormStyles.td}>{orgMap.is_poc ? '✅ Yes' : 'No'}</td>
                      {!isView && (
                        <td style={contactFormStyles.tdRight}>
                          <button
                            type="button"
                            onClick={() => handleRemoveLinkedOrg(idx)}
                            style={contactFormStyles.trashBtn}
                            title="Remove Link"
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* ── Bank Information Section ── */}
        <div style={contactFormStyles.bankSectionWrap}>
          <BankAccountSectionDesktop
            accounts={formData.bank_accounts || []}
            onChange={(accounts) => handleChange({ bank_accounts: accounts })}
            defaultAccountHolderName={formData.display_name}
            readonly={isView}
          />
        </div>

      </div>

      {/* ── Inline Add Address Type Modal ── */}
      {showAddAddrTypeModal && (
        <div style={contactFormStyles.modalOverlay}>
          <div style={contactFormStyles.modalBox}>
            <h3 style={contactFormStyles.modalTitle}>Add New Address Type</h3>
            <input
              type="text"
              autoFocus
              value={newAddrTypeName}
              onChange={e => setNewAddrTypeName(e.target.value)}
              placeholder="e.g. Factory Address"
              style={{ ...inputStyle, marginBottom: '1rem' }}
              onKeyDown={e => { if (e.key === 'Enter') handleCreateAddrType(); if (e.key === 'Escape') setShowAddAddrTypeModal(false); }}
            />
            <div style={contactFormStyles.modalFooter}>
              <Button variant="secondary" onClick={() => setShowAddAddrTypeModal(false)} type="button">Cancel</Button>
              <Button variant="primary" onClick={handleCreateAddrType} disabled={addingAddrType} type="button">
                {addingAddrType ? 'Creating...' : 'Create'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ── Inline Add Document Type Modal ── */}
      {showAddDocTypeModal && (
        <div style={contactFormStyles.modalOverlay}>
          <div style={contactFormStyles.modalBox}>
            <h3 style={contactFormStyles.modalTitle}>Add New Document Type</h3>
            <input
              type="text"
              autoFocus
              value={newDocTypeName}
              onChange={e => setNewDocTypeName(e.target.value)}
              placeholder="e.g. Employment Contract"
              style={{ ...inputStyle, marginBottom: '1rem' }}
              onKeyDown={e => { if (e.key === 'Enter') handleCreateDocType(); if (e.key === 'Escape') setShowAddDocTypeModal(false); }}
            />
            <div style={contactFormStyles.modalFooter}>
              <Button variant="secondary" onClick={() => setShowAddDocTypeModal(false)} type="button">Cancel</Button>
              <Button variant="primary" onClick={handleCreateDocType} disabled={addingDocType} type="button">
                {addingDocType ? 'Creating...' : 'Create'}
              </Button>
            </div>
          </div>
        </div>
      )}

    </form>
  );
};
