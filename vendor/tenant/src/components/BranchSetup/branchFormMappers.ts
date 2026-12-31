import type { OrganisationFormPageDesktopProps } from '@geeksman/contacts';
import type { BranchOperationsState, BranchOption, LocationOption } from './BranchFormPage.types';

export function buildBranchPayload(
  branchCode: string,
  branchName: string,
  effectiveParentBranchId: string | undefined,
  resolvedOrgId: string,
  operationsState: BranchOperationsState,
  orgPayload: any
): Record<string, any> {
  return {
    code: branchCode,
    name: branchName,
    parent_branch_id: effectiveParentBranchId || undefined,
    holiday_calendar: operationsState.holiday_calendar || undefined,
    organisation_id: resolvedOrgId || undefined,
    is_head_office: false,
    gstin: orgPayload.tax_number || orgPayload.gst || undefined,
    phone: orgPayload.primary_contact_phone || undefined,
    email: orgPayload.primary_contact_email || undefined,
    default_location_id: operationsState.default_location_id || operationsState.storage_facility_id || undefined,
    storage_facility_id: operationsState.storage_facility_id || undefined,
    default_sellable_location_id: operationsState.default_sellable_location_id || undefined,
    default_qc_location_id: operationsState.default_qc_location_id || undefined,
    default_damaged_location_id: operationsState.default_damaged_location_id || undefined,
    default_gate_location_id: operationsState.default_gate_location_id || undefined,
    default_reserved_location_id: operationsState.default_reserved_location_id || undefined,
    order_prefix_override: operationsState.order_prefix_override?.trim() || undefined,
    invoice_prefix_override: operationsState.invoice_prefix_override?.trim() || undefined,
    is_active: orgPayload.status === 'Active',
    address_line1: orgPayload.billing_address?.address_line1 || undefined,
    address_line2: orgPayload.billing_address?.address_line2 || undefined,
    city: orgPayload.billing_address?.city || undefined,
    district: orgPayload.billing_address?.district || undefined,
    state: orgPayload.billing_address?.state || undefined,
    country: 'India',
    pincode: orgPayload.billing_address?.postal_code || undefined,
    allowed_modules: operationsState.allowed_modules || 'sales,contacts,hr,catalogue,inventory',
  };
}

export function resolveParentOrgAndBranch(
  branchCode: string,
  operationsState: BranchOperationsState,
  parentCompany: string,
  availableBranches: BranchOption[]
): { effectiveParentBranchId: string; parentOrgId?: string } {
  let parentOrgId: string | undefined;
  let effectiveParentBranchId = operationsState.parent_branch_id;
  if (effectiveParentBranchId) {
    const parentBranch = availableBranches.find((b) => b.id === effectiveParentBranchId);
    parentOrgId = parentBranch?.organisation_id;
  } else if (parentCompany && parentCompany !== 'Primary') {
    const parentBranch = availableBranches.find((b) => b.name === parentCompany || b.code === parentCompany);
    if (parentBranch) {
      effectiveParentBranchId = parentBranch.id;
      parentOrgId = parentBranch.organisation_id;
    }
  } else if (branchCode && branchCode !== 'HQ') {
    const hqBranch = availableBranches.find((b) => b.code === 'HQ' || b.is_head_office);
    parentOrgId = hqBranch?.organisation_id;
  }
  return { effectiveParentBranchId, parentOrgId };
}

export function computeBranchLocationOptions(
  warehouseLocations: LocationOption[],
  storageFacilityId: string
) {
  const facilityOptions = warehouseLocations.filter((loc) => {
    if (loc.role === 'FACILITY') return true;
    if (
      loc.location_type_id === 'lt_warehouse' ||
      loc.location_type_id === 'lt_hub' ||
      loc.location_type_id === 'lt_sub_warehouse'
    ) {
      return true;
    }
    return !loc.parent_id;
  });
  const effectiveFacilities = facilityOptions.length > 0 ? facilityOptions : warehouseLocations;

  const facilityChildren = storageFacilityId
    ? warehouseLocations.filter((loc) => loc.parent_id === storageFacilityId)
    : [];
  const areaCandidates = facilityChildren.length > 0 ? facilityChildren : warehouseLocations;

  const sellableOptions = areaCandidates.filter((loc) => loc.role === 'SELLABLE_STORAGE' || loc.is_sellable === true);
  const qcOptions = areaCandidates.filter((loc) => loc.role === 'QC_INSPECTION');
  const damagedOptions = areaCandidates.filter((loc) => loc.role === 'DAMAGED_SCRAP');
  const gateOptions = areaCandidates.filter((loc) => loc.role === 'GATE_ENTRY');
  const reservedOptions = areaCandidates.filter(
    (loc) => loc.role === 'RESERVED_STORAGE' || (loc.code && loc.code.toUpperCase().includes('RESERVED'))
  );

  return {
    effectiveFacilities,
    effectiveSellable: sellableOptions.length > 0 ? sellableOptions : areaCandidates,
    effectiveQC: qcOptions.length > 0 ? qcOptions : areaCandidates,
    effectiveDamaged: damagedOptions.length > 0 ? damagedOptions : areaCandidates,
    effectiveGate: gateOptions.length > 0 ? gateOptions : areaCandidates,
    effectiveReserved: reservedOptions.length > 0 ? reservedOptions : areaCandidates,
  };
}

export function buildOrgFormDesktopProps(
  orgForm: any,
  isEdit: boolean,
  saving: boolean,
  onSavePayload: (payload: any) => Promise<void>,
  onCancel: () => void
): OrganisationFormPageDesktopProps {
  return {
    isEdit,
    saving: saving || orgForm.saving,
    code: orgForm.code,
    setCode: orgForm.setCode,
    autoGenerateCode: orgForm.autoGenerateCode,
    setAutoGenerateCode: orgForm.setAutoGenerateCode,
    name: orgForm.name,
    setName: orgForm.setName,
    constitutionType: orgForm.constitutionType,
    setConstitutionType: orgForm.setConstitutionType,
    constitutionOptions: orgForm.constitutionOptions,
    setConstitutionOptions: orgForm.setConstitutionOptions,
    organisationGroup: orgForm.organisationGroup,
    setOrganisationGroup: orgForm.setOrganisationGroup,
    groupOptions: orgForm.groupOptions,
    setGroupOptions: orgForm.setGroupOptions,
    parentCompany: orgForm.parentCompany,
    setParentCompany: orgForm.setParentCompany,
    parentCompanyOptions: orgForm.parentCompanyOptions,
    asyncParentConfig: null,
    industry: orgForm.industry,
    setIndustry: orgForm.setIndustry,
    industryOptions: orgForm.industryOptions,
    setIndustryOptions: orgForm.setIndustryOptions,
    organisationCategories: orgForm.organisationCategories,
    setOrganisationCategories: orgForm.setOrganisationCategories,
    categoryOptions: orgForm.categoryOptions,
    setCategoryOptions: orgForm.setCategoryOptions,
    organisationType: 'BRANCH',
    setOrganisationType: orgForm.setOrganisationType,
    typeOptions: orgForm.typeOptions,
    setTypeOptions: orgForm.setTypeOptions,
    businessCategory: orgForm.businessCategory,
    setBusinessCategory: orgForm.setBusinessCategory,
    businessCategories: orgForm.selectedBusinessCategories,
    setBusinessCategories: orgForm.setSelectedBusinessCategories,
    businessCategoryOptions: orgForm.businessCategoryOptions,
    setBusinessCategoryOptions: orgForm.setBusinessCategoryOptions,
    status: orgForm.status,
    setStatus: orgForm.setStatus,
    mailingName: orgForm.mailingName,
    setMailingName: orgForm.setMailingName,
    contactPerson: orgForm.contactPerson,
    setContactPerson: orgForm.setContactPerson,
    contactPersonDesignation: orgForm.contactPersonDesignation,
    setContactPersonDesignation: orgForm.setContactPersonDesignation,
    mobileNo: orgForm.mobileNo,
    setMobileNo: orgForm.setMobileNo,
    email: orgForm.email,
    setEmail: orgForm.setEmail,
    address: orgForm.address,
    setAddress: orgForm.setAddress,
    gstin: orgForm.gstin,
    setGstin: orgForm.setGstin,
    handleGstinChange: orgForm.handleGstinChange,
    fetchingGstDetails: orgForm.fetchingGstDetails,
    gstVerifiedDetails: orgForm.gstVerifiedDetails,
    regType: orgForm.regType,
    setRegType: orgForm.setRegType,
    pan: orgForm.pan,
    setPan: orgForm.setPan,
    handlePanChange: orgForm.handlePanChange,
    placeOfSupply: orgForm.placeOfSupply,
    setPlaceOfSupply: orgForm.setPlaceOfSupply,
    stateOptions: orgForm.stateOptions,
    remarks: orgForm.remarks,
    setRemarks: orgForm.setRemarks,
    linkedContacts: orgForm.linkedContacts,
    setLinkedContacts: orgForm.setLinkedContacts,
    existingContactsOptions: orgForm.existingContactsOptions,
    additionalAddresses: orgForm.additionalAddresses,
    setAdditionalAddresses: orgForm.setAdditionalAddresses,
    addressTypeOptions: orgForm.addressTypeOptions,
    setAddressTypeOptions: orgForm.setAddressTypeOptions,
    documentAttachments: orgForm.documentAttachments,
    setDocumentAttachments: orgForm.setDocumentAttachments,
    documentTypeOptions: orgForm.documentTypeOptions,
    setDocumentTypeOptions: orgForm.setDocumentTypeOptions,
    bankAccounts: orgForm.bankAccounts,
    setBankAccounts: orgForm.setBankAccounts,
    handleSave: async () => {
      const payload = orgForm.buildPayload();
      await onSavePayload(payload);
    },
    handleFormKeyDown: (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        const payload = orgForm.buildPayload();
        onSavePayload(payload);
      }
    },
    onCancel,
    masterCreateConfig: null,
    setMasterCreateConfig: () => {},
    masterCodeExists: false,
    setMasterCodeExists: () => {},
    isMasterValidatingCode: false,
    setIsMasterValidatingCode: () => {},
    hasMasterValidatedCode: false,
    setHasMasterValidatedCode: () => {},
    triggerCreateMaster: () => {},
    handleCreateMaster: async () => null,
    hasDraft: orgForm.hasDraft,
    handleRestoreDraft: orgForm.handleRestoreDraft,
    draftRestored: orgForm.draftRestored,
    draftTime: orgForm.draftTime,
    discardDraft: orgForm.discardDraft,
    handleClearForm: () => orgForm.resetFormState(true),
    organisationsList: orgForm.organisationsList,
    captchaBase64: orgForm.captchaBase64,
    captchaInput: orgForm.captchaInput,
    setCaptchaInput: orgForm.setCaptchaInput,
    loadingCaptcha: orgForm.loadingCaptcha,
    submittingGstDetails: orgForm.submittingGstDetails,
    gstErrorMsg: orgForm.gstErrorMsg,
    loadCaptcha: orgForm.loadCaptcha,
    handleVerifyGstWithCaptcha: orgForm.handleVerifyGstWithCaptcha,
  };
}
