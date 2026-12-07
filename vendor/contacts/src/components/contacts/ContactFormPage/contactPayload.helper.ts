import { ContactFormData, Address, Document } from './contactForm.types';

export const getWriteEndpoint = (cType: string): string => {
  const type = (cType || '').toUpperCase();
  if (type === 'CUSTOMER') return '/contacts/customers';
  if (type === 'SUPPLIER') return '/contacts/suppliers';
  if (type === 'VENDOR') return '/contacts/vendors';
  if (type === 'STAFF' || type === 'EMPLOYEE') return '/contacts/employees';
  return '/contacts/contacts';
};

export const getInitialContactFormData = (role: string): ContactFormData => ({
  code: '',
  display_name: '',
  legal_name: '',
  email: '',
  phone: '',
  mobile: '',
  status: 'ACTIVE',
  notes: '',
  photo: '',
  organisation_id: '',
  organisation: null,
  contact_type: role === 'CUSTOMER' ? 'CUSTOMER' : (role === 'EMPLOYEE' ? 'STAFF' : 'VENDOR'),
  addresses: [],
  documents: [],
  linked_organisations: [],
  bank_accounts: [],
  credit_limit: 5000,
  payment_terms: 'NET30',
  tax_exempt: false,
  lead_time_days: 7,
  preferred_supplier: false,
  service_category: '',
  preferred_vendor: false,
  contract_start_date: '',
  contract_end_date: '',
  gender: '',
  date_of_birth: '',
  anniversary: '',
  religion: '',
  profession: '',
  phones: [],
  emails: [],
  draft_address: {
    type: '',
    line: '',
    area: '',
    district: '',
    city: '',
    state: '',
    pincode: ''
  }
});

export const buildContactPayload = (
  formData: ContactFormData,
  role: string,
  autoGenerateCode: boolean
): any => {
  const activeType = (formData.contact_type || role || 'CUSTOMER').toUpperCase();

  let addressList: Address[] = [...formData.addresses];
  if (formData.draft_address && (formData.draft_address.line?.trim() || formData.draft_address.pincode?.trim())) {
    addressList.push({
      type: formData.draft_address.type || 'BILLING',
      address_line1: (formData.draft_address.line || '').trim(),
      address_line2: (formData.draft_address.area || '').trim(),
      district: (formData.draft_address.district || '').trim(),
      city: (formData.draft_address.city || '').trim(),
      state: (formData.draft_address.state || '').trim(),
      postal_code: (formData.draft_address.pincode || '').trim(),
      country: 'India',
      is_default: addressList.length === 0
    });
  }

  const contactPayload: any = {
    contact: {
      code: autoGenerateCode ? undefined : (formData.code || undefined),
      auto_generate_code: autoGenerateCode,
      display_name: formData.display_name,
      legal_name: formData.legal_name || null,
      email: formData.email || null,
      phone: formData.phone || null,
      mobile: formData.mobile || null,
      notes: formData.notes || null,
      photo: formData.photo || null,
      organisation_id: formData.organisation_id || null,
      contact_type: activeType,
      is_active: formData.status === 'ACTIVE',
      gender: formData.gender || '',
      date_of_birth: formData.date_of_birth || '',
      anniversary: formData.anniversary || '',
      religion: formData.religion || '',
      profession: formData.profession || '',
      phones: formData.phones || [],
      emails: formData.emails || [],
      addresses: addressList.map((addr) => ({
        id: addr.id || null,
        type: addr.type || 'BILLING',
        label: addr.label || null,
        attention: addr.attention || null,
        address_line1: addr.address_line1,
        address_line2: addr.address_line2 || null,
        district: addr.district || null,
        city: addr.city,
        state: addr.state,
        postal_code: addr.postal_code,
        country: addr.country,
        is_default: !!addr.is_default
      })),
      documents: (formData.documents || []).map((doc) => ({
        id: doc.id || null,
        name: doc.name,
        document_type: doc.document_type,
        file_id: doc.file_id,
        number: doc.number || null,
        notes: doc.notes || null
      })),
      linked_organisations: (formData.linked_organisations || [])
        .filter((orgMap: any) => orgMap.organisation_id && orgMap.organisation_id !== '')
        .map((orgMap: any) => ({
          organisation_id: orgMap.organisation_id,
          designation: orgMap.designation || '',
          department: orgMap.department || '',
          is_poc: !!orgMap.is_poc,
          is_primary: !!orgMap.is_primary
        })),
      bank_accounts: formData.bank_accounts || []
    }
  };

  if (activeType === 'CUSTOMER') {
    contactPayload.credit_limit = Number(formData.credit_limit) || 0;
    contactPayload.payment_terms = formData.payment_terms || null;
    contactPayload.tax_exempt = !!formData.tax_exempt;
  } else if (activeType === 'SUPPLIER') {
    contactPayload.payment_terms = formData.payment_terms || null;
    contactPayload.lead_time_days = Number(formData.lead_time_days) || 0;
    contactPayload.preferred_supplier = !!formData.preferred_supplier;
  } else if (activeType === 'VENDOR') {
    contactPayload.service_category = formData.service_category || null;
    contactPayload.preferred_vendor = !!formData.preferred_vendor;
    contactPayload.contract_start_date = formData.contract_start_date ? new Date(formData.contract_start_date).toISOString() : null;
    contactPayload.contract_end_date = formData.contract_end_date ? new Date(formData.contract_end_date).toISOString() : null;
  }

  return contactPayload;
};

export const mapContactDetailsToFormData = (c: any, role: string): ContactFormData => ({
  code: c.code || '',
  display_name: c.display_name || '',
  legal_name: c.legal_name || '',
  email: c.email || '',
  phone: c.phone || '',
  mobile: c.mobile || '',
  status: c.is_active ? 'ACTIVE' : 'INACTIVE',
  notes: c.notes || '',
  photo: c.photo || '',
  organisation_id: c.organisation_id || '',
  organisation: c.organisation || null,
  contact_type: c.contact_type || (role === 'CUSTOMER' ? 'CUSTOMER' : (role === 'EMPLOYEE' ? 'STAFF' : 'VENDOR')),
  addresses: (c.addresses || []).map((addr: any) => ({
    id: addr.id,
    type: addr.type,
    label: addr.label || '',
    attention: addr.attention || '',
    address_line1: addr.address_line1,
    address_line2: addr.address_line2 || '',
    district: addr.district || '',
    city: addr.city,
    state: addr.state,
    postal_code: addr.postal_code,
    country: addr.country,
    is_default: !!addr.is_default
  })),
  documents: (c.documents || []).map((doc: any) => ({
    id: doc.id,
    name: doc.name,
    document_type: doc.document_type,
    file_id: doc.file_id,
    number: doc.number || '',
    notes: doc.notes || ''
  })),
  linked_organisations: (c.organisation_contacts || c.linked_organisations || []).map((oc: any) => ({
    ...oc,
    organisation_name: oc.organisation_name || oc.organisation?.name || ''
  })),
  bank_accounts: c.bank_accounts || [],
  credit_limit: c.credit_limit ?? c.customer_profile?.credit_limit ?? 5000,
  payment_terms: c.payment_terms || c.customer_profile?.payment_terms || c.supplier_profile?.payment_terms || 'NET30',
  tax_exempt: !!(c.tax_exempt ?? c.customer_profile?.tax_exempt),
  lead_time_days: c.lead_time_days ?? c.supplier_profile?.lead_time_days ?? 7,
  preferred_supplier: !!(c.preferred_supplier ?? c.supplier_profile?.preferred_supplier),
  service_category: c.service_category || c.vendor_profile?.service_category || '',
  preferred_vendor: !!(c.preferred_vendor ?? c.vendor_profile?.preferred_vendor),
  contract_start_date: c.contract_start_date ? c.contract_start_date.substring(0, 10) : (c.vendor_profile?.contract_start_date ? c.vendor_profile.contract_start_date.substring(0, 10) : ''),
  contract_end_date: c.contract_end_date ? c.contract_end_date.substring(0, 10) : (c.vendor_profile?.contract_end_date ? c.vendor_profile.contract_end_date.substring(0, 10) : ''),
  gender: c.gender || '',
  date_of_birth: c.date_of_birth || '',
  anniversary: c.anniversary || '',
  religion: c.religion || '',
  profession: c.profession || '',
  phones: (c.phones || []).map((p: any) => ({ phone: p.phone, is_primary: !!p.is_primary })),
  emails: (c.emails || []).map((e: any) => ({ email: e.email, is_primary: !!e.is_primary })),
  draft_address: {
    type: '',
    line: '',
    area: '',
    district: '',
    city: '',
    state: '',
    pincode: ''
  }
});
