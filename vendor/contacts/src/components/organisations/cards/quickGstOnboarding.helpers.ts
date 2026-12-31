import {
  AdditionalAddressItem,
  LinkedContactItem,
  OrganisationDocItem,
} from '../common';
import { BankAccountItem } from '../../common/BankAccountSection';
import { deduplicateTradeNames, OfficialGstTaxpayerDetails } from '../services/gstService';

export type TaxOnboardingType = 'gst' | 'pan' | 'manual';
export type OnboardingStep = 'select-tax-type' | 'gst-verify' | 'pan-entry' | 'form';
export type SelectOption = { value: string; label: string };

export interface QuickGstOnboardingViewProps<TForm = any> {
  form: TForm;
  isEdit?: boolean;
  onDismiss?: () => void;
}

export const CONSTITUTION_OPTIONS: SelectOption[] = [
  { value: 'Private Limited Company', label: 'Private Limited Company' },
  { value: 'Sole Proprietorship', label: 'Sole Proprietorship' },
  { value: 'Partnership', label: 'Partnership' },
  { value: 'Limited Liability Partnership (LLP)', label: 'Limited Liability Partnership (LLP)' },
  { value: 'Public Limited Company', label: 'Public Limited Company' },
  { value: 'One Person Company (OPC)', label: 'One Person Company (OPC)' },
  { value: 'Trust / Society / NGO', label: 'Trust / Society / NGO' },
  { value: 'Government Entity', label: 'Government Entity' },
];

export function mapPicklistItems(res: any, preferNameValue = false): SelectOption[] {
  const list = Array.isArray(res) ? res : res?.data || [];
  return list.map((item: any) => ({
    value: preferNameValue
      ? item.name || item.title || item.type || item.value
      : item.id || item.value || item.name,
    label: item.name || item.label || item.title,
  }));
}

export function resolveInitialPrimaryAddress(initialData: any) {
  return (
    initialData?.addresses?.find((a: any) => a.is_default || a.type === 'BILLING' || a.type === 'REGISTERED') ||
    initialData?.addresses?.[0] ||
    initialData?.billing_address ||
    null
  );
}

export function resolveInitialPrimaryContact(initialData: any) {
  return (
    initialData?.contacts?.find((c: any) => c.is_poc || c.is_primary) ||
    initialData?.contacts?.[0] ||
    null
  );
}

export function parseInitialAdditionalAddresses(initialData: any, initPrimaryAddr: any): AdditionalAddressItem[] {
  const mapAddr = (a: any, idx: number): AdditionalAddressItem => ({
    id: a.id || String(idx),
    type: a.type || 'BRANCH',
    address_line1: a.address_line1 || a.line1 || '',
    address_line2: a.address_line2 || a.line2 || '',
    city: a.city || '',
    district: a.district || '',
    state: a.state || '',
    postal_code: a.postal_code || a.pincode || a.pinCode || '',
    country: a.country || 'India',
    is_default: Boolean(a.is_default),
  });
  if (Array.isArray(initialData?.additional_addresses)) {
    return initialData.additional_addresses.map(mapAddr);
  }
  if (Array.isArray(initialData?.addresses)) {
    return initialData.addresses
      .filter((a: any) => a !== initPrimaryAddr && a.type !== 'REGISTERED' && !a.is_default)
      .map(mapAddr);
  }
  return [];
}

export function parseInitialLinkedContacts(initialData: any, initPrimaryContact: any): LinkedContactItem[] {
  if (Array.isArray(initialData?.linked_contacts)) {
    return initialData.linked_contacts;
  }
  if (Array.isArray(initialData?.contacts)) {
    return initialData.contacts
      .filter((c: any) => c !== initPrimaryContact)
      .map((c: any, idx: number) => ({
        id: c.id || String(idx),
        name: c.name || `${c.first_name || ''} ${c.last_name || ''}`.trim(),
        designation: c.designation || '',
        department: c.department || '',
        phone: c.mobile || c.phone || c.phone_number || '',
        email: c.email || '',
        is_primary: Boolean(c.is_primary),
      }));
  }
  return [];
}

export function parseInitialBankAccounts(initialData: any): BankAccountItem[] {
  if (!Array.isArray(initialData?.bank_accounts)) return [];
  return initialData.bank_accounts.map((b: any, idx: number) => ({
    id: b.id || String(idx),
    bank_name: b.bank_name || '',
    account_number: b.account_number || '',
    ifsc_code: b.ifsc_code || '',
    branch_name: b.branch_name || '',
    account_type: b.account_type || 'CURRENT',
    is_primary: b.is_primary ?? true,
  }));
}

export function parseInitialDocuments(initialData: any): OrganisationDocItem[] {
  if (!Array.isArray(initialData?.documents)) return [];
  return initialData.documents.map((d: any, idx: number) => ({
    id: d.id || String(idx),
    name: d.name || 'Attachment',
    docType: d.document_type || d.docType || d.doc_type || 'OTHER',
    fileUrl: d.file_url || d.fileUrl || '',
    number: d.reference_number || d.document_number || d.number || '',
    fileSize: d.file_size || d.fileSize || undefined,
  }));
}

export function parseGstDetailsForForm(details: OfficialGstTaxpayerDetails) {
  const raw = details.raw || {};
  const pradr = raw.pradr?.addr || {};
  const constVal = (details.constitutionOfBusiness || raw.ctb || '').toLowerCase();

  let constitution = '';
  if (constVal.includes('proprietor')) constitution = 'Sole Proprietorship';
  else if (constVal.includes('private') || constVal.includes('pvt')) constitution = 'Private Limited Company';
  else if (constVal.includes('public')) constitution = 'Public Limited Company';
  else if (constVal.includes('llp') || constVal.includes('limited liability')) constitution = 'Limited Liability Partnership (LLP)';
  else if (constVal.includes('partnership')) constitution = 'Partnership';
  else if (constVal.includes('one person') || constVal.includes('opc')) constitution = 'One Person Company (OPC)';

  const additionalAddresses: AdditionalAddressItem[] = Array.isArray(raw.adadr)
    ? raw.adadr.map((ad: any, idx: number) => {
        const addrObj = ad.addr || {};
        return {
          id: `gst-adadr-${idx}`,
          type: 'BRANCH',
          address_line1: [addrObj.bno, addrObj.bnm, addrObj.st].filter(Boolean).join(', ') || addrObj.loc || '',
          address_line2: addrObj.loc || '',
          city: addrObj.city || addrObj.dst || '',
          district: addrObj.dst || '',
          state: addrObj.stcd || raw.stcd || '',
          postal_code: addrObj.pncd || '',
          country: 'India',
          is_default: false,
        };
      })
    : [];

  const legalName = details.legalName || raw.lgnm || details.tradeName || raw.tradeNam || '';
  const primaryTradeName = details.tradeName || raw.tradeNam || legalName;
  const rawAdditional = details.additionalTradeNames || raw.additionalTradeNames;
  const tradeNameOptions = deduplicateTradeNames(
    details.tradeName || raw.tradeNam || '',
    Array.isArray(rawAdditional) ? rawAdditional : []
  );

  return {
    name: primaryTradeName,
    tradeName: primaryTradeName,
    tradeNameOptions,
    constitution,
    addressLine1: [pradr.bno, pradr.bnm, pradr.st].filter(Boolean).join(', ') || pradr.loc || details.principalAddress || '',
    addressLine2: pradr.loc || '',
    city: pradr.city || pradr.dst || '',
    district: pradr.dst || '',
    state: pradr.stcd || raw.stcd || '',
    pincode: pradr.pncd || '',
    pan: details.gstin && details.gstin.length === 15 ? details.gstin.substring(2, 12) : '',
    additionalAddresses,
  };
}

export interface ProfilePayloadInput {
  cleanName: string;
  tradeName?: string;
  confirmSharedStatutory?: boolean;
  taxType: TaxOnboardingType;
  logo: string;
  code: string;
  autoGenerateCode: boolean;
  constitution: string;
  organisationGroupId: string;
  businessCategoryId: string;
  businessCategories: string[];
  parentCompany: string;
  parentOrganisationId?: string;
  industry: string;
  organisationCategories: string[];
  orgType: string;
  status: string;
  gstin: string;
  pan: string;
  placeOfSupply: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  district: string;
  state: string;
  pincode: string;
  additionalAddresses: AdditionalAddressItem[];
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  linkedContacts: LinkedContactItem[];
  bankAccounts: BankAccountItem[];
  documentAttachments: OrganisationDocItem[];
}

export function buildBusinessProfilePayload(input: ProfilePayloadInput): Record<string, any> {
  const cleanGstin = input.taxType === 'gst' ? input.gstin.trim().toUpperCase() || undefined : undefined;
  const primaryAddress =
    input.addressLine1.trim() || input.city.trim() || input.pincode.trim()
      ? {
          type: 'REGISTERED',
          address_line1: input.addressLine1.trim() || undefined,
          address_line2: input.addressLine2.trim() || undefined,
          city: input.city.trim() || undefined,
          district: input.district.trim() || undefined,
          state: input.state.trim() || undefined,
          postal_code: input.pincode.trim() || undefined,
          country: 'India',
          is_default: true,
          gstin: cleanGstin,
        }
      : null;

  const addresses = [
    ...(primaryAddress ? [primaryAddress] : []),
    ...input.additionalAddresses.map((a) => ({
      id: a.id,
      type: a.type || 'BRANCH',
      address_line1: a.address_line1,
      address_line2: a.address_line2 || undefined,
      city: a.city || undefined,
      district: a.district || undefined,
      state: a.state || undefined,
      postal_code: a.postal_code || undefined,
      country: a.country || 'India',
      is_default: false,
    })),
  ];

  const contacts = [
    ...(input.contactName.trim() || input.contactPhone.trim()
      ? [
          {
            name: input.contactName.trim() || 'Primary Contact',
            mobile: input.contactPhone.trim() || undefined,
            phone: input.contactPhone.trim() || undefined,
            email: input.contactEmail.trim() || undefined,
            is_poc: true,
            is_primary: true,
          },
        ]
      : []),
    ...input.linkedContacts.map((c) => ({
      name: c.name,
      designation: c.designation,
      department: c.department,
      mobile: c.phone || undefined,
      phone: c.phone || undefined,
      email: c.email || undefined,
      is_primary: Boolean(c.is_primary),
      is_poc: Boolean(c.is_primary),
    })),
  ];

  return {
    name: input.cleanName,
    trade_name: input.tradeName?.trim() || input.cleanName,
    confirm_shared_statutory: input.confirmSharedStatutory || undefined,
    logo: input.logo || undefined,
    code: !input.autoGenerateCode && input.code.trim() ? input.code.trim() : undefined,
    constitution: input.constitution || undefined,
    organisation_group_id: input.organisationGroupId || undefined,
    business_category_id: input.businessCategoryId || undefined,
    business_categories: input.businessCategories.length > 0 ? input.businessCategories : undefined,
    parent_company: input.parentCompany || undefined,
    parent_organisation_id: input.parentOrganisationId,
    industry: input.industry || undefined,
    organisation_categories: input.organisationCategories.length > 0 ? input.organisationCategories : undefined,
    organisation_type: input.orgType || undefined,
    status: input.status || 'Active',
    reg_type: input.taxType === 'gst' ? 'Regular' : 'Unregistered',
    pan: input.pan.trim().toUpperCase() || undefined,
    gstin: cleanGstin,
    tax_number: cleanGstin,
    place_of_supply: input.placeOfSupply || undefined,
    primary_contact_name: input.contactName.trim() || undefined,
    primary_contact_phone: input.contactPhone.trim() || undefined,
    primary_contact_email: input.contactEmail.trim() || undefined,
    addresses,
    contacts,
    bank_accounts: input.bankAccounts.map((b) => ({
      bank_name: b.bank_name,
      account_number: b.account_number,
      ifsc_code: b.ifsc_code || (b as any).ifsc,
      branch_name: b.branch_name,
      account_type: b.account_type || 'CURRENT',
      is_primary: Boolean(b.is_primary),
    })),
    documents: input.documentAttachments.map((d) => ({
      name: d.name,
      document_type: d.docType,
      document_number: d.number || undefined,
      file_url: d.fileUrl || undefined,
      file_size: d.fileSize || undefined,
    })),
  };
}

export function normalizeCreateBusinessProfilePayload(payload: Record<string, any>): Record<string, any> {
  if (!payload.name || !String(payload.name).trim()) {
    throw new Error('Organisation name is required and cannot be empty.');
  }
  const trimmedName = String(payload.name).trim();
  const isPlaceholder =
    /^\+?\d+$/.test(trimmedName.replace(/[\s-]/g, '')) ||
    /^(walk-in|counter|cash|unknown|na|customer\s|org[\s_-])/i.test(trimmedName);
  if (isPlaceholder) {
    throw new Error(
      `'${trimmedName}' appears to be a phone number or placeholder. A valid legal or trade name is required.`
    );
  }

  const code =
    payload.code ||
    payload.tax_number ||
    trimmedName.toUpperCase().replace(/[^A-Z0-9]/g, '').substring(0, 10) +
      '-' +
      Math.floor(1000 + Math.random() * 9000);

  const primaryAddr =
    payload.billing_address ||
    payload.addresses?.find((a: any) => a.is_default || a.isPrimary) ||
    payload.addresses?.[0];

  const billingAddressPayload = primaryAddr
    ? {
        type: primaryAddr.type || 'BILLING',
        address_line1: primaryAddr.address_line1 || primaryAddr.line1 || '',
        address_line2: primaryAddr.address_line2 || primaryAddr.line2 || '',
        city: primaryAddr.city || '',
        district: primaryAddr.district || '',
        state: primaryAddr.state || '',
        postal_code: primaryAddr.postal_code || primaryAddr.pinCode || '',
        country: primaryAddr.country || 'India',
        is_default: true,
      }
    : undefined;

  const additionalAddrs =
    payload.additional_addresses ||
    (payload.addresses ? payload.addresses.filter((a: any) => a !== primaryAddr) : []);

  const additionalAddressesPayload = additionalAddrs.map((a: any) => ({
    type: a.type || 'BRANCH',
    address_line1: a.address_line1 || a.line1 || '',
    address_line2: a.address_line2 || a.line2 || '',
    city: a.city || '',
    district: a.district || '',
    state: a.state || '',
    postal_code: a.postal_code || a.pinCode || '',
    country: a.country || 'India',
    is_default: false,
  }));

  const upsertPayload: Record<string, any> = {
    name: trimmedName,
    code,
    organisation_code: code,
    trade_name: payload.trade_name || trimmedName,
    tax_number: payload.tax_number,
    gstin: payload.gstin || payload.tax_number,
    registration_number: payload.registration_number || payload.pan,
    pan: payload.pan || payload.registration_number,
    reg_type: payload.reg_type,
    constitution_type_id: payload.constitution_type_id,
    constitution_type: payload.constitution_type || payload.constitution,
    constitution: payload.constitution,
    organisation_group_id: payload.organisation_group_id,
    business_category_id: payload.business_category_id,
    business_categories: payload.business_categories,
    parent_company: payload.parent_company,
    parent_organisation_id: payload.parent_organisation_id || undefined,
    industry: payload.industry,
    organisation_categories: payload.organisation_categories,
    organisation_type: payload.organisation_type,
    status: payload.status,
    place_of_supply: payload.place_of_supply,
    logo: payload.logo,
    is_primary: payload.is_primary || false,
    billing_address: billingAddressPayload,
    shipping_address: payload.shipping_address || billingAddressPayload,
    additional_addresses: additionalAddressesPayload,
    addresses: payload.addresses,
    contacts: payload.contacts,
  };

  if (payload.primary_contact_name || payload.primary_contact_phone) {
    upsertPayload.primary_contact_name = payload.primary_contact_name;
    upsertPayload.primary_contact_designation = payload.primary_contact_designation;
    upsertPayload.primary_contact_phone = payload.primary_contact_phone;
    upsertPayload.primary_contact_email = payload.primary_contact_email;
    upsertPayload.contact_person = payload.primary_contact_name;
    upsertPayload.contact_person_designation = payload.primary_contact_designation;
    upsertPayload.mobile_no = payload.primary_contact_phone;
    upsertPayload.email = payload.primary_contact_email;
  }

  if (payload.bank_accounts && payload.bank_accounts.length > 0) {
    upsertPayload.bank_accounts = payload.bank_accounts.map((b: any) => ({
      bank_name: b.bank_name,
      account_number: b.account_number,
      ifsc_code: b.ifsc_code,
      branch_name: b.branch_name,
      account_type: b.account_type || 'CURRENT',
      is_primary: b.is_primary !== undefined ? b.is_primary : true,
    }));
  }

  if (payload.documents && payload.documents.length > 0) {
    upsertPayload.documents = payload.documents.map((d: any) => ({
      name: d.name || 'Attachment',
      document_type: d.document_type || d.docType || d.doc_type || 'OTHER',
      file_id: d.file_id || d.fileUrl || d.file_url || '',
      file_url: d.file_url || d.fileUrl || d.file_id || '',
      number: d.number || d.document_number || d.reference_number || '',
      reference_number: d.number || d.document_number || d.reference_number || '',
    }));
  }

  if (payload.linked_contacts && payload.linked_contacts.length > 0) {
    upsertPayload.linked_contacts = payload.linked_contacts;
  }

  return upsertPayload;
}
