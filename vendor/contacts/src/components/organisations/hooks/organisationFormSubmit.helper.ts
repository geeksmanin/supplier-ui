export function buildOrganisationSubmitPayload(params: {
  autoGenerateCode: boolean;
  code: string;
  name: string;
  tradeName: string;
  logo: string;
  isEdit: boolean;
  mobileNo: string;
  email: string;
  constitutionType: string;
  constitutions: any[];
  organisationGroup: string;
  groups: any[];
  parentCompany: string;
  orgNameToIdMap: Record<string, string>;
  organisationsList: any[];
  industry: string;
  industries: any[];
  organisationCategories: string[];
  categories: any[];
  organisationType: string;
  types: any[];
  selectedBusinessCategories: string[];
  businessCategory: string;
  businessCategories: any[];
  renewAmount: string;
  status: string;
  remarks: string;
  formDefaults: any;
  mailingName: string;
  contactPerson: string;
  contactPersonDesignation: string;
  gstin: string;
  pan: string;
  regType: string;
  confirmSharedStatutory: boolean;
  bankAccounts: any[];
  address: string;
  placeOfSupply: string;
  linkedContacts: any[];
  additionalAddresses: any[];
  documentAttachments: any[];
}) {
  const {
    autoGenerateCode, code, name, tradeName, logo, isEdit, mobileNo, email,
    constitutionType, constitutions, organisationGroup, groups, parentCompany,
    orgNameToIdMap, organisationsList, industry, industries, organisationCategories,
    categories, organisationType, types, selectedBusinessCategories, businessCategory,
    businessCategories, renewAmount, status, remarks, formDefaults, mailingName,
    contactPerson, contactPersonDesignation, gstin, pan, regType, confirmSharedStatutory,
    bankAccounts, address, placeOfSupply, linkedContacts, additionalAddresses, documentAttachments,
  } = params;

  const attachedMailingName = mailingName.trim() || name.trim();
  const selectedConstObj = constitutions.find((c: any) => c.name === constitutionType || c.id === constitutionType);
  const selectedGroupObj = groups.find((g: any) => g.name === organisationGroup);
  const selectedIndustryObj = industries.find((i: any) => i.name === industry);
  const selectedCategoryIds = organisationCategories
    .map((cat: string) => {
      const match = categories.find((c: any) => c.name === cat || c.id === cat || c.ID === cat);
      return match?.id || match?.ID || cat;
    })
    .filter(Boolean);
  const selectedTypeObj = types.find((t: any) => t.name === organisationType);
  const selectedBizCatIds = selectedBusinessCategories
    .map((cat: string) => {
      const match = businessCategories.find((b: any) => b.name === cat || b.id === cat || b.ID === cat);
      return match?.id || match?.ID || cat;
    })
    .filter(Boolean);
  const selectedBizCatObj = businessCategories.find((b: any) => b.name === businessCategory || b.id === businessCategory);

  return {
    code: autoGenerateCode ? undefined : (code || undefined),
    auto_generate_code: autoGenerateCode,
    name,
    trade_name: tradeName.trim() || name.trim(),
    logo: logo ? logo : (isEdit ? '' : undefined),
    phone: mobileNo || undefined,
    email: email || undefined,
    constitution_type: constitutionType,
    constitution_type_id: selectedConstObj?.id || selectedConstObj?.ID || undefined,
    organisation_group: organisationGroup,
    organisation_group_id: selectedGroupObj?.id || selectedGroupObj?.ID || undefined,
    organisation_group_name: organisationGroup,
    parent_company: parentCompany,
    parent_organisation_id:
      parentCompany === 'Primary'
        ? undefined
        : (orgNameToIdMap[parentCompany] || organisationsList.find((o: any) => o.name === parentCompany)?.id || undefined),
    industry,
    industry_id: selectedIndustryObj?.id || selectedIndustryObj?.ID || undefined,
    industry_name: industry,
    category_ids: selectedCategoryIds,
    organisation_categories: organisationCategories,
    organisation_type: organisationType,
    organisation_type_id: selectedTypeObj?.id || selectedTypeObj?.ID || undefined,
    organisation_type_name: organisationType,
    business_category_ids: selectedBizCatIds.length > 0 ? selectedBizCatIds : (selectedBizCatObj ? [selectedBizCatObj.id || selectedBizCatObj.ID] : []),
    business_categories: selectedBusinessCategories,
    business_category: selectedBusinessCategories.join(', ') || businessCategory,
    business_category_id: selectedBizCatIds[0] || selectedBizCatObj?.id || selectedBizCatObj?.ID || undefined,
    business_category_name: selectedBusinessCategories.join(', ') || businessCategory,
    renew_amount: renewAmount ? parseFloat(renewAmount) : 0,
    status,
    remark: remarks,
    auto_create_default_contact:
      formDefaults?.auto_create_default_contact !== undefined && formDefaults?.auto_create_default_contact !== null && formDefaults?.auto_create_default_contact !== ''
        ? (formDefaults.auto_create_default_contact === true || formDefaults.auto_create_default_contact === 'true' || formDefaults.auto_create_default_contact === 1 || formDefaults.auto_create_default_contact === '1')
        : undefined,
    mailing_name: attachedMailingName,
    contact_person: contactPerson || attachedMailingName,
    contact_person_designation: contactPersonDesignation,
    primary_contact_name: contactPerson || attachedMailingName,
    primary_contact_phone: mobileNo,
    primary_contact_email: email,
    primary_contact_designation: contactPersonDesignation,
    tax_number: gstin?.trim() || undefined,
    registration_number: pan?.trim() || undefined,
    gst: gstin?.trim() || undefined,
    pan: pan?.trim() || undefined,
    reg_type: regType,
    registration_type: regType,
    confirm_shared_statutory: confirmSharedStatutory || undefined,
    bank_accounts: bankAccounts,
    billing_address: { address_line1: address, city: '', state: placeOfSupply, postal_code: '', country: 'India' },
    linked_contacts: linkedContacts.map(c => {
      const isUuid = c.id && c.id.includes('-');
      if (isUuid) {
        return { contact_id: c.id, contact_type: 'PERSON', designation: c.designation || '', department: c.department || '', is_poc: c.is_primary || false, is_primary: c.is_primary || false };
      }
      return {
        phone: c.phone || '',
        designation: c.designation || '',
        department: c.department || '',
        is_poc: c.is_primary || false,
        is_primary: c.is_primary || false,
        create_contact: { display_name: c.name, phone: c.phone || '', email: c.email || '' },
      };
    }),
    additional_addresses: additionalAddresses.map(a => ({
      type: a.type || 'BRANCH',
      address_line1: a.line1 || '',
      address_line2: a.line2 || '',
      district: a.district || '',
      city: a.city || '',
      state: a.state || '',
      postal_code: a.pinCode || '',
      country: 'India',
      is_default: a.isPrimary || false,
    })),
    documents: documentAttachments.map(d => ({
      name: d.name || 'Attachment',
      document_type: d.docType || 'OTHER',
      file_id: d.fileUrl || '',
      number: d.number || '',
    })),
  };
}
