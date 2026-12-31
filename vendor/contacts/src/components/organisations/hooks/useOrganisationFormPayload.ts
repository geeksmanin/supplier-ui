import { SelectOption, uploadMediaFile } from '@geeksman/core-ui';
import {
  AddressItemData,
  BankAccountItemData,
  ContactPersonItemData,
  DocumentItemData,
} from '../cards/CreateOrganisationCard.types';

export const CONSTITUTION_FALLBACK_OPTIONS: SelectOption[] = [
  { value: '', label: 'Select Constitution' },
  { value: 'Proprietorship', label: 'Proprietorship' },
  { value: 'Partnership', label: 'Partnership' },
  { value: 'LLP', label: 'Limited Liability Partnership (LLP)' },
  { value: 'Private Limited Company', label: 'Private Limited Company' },
  { value: 'Public Limited Company', label: 'Public Limited Company' },
  { value: 'Government / PSU', label: 'Government / PSU' },
  { value: 'Trust / Society / NGO', label: 'Trust / Society / NGO' },
];

export const CONSTITUTION_OPTIONS = CONSTITUTION_FALLBACK_OPTIONS;

export const ADDRESS_TYPE_FALLBACK_OPTIONS: SelectOption[] = [
  { value: 'REGISTERED', label: 'Registered Office' },
  { value: 'BILLING', label: 'Billing Address' },
  { value: 'SHIPPING', label: 'Shipping / Delivery' },
  { value: 'BRANCH', label: 'Branch / Godown' },
  { value: 'WAREHOUSE', label: 'Warehouse' },
];

export const ADDRESS_TYPE_OPTIONS = ADDRESS_TYPE_FALLBACK_OPTIONS;

export async function uploadOrganisationLogoFile(
  file: File,
  showToast: (msg: string, type?: 'success' | 'error' | 'warning' | 'info') => void
): Promise<string | null> {
  if (!file.type.startsWith('image/')) {
    showToast('Please upload an image file (PNG, JPG, SVG)', 'warning');
    return null;
  }
  if (file.size > 5 * 1024 * 1024) {
    showToast('Logo file size must be less than 5MB', 'warning');
    return null;
  }
  const url = await uploadMediaFile(file, 'organisations');
  showToast('Logo uploaded successfully', 'success');
  return url;
}

export async function linkSecondaryContacts(
  orgId: string,
  effectiveContacts: ContactPersonItemData[],
  saveContactPerson: (orgId: string, contact: any) => Promise<any>
): Promise<void> {
  for (let i = 1; i < effectiveContacts.length; i++) {
    const c = effectiveContacts[i];
    try {
      await saveContactPerson(orgId, {
        first_name: c.name,
        phone_number: c.phone,
        phone: c.phone,
        email: c.email,
        designation: c.designation,
        department: c.department,
        is_primary: false,
        is_poc: false,
      });
    } catch (_) {
      // silent fallback
    }
  }
}

export const DOCUMENT_TYPE_FALLBACK_OPTIONS: SelectOption[] = [
  { value: 'GST Certificate', label: 'GST Certificate' },
  { value: 'PAN Card', label: 'PAN Card' },
  { value: 'Certificate of Incorporation', label: 'Certificate of Incorporation' },
  { value: 'MSME / Udyam', label: 'MSME / Udyam Registration' },
  { value: 'Cancelled Cheque', label: 'Cancelled Cheque' },
  { value: 'Trade License', label: 'Trade License' },
  { value: 'FSSAI License', label: 'FSSAI License' },
  { value: 'Drug License', label: 'Drug License' },
  { value: 'Other', label: 'Other Document' },
];

export const DOCUMENT_TYPE_OPTIONS = DOCUMENT_TYPE_FALLBACK_OPTIONS;

export const BANK_ACCOUNT_TYPE_OPTIONS: SelectOption[] = [
  { value: 'Current', label: 'Current Account' },
  { value: 'Savings', label: 'Savings Account' },
  { value: 'OD / CC', label: 'OD / Cash Credit (CC)' },
];

export interface BuildOrganisationPayloadInput {
  name: string;
  tradeName: string;
  code: string;
  autoGenerateCode: boolean;
  constitution: string;
  logo: string;
  phone: string;
  email: string;
  remarks: string;
  gstin: string;
  pan: string;
  regType: string;
  confirmSharedStatutory?: boolean;
  addresses: AddressItemData[];
  documents: DocumentItemData[];
  contacts: ContactPersonItemData[];
  bankAccounts: BankAccountItemData[];
  draftAddrType: string;
  draftAddrLine: string;
  draftAddrLine2: string;
  draftAddrCity: string;
  draftAddrDistrict: string;
  draftAddrState: string;
  draftAddrPin: string;
  draftContactName: string;
  draftContactPhone: string;
  draftContactEmail: string;
  draftContactDesignation: string;
  draftContactDepartment: string;
  draftContactIsPrimary: boolean;
  draftBankName: string;
  draftAccountNumber: string;
  draftIfscCode: string;
  draftAccountHolder: string;
  draftAccountType: string;
  draftBankIsPrimary: boolean;
  draftDocFile: File | null;
  draftDocName: string;
  draftDocType: string;
  draftDocNumber: string;
}

export async function buildOrganisationFormPayload(
  input: BuildOrganisationPayloadInput
): Promise<{ payload?: Record<string, any>; effectiveContacts: ContactPersonItemData[]; validationError?: string }> {
  const generatedCode =
    input.autoGenerateCode || !input.code.trim()
      ? (input.gstin.trim() || input.name.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').substring(0, 10)) +
        '-' +
        Math.floor(1000 + Math.random() * 9000)
      : input.code.trim();

  const effectiveAddresses = [...input.addresses];
  if (input.draftAddrLine.trim() || input.draftAddrCity.trim() || input.draftAddrPin.trim()) {
    if (!input.draftAddrLine.trim() || !input.draftAddrCity.trim() || !input.draftAddrState.trim() || !input.draftAddrPin.trim()) {
      return { effectiveContacts: [], validationError: 'Please complete required draft address fields (Address Line, City, State, PIN code)' };
    }
    effectiveAddresses.push({
      id: 'draft-addr-' + Date.now(),
      type: input.draftAddrType || 'REGISTERED',
      line1: input.draftAddrLine.trim(),
      line2: input.draftAddrLine2.trim() || undefined,
      city: input.draftAddrCity.trim(),
      district: input.draftAddrDistrict.trim() || undefined,
      state: input.draftAddrState.trim(),
      pinCode: input.draftAddrPin.trim(),
      isPrimary: effectiveAddresses.length === 0,
    });
  }

  const effectiveContacts = [...input.contacts];
  if (input.draftContactName.trim() || input.draftContactPhone.trim()) {
    if (!input.draftContactName.trim() || !input.draftContactPhone.trim()) {
      return { effectiveContacts: [], validationError: 'Please enter both contact name and phone number for the draft contact' };
    }
    effectiveContacts.push({
      id: 'draft-contact-' + Date.now(),
      name: input.draftContactName.trim(),
      designation: input.draftContactDesignation.trim() || undefined,
      department: input.draftContactDepartment.trim() || undefined,
      phone: input.draftContactPhone.trim(),
      email: input.draftContactEmail.trim() || undefined,
      is_primary: effectiveContacts.length === 0 || input.draftContactIsPrimary,
    });
  }

  const effectiveBankAccounts = [...input.bankAccounts];
  if (input.draftBankName.trim() || input.draftAccountNumber.trim() || input.draftIfscCode.trim()) {
    if (!input.draftBankName.trim() || !input.draftAccountNumber.trim()) {
      return { effectiveContacts: [], validationError: 'Please enter both bank name and account number for the draft bank account' };
    }
    effectiveBankAccounts.push({
      id: 'draft-bank-' + Date.now(),
      bank_name: input.draftBankName.trim(),
      account_number: input.draftAccountNumber.trim(),
      ifsc_code: input.draftIfscCode.trim().toUpperCase(),
      account_holder_name: input.draftAccountHolder.trim() || input.name.trim() || undefined,
      account_type: input.draftAccountType,
      is_primary: effectiveBankAccounts.length === 0 || input.draftBankIsPrimary,
    });
  }

  const effectiveDocuments = [...input.documents];
  if (input.draftDocFile || input.draftDocName.trim()) {
    let uploadedUrl = '';
    if (input.draftDocFile) {
      uploadedUrl = await uploadMediaFile(input.draftDocFile, 'organisations');
    }
    effectiveDocuments.push({
      id: 'draft-doc-' + Date.now(),
      name: input.draftDocName.trim() || input.draftDocFile?.name || 'Document',
      docType: input.draftDocType,
      document_type: input.draftDocType,
      number: input.draftDocNumber.trim() || undefined,
      fileUrl: uploadedUrl,
      file_id: uploadedUrl,
      file_url: uploadedUrl,
      fileSize: input.draftDocFile ? `${(input.draftDocFile.size / 1024).toFixed(1)} KB` : undefined,
      uploadedAt: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
    });
  }

  const primaryContact = effectiveContacts.find(c => c.is_primary) || effectiveContacts[0];
  const primaryAddr = effectiveAddresses.find(a => a.isPrimary) || effectiveAddresses[0];
  const additionalAddrs = effectiveAddresses.filter(a => a !== primaryAddr);

  const billingAddressPayload = primaryAddr
    ? {
        type: primaryAddr.type || 'BILLING',
        address_line1: primaryAddr.line1,
        address_line2: primaryAddr.line2,
        city: primaryAddr.city,
        state: primaryAddr.state,
        district: primaryAddr.district,
        postal_code: primaryAddr.pinCode,
        country: 'India',
        is_default: true,
      }
    : undefined;

  const additionalAddressesPayload = additionalAddrs.map(a => ({
    type: a.type || 'BRANCH',
    address_line1: a.line1,
    address_line2: a.line2,
    city: a.city,
    state: a.state,
    district: a.district,
    postal_code: a.pinCode,
    country: 'India',
    is_default: false,
  }));

  const cleanGstin = input.gstin.trim().toUpperCase();
  const cleanPan = input.pan.trim().toUpperCase() || (cleanGstin.length === 15 ? cleanGstin.substring(2, 12) : undefined);
  const effectiveRegType = input.regType || (cleanGstin ? 'Regular' : 'Unregistered');

  const payload: Record<string, any> = {
    name: input.name.trim(),
    code: generatedCode,
    organisation_code: generatedCode,
    trade_name: input.tradeName.trim() || input.name.trim(),
    gst: cleanGstin || undefined,
    pan: cleanPan || undefined,
    confirm_shared_statutory: input.confirmSharedStatutory || undefined,
    tax_number: cleanGstin || undefined,
    registration_number: cleanPan || undefined,
    reg_type: effectiveRegType,
    registration_type: effectiveRegType,
    constitution: input.constitution,
    constitution_type: input.constitution,
    logo: input.logo.trim() || undefined,
    phone: input.phone.trim() || primaryContact?.phone || undefined,
    email: input.email.trim() || primaryContact?.email || undefined,
    remark: input.remarks.trim() || undefined,
    is_primary: false,
    primary_contact_name: primaryContact?.name || undefined,
    primary_contact_phone: primaryContact?.phone || undefined,
    primary_contact_email: primaryContact?.email || undefined,
    primary_contact_designation: primaryContact?.designation || undefined,
    billing_address: billingAddressPayload,
    shipping_address: billingAddressPayload,
    additional_addresses: additionalAddressesPayload,
    addresses: effectiveAddresses.map(a => ({
      type: a.type,
      is_default: a.isPrimary,
      address_line1: a.line1,
      address_line2: a.line2,
      city: a.city,
      state: a.state,
      district: a.district,
      postal_code: a.pinCode,
      country: 'India',
      gstin: cleanGstin || undefined,
    })),
    bank_accounts: effectiveBankAccounts.map(b => ({
      bank_name: b.bank_name,
      account_number: b.account_number,
      ifsc_code: b.ifsc_code,
      account_holder_name: b.account_holder_name || input.name.trim(),
      is_primary: b.is_primary,
    })),
    documents: effectiveDocuments.map(d => ({
      name: d.name || 'Document',
      document_type: (d as any).document_type || d.docType || 'Other',
      doc_type: (d as any).document_type || d.docType || 'Other',
      file_id: (d as any).file_id || d.fileUrl || '',
      file_url: d.fileUrl || (d as any).file_id || '',
      number: d.number || (d as any).reference_number || undefined,
      reference_number: d.number || (d as any).reference_number || undefined,
      file_size: d.fileSize,
    })),
    linked_contacts: effectiveContacts.map(c => ({
      name: c.name,
      designation: c.designation,
      department: c.department,
      phone: c.phone,
      email: c.email,
      is_primary: c.is_primary,
    })),
  };

  return { payload, effectiveContacts };
}
