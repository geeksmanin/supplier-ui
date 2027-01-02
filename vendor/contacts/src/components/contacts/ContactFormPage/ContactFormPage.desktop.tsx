import React from 'react';
import { ArrowLeft, Save } from 'lucide-react';
import { Button, DraftBanner, INDIAN_STATES_GST_OPTIONS } from '@geeksman/core-ui';
import { BankAccountSectionDesktop } from '../../common/BankAccountSection';
import { contactFormStyles } from './ContactForm.styles';
import { ContactFormDesktopBasicSection } from './ContactFormDesktopBasicSection';
import { ContactFormDesktopPhonesEmailsSection } from './ContactFormDesktopPhonesEmailsSection';
import { ContactFormDesktopAddressesSection } from './ContactFormDesktopAddressesSection';
import { ContactFormDesktopDocumentsSection } from './ContactFormDesktopDocumentsSection';
import { ContactFormDesktopLinkedOrgsSection } from './ContactFormDesktopLinkedOrgsSection';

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
  draftAddrType: string;
  setDraftAddrType: (v: string) => void;
  draftAddrLine: string;
  setDraftAddrLine: (v: string) => void;
  draftAddrArea: string;
  setDraftAddrArea: (v: string) => void;
  draftAddrDistrict: string;
  setDraftAddrDistrict: (v: string) => void;
  draftAddrState: string;
  setDraftAddrState: (v: string) => void;
  draftAddrCity: string;
  setDraftAddrCity: (v: string) => void;
  draftAddrPin: string;
  availableAreas: string[];
  setAvailableAreas: React.Dispatch<React.SetStateAction<string[]>>;
  availableDistricts: string[];
  loadingPostal: boolean;
  updateDraftAddress: (updates: any) => void;
  handlePincodeChange: (pinValue: string) => void;
  orgLabelCacheRef: React.MutableRefObject<Record<string, string>>;
  draftDocType: string;
  setDraftDocType: (v: string) => void;
  draftDocFile: File | null;
  draftDocName: string;
  setDraftDocName: (v: string) => void;
  draftOrgId: string;
  setDraftOrgId: (v: string) => void;
  draftOrgName: string;
  setDraftOrgName: (v: string) => void;
  draftOrgDesignation: string;
  setDraftOrgDesignation: (v: string) => void;
  draftOrgDepartment: string;
  setDraftOrgDepartment: (v: string) => void;
  draftOrgIsPrimary: boolean;
  setDraftOrgIsPrimary: (v: boolean) => void;
  draftOrgIsPOC: boolean;
  setDraftOrgIsPOC: (v: boolean) => void;
  showAddAddrTypeModal: boolean;
  setShowAddAddrTypeModal: (v: boolean) => void;
  newAddrTypeName: string;
  setNewAddrTypeName: (v: string) => void;
  addingAddrType: boolean;
  showAddDocTypeModal: boolean;
  setShowAddDocTypeModal: (v: boolean) => void;
  newDocTypeName: string;
  setNewDocTypeName: (v: string) => void;
  addingDocType: boolean;
  handleCreateAddrType: () => void;
  handleCreateDocType: () => void;
  handleAddAddress: () => void;
  handleRemoveAddress: (idx: number) => void;
  handleFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleAddDocument: () => void;
  handleRemoveDocument: (idx: number) => void;
  handleAddLinkedOrg: () => void;
  handleUpdateLinkedOrg: (idx: number, updates: Record<string, any>) => void;
  handleRemoveLinkedOrg: (idx: number) => void;
}

export const ContactFormPageDesktop: React.FC<ContactFormPageDesktopProps> = (props) => {
  const {
    label,
    isEdit,
    isView,
    loading,
    codeExists,
    formData,
    contactTypes,
    addressTypeOptions,
    documentTypeOptions,
    stateOptions,
    handleChange,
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
  } = props;

  const effectiveStateOptions = stateOptions && stateOptions.length > 0 ? stateOptions : INDIAN_STATES_GST_OPTIONS;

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
              onClick={handleClearForm}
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

        <ContactFormDesktopBasicSection
          label={label}
          isEdit={isEdit}
          isView={isView}
          codeExists={codeExists}
          formData={formData}
          contactTypes={contactTypes}
          autoGenerateCode={autoGenerateCode}
          handleAutoGenerateToggle={handleAutoGenerateToggle}
          handleChange={handleChange}
        />

        <ContactFormDesktopPhonesEmailsSection formData={formData} isView={isView} handleChange={handleChange} />

        <ContactFormDesktopAddressesSection
          formData={formData}
          isView={isView}
          addressTypeOptions={addressTypeOptions}
          effectiveStateOptions={effectiveStateOptions}
          draftAddrType={props.draftAddrType}
          setDraftAddrType={props.setDraftAddrType}
          draftAddrPin={props.draftAddrPin}
          loadingPostal={props.loadingPostal}
          draftAddrState={props.draftAddrState}
          setDraftAddrState={props.setDraftAddrState}
          draftAddrDistrict={props.draftAddrDistrict}
          setDraftAddrDistrict={props.setDraftAddrDistrict}
          availableDistricts={props.availableDistricts}
          draftAddrCity={props.draftAddrCity}
          setDraftAddrCity={props.setDraftAddrCity}
          draftAddrArea={props.draftAddrArea}
          setDraftAddrArea={props.setDraftAddrArea}
          availableAreas={props.availableAreas}
          setAvailableAreas={props.setAvailableAreas}
          draftAddrLine={props.draftAddrLine}
          setDraftAddrLine={props.setDraftAddrLine}
          updateDraftAddress={props.updateDraftAddress}
          handlePincodeChange={props.handlePincodeChange}
          handleAddAddress={props.handleAddAddress}
          handleRemoveAddress={props.handleRemoveAddress}
          showAddAddrTypeModal={props.showAddAddrTypeModal}
          setShowAddAddrTypeModal={props.setShowAddAddrTypeModal}
          newAddrTypeName={props.newAddrTypeName}
          setNewAddrTypeName={props.setNewAddrTypeName}
          addingAddrType={props.addingAddrType}
          handleCreateAddrType={props.handleCreateAddrType}
        />

        <ContactFormDesktopDocumentsSection
          formData={formData}
          isView={isView}
          documentTypeOptions={documentTypeOptions}
          draftDocType={props.draftDocType}
          setDraftDocType={props.setDraftDocType}
          draftDocFile={props.draftDocFile}
          draftDocName={props.draftDocName}
          setDraftDocName={props.setDraftDocName}
          handleFileChange={props.handleFileChange}
          handleAddDocument={props.handleAddDocument}
          handleRemoveDocument={props.handleRemoveDocument}
          showAddDocTypeModal={props.showAddDocTypeModal}
          setShowAddDocTypeModal={props.setShowAddDocTypeModal}
          newDocTypeName={props.newDocTypeName}
          setNewDocTypeName={props.setNewDocTypeName}
          addingDocType={props.addingDocType}
          handleCreateDocType={props.handleCreateDocType}
        />

        <ContactFormDesktopLinkedOrgsSection
          formData={formData}
          isView={isView}
          orgLabelCacheRef={props.orgLabelCacheRef}
          draftOrgId={props.draftOrgId}
          setDraftOrgId={props.setDraftOrgId}
          draftOrgName={props.draftOrgName}
          setDraftOrgName={props.setDraftOrgName}
          draftOrgDesignation={props.draftOrgDesignation}
          setDraftOrgDesignation={props.setDraftOrgDesignation}
          draftOrgDepartment={props.draftOrgDepartment}
          setDraftOrgDepartment={props.setDraftOrgDepartment}
          draftOrgIsPrimary={props.draftOrgIsPrimary}
          setDraftOrgIsPrimary={props.setDraftOrgIsPrimary}
          draftOrgIsPOC={props.draftOrgIsPOC}
          setDraftOrgIsPOC={props.setDraftOrgIsPOC}
          handleAddLinkedOrg={props.handleAddLinkedOrg}
          handleUpdateLinkedOrg={props.handleUpdateLinkedOrg}
          handleRemoveLinkedOrg={props.handleRemoveLinkedOrg}
        />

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
    </form>
  );
};
