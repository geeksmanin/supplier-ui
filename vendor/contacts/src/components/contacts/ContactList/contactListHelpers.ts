import * as XLSX from 'xlsx';

export interface Contact {
  id: string;
  code: string;
  display_name: string;
  legal_name: string | null;
  email: string | null;
  phone: string | null;
  mobile: string | null;
  status: string;
  notes: string | null;
  photo?: string | null;
  organisation_id?: string | null;
  organisation?: any | null;
  contact_type?: string | null;
  addresses?: any[] | null;
  documents?: any[] | null;
  phones?: Array<{
    id?: string;
    contact_id?: string;
    phone: string;
    is_primary?: boolean;
  }> | null;
  emails?: Array<{
    id?: string;
    contact_id?: string;
    email: string;
    is_primary?: boolean;
  }> | null;
  customer_profile?: {
    credit_limit: number;
    payment_terms: string | null;
    tax_exempt: boolean;
  } | null;
  supplier_profile?: {
    payment_terms: string | null;
    lead_time_days: number;
    preferred_supplier: boolean;
  } | null;
  vendor_profile?: {
    service_category: string | null;
    preferred_vendor: boolean;
    contract_start_date: string | null;
    contract_end_date: string | null;
  } | null;
  organisation_contacts?: Array<{
    id: string;
    organisation_id: string;
    contact_id: string;
    designation?: string | null;
    department?: string | null;
    is_poc?: boolean;
    is_primary?: boolean;
    organisation?: { id: string; name: string; code: string } | null;
  }> | null;
}

export interface ContactListProps {
  role: 'CUSTOMER' | 'SUPPLIER' | 'VENDOR' | 'EMPLOYEE';
  label: string;
  endpoint: string;
  codePrefix: string;
  contactType?: string;
}

export const INITIAL_CONTACT_FORM_DATA = {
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
  contact_type: '',
  addresses: [] as any[],
  documents: [] as any[],
  credit_limit: 0,
  payment_terms: 'NET30',
  tax_exempt: false,
  lead_time_days: 0,
  preferred_supplier: false,
  service_category: '',
  preferred_vendor: false,
  contract_start_date: '',
  contract_end_date: '',
};

export const formatContactPhones = (contact: any): string => {
  if (!contact) return '';
  const rawList: string[] = [];

  if (Array.isArray(contact.phones)) {
    contact.phones.forEach((p: any) => {
      const val = typeof p === 'string' ? p : p?.phone;
      if (val) rawList.push(...String(val).split(/:::|;|\n|\r/));
    });
  }
  if (contact.phone) rawList.push(...String(contact.phone).split(/:::|;|\n|\r/));
  if (contact.mobile) rawList.push(...String(contact.mobile).split(/:::|;|\n|\r/));
  if (contact.phone_number) rawList.push(...String(contact.phone_number).split(/:::|;|\n|\r/));

  const seen = new Set<string>();
  const uniquePhones: string[] = [];
  for (const raw of rawList) {
    const clean = String(raw || '')
      .replace(/[\u200B-\u200D\uFEFF\u200E\u200F\u202A-\u202E]/g, '')
      .trim();
    if (!clean) continue;
    const digits = clean.replace(/[^0-9]/g, '');
    const key = digits.length >= 10 ? digits.slice(-10) : digits || clean.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      uniquePhones.push(clean);
    }
  }
  return uniquePhones.join(', ');
};

export const formatContactEmails = (contact: any): string => {
  if (!contact) return '';
  const rawList: string[] = [];

  if (Array.isArray(contact.emails)) {
    contact.emails.forEach((e: any) => {
      const val = typeof e === 'string' ? e : e?.email;
      if (val) rawList.push(...String(val).split(/:::|;|,|\n|\r/));
    });
  }
  if (contact.email) rawList.push(...String(contact.email).split(/:::|;|,|\n|\r/));

  const seen = new Set<string>();
  const uniqueEmails: string[] = [];
  for (const raw of rawList) {
    const clean = String(raw || '').trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      uniqueEmails.push(clean);
    }
  }
  return uniqueEmails.join(', ');
};

export const buildContactWritePayload = (
  formData: typeof INITIAL_CONTACT_FORM_DATA,
  activeContactType: string
) => {
  const contactPayload: any = {
    contact: {
      code: formData.code,
      display_name: formData.display_name,
      legal_name: formData.legal_name || null,
      email: formData.email || null,
      phone: formData.phone || null,
      mobile: formData.mobile || null,
      notes: formData.notes || null,
      photo: formData.photo || null,
      organisation_id: formData.organisation_id || null,
      contact_type: activeContactType,
      is_active: formData.status === 'ACTIVE',
      addresses: formData.addresses.map((addr: any) => ({
        id: addr.id || null,
        type: addr.type || 'OFFICE',
        label: addr.label || null,
        attention: addr.attention || null,
        address_line1: addr.address_line1 || null,
        address_line2: addr.address_line2 || null,
        city: addr.city || null,
        state: addr.state || null,
        postal_code: addr.postal_code || null,
        country: addr.country || null,
        is_default: !!addr.is_default,
      })),
      documents: formData.documents.map((doc: any) => ({
        id: doc.id || null,
        name: doc.name || 'Document',
        document_type: doc.document_type || 'OTHER',
        file_id: doc.file_id || null,
        number: doc.number || null,
        notes: doc.notes || null,
      })),
    },
  };

  if (activeContactType === 'CUSTOMER') {
    contactPayload.credit_limit = Number(formData.credit_limit) || 0;
    contactPayload.payment_terms = formData.payment_terms || null;
    contactPayload.tax_exempt = formData.tax_exempt;
  } else if (activeContactType === 'SUPPLIER') {
    contactPayload.payment_terms = formData.payment_terms || null;
    contactPayload.lead_time_days = Number(formData.lead_time_days) || 0;
    contactPayload.preferred_supplier = formData.preferred_supplier;
  } else if (activeContactType === 'VENDOR') {
    contactPayload.service_category = formData.service_category || null;
    contactPayload.preferred_vendor = formData.preferred_vendor;
    contactPayload.contract_start_date = formData.contract_start_date
      ? new Date(formData.contract_start_date).toISOString()
      : null;
    contactPayload.contract_end_date = formData.contract_end_date
      ? new Date(formData.contract_end_date).toISOString()
      : null;
  }

  return contactPayload;
};

export const exportContactsWorkbook = (allContacts: any[], label: string, role: string): number => {
  const rows = allContacts.map((c: any, idx: number) => {
    const mappings = c.organisation_contacts || c.organisationContacts || [];
    let orgName = '';
    if (mappings.length > 0) {
      const names = mappings.map((m: any) => m.organisation?.name || m.organisationName || '').filter(Boolean);
      if (names.length > 0) orgName = names.join(', ');
    }
    if (!orgName && c.organisation) orgName = c.organisation.name || '';
    const primaryAddr = c.addresses && c.addresses.length > 0 ? c.addresses[0] : null;
    const designation = mappings[0]?.designation || c.designation_str || c.designation || '';
    const department = mappings[0]?.department || c.department || '';

    return {
      'S.No.': idx + 1,
      Code: c.code || '',
      'Display Name': c.display_name || '',
      'Legal Name': c.legal_name || '',
      Organisation: orgName,
      Phone: formatContactPhones(c),
      Email: formatContactEmails(c),
      'Contact Type': c.contact_type || role || '',
      Status: c.status || 'ACTIVE',
      Designation: designation,
      Department: department,
      'Address Line 1': primaryAddr?.address_line1 || '',
      'Address Line 2': primaryAddr?.address_line2 || '',
      City: primaryAddr?.city || '',
      State: primaryAddr?.state || '',
      'Postal Code': primaryAddr?.postal_code || '',
      Country: primaryAddr?.country || '',
      'Created At': c.created_at ? new Date(c.created_at).toLocaleDateString() : '',
    };
  });

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(rows);
  XLSX.utils.book_append_sheet(wb, ws, `${label || 'Contacts'}`);
  const dateStr = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(wb, `Contacts_${label || role || 'Export'}_${dateStr}.xlsx`);
  return rows.length;
};

export const toMasterSelectOptions = (items: Array<{ id: string; name: string }>) =>
  items.map((item) => ({ value: item.id, label: item.name }));
