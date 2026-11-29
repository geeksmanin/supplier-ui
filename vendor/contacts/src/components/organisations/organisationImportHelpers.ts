export interface ParsedOrganisationsSummary {
  organisations: any[];
  contacts: any[];
  addresses: any[];
}

export interface DuplicateRecordItem {
  id: string;
  sheet_name: 'Organisations' | 'Contacts' | 'Addresses';
  field: string;
  value: string;
  first_row_index: number;
  duplicate_row_index: number;
  array_index: number;
}

export const getFieldVal = (item: any, ...keys: string[]): string => {
  if (!item) return '';
  for (const k of keys) {
    if (item[k] !== undefined && item[k] !== null && String(item[k]).trim() !== '') return String(item[k]).trim();
  }
  const itemKeys = Object.keys(item);
  for (const k of keys) {
    const lowerK = k.toLowerCase().replace(/[^a-z0-9]/g, '');
    for (const ik of itemKeys) {
      const lowerIK = ik.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (lowerK === lowerIK && item[ik] !== undefined && item[ik] !== null && String(item[ik]).trim() !== '') {
        return String(item[ik]).trim();
      }
    }
  }
  return '';
};

export const getErrorSheetName = (err: any): string => String(err?.sheet_name || err?.SheetName || err?.sheet || err?.Sheet || '').trim();
export const getErrorRowIndex = (err: any): number => Number(err?.row_index ?? err?.RowIndex ?? err?.row_num ?? err?.row_number ?? err?.row ?? err?.Row) || 0;

export const parseOrganisationExcelSheets = async (file: File): Promise<ParsedOrganisationsSummary> => {
  const XLSX = await import('xlsx');
  return new Promise<ParsedOrganisationsSummary>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const wb = XLSX.read(evt.target?.result, { type: 'binary' });
        let orgs: any[] = [];
        let cnts: any[] = [];
        let addrs: any[] = [];
        wb.SheetNames.forEach((sheetName) => {
          const lowerName = sheetName.toLowerCase().trim();
          const data = XLSX.utils.sheet_to_json(wb.Sheets[sheetName]);
          if (lowerName.includes('organisation') || lowerName.includes('company') || lowerName.includes('org')) orgs = data;
          else if (lowerName.includes('contact') || lowerName.includes('person') || lowerName.includes('poc')) cnts = data;
          else if (lowerName.includes('address') || lowerName.includes('location')) addrs = data;
        });
        if (orgs.length === 0 && wb.SheetNames.length > 0) orgs = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]);

        const orgCodeToNameMap: Record<string, string> = {};
        orgs.forEach((org: any) => {
          const code = String(org.Code || org.code || '').trim().toLowerCase();
          const name = String(org.Name || org.name || '').trim();
          if (code && name) orgCodeToNameMap[code] = name;
        });

        cnts = cnts.map((c: any) => {
          let cOrgCode = String(c.OrganisationCode || c.organisation_code || c.OrgCode || c.org_code || '').trim();
          if (!cOrgCode && orgs.length === 1) cOrgCode = String(orgs[0].Code || orgs[0].code || '').trim();
          const currentName = c.Name || c.name || c.DisplayName || c.display_name || c.first_name || c.First_Name;
          const fallbackOrgName = cOrgCode ? orgCodeToNameMap[cOrgCode.toLowerCase()] : (orgs[0]?.Name || orgs[0]?.name);
          const resolvedName = currentName || fallbackOrgName || '';
          return { ...c, OrganisationCode: cOrgCode, organisation_code: cOrgCode, Name: resolvedName, name: resolvedName, DisplayName: resolvedName };
        });

        addrs = addrs.map((a: any) => {
          let currentParent = a.ParentCode || a.parent_code || a.Parent_Code || a['Parent Code'] || a.OrganisationCode || a.organisation_code;
          if (!currentParent && orgs.length === 1) currentParent = orgs[0].Code || orgs[0].code || '';
          return currentParent ? { ...a, ParentCode: currentParent, parent_code: currentParent } : a;
        });
        resolve({ organisations: orgs, contacts: cnts, addresses: addrs });
      } catch (err) { reject(err); }
    };
    reader.onerror = (err) => reject(err);
    reader.readAsBinaryString(file);
  });
};

export const runOrganisationFallbackChecks = (parsedData: ParsedOrganisationsSummary) => {
  const errors: any[] = [];
  const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
  const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
  const orgCodeSet = new Set<string>();

  parsedData.organisations.forEach((org, idx) => {
    const code = getFieldVal(org, 'Code', 'code', 'OrganisationCode', 'organisation_code', 'OrgCode');
    if (!code) errors.push({ sheet_name: 'Organisations', row_index: idx + 2, field: 'Code', message: 'Organisation Code is mandatory', value: '' });
    else orgCodeSet.add(code.toLowerCase());
    if (!getFieldVal(org, 'Name', 'name', 'OrganisationName', 'organisation_name', 'Company Name')) {
      errors.push({ sheet_name: 'Organisations', row_index: idx + 2, field: 'Name', message: 'Organisation Name is mandatory', value: '' });
    }
    const gst = getFieldVal(org, 'GST', 'gst', 'TaxNumber', 'tax_number', 'Tax Number (GST)', 'Tax Number').toUpperCase();
    if (gst && gst !== '-' && !gstRegex.test(gst)) {
      errors.push({ sheet_name: 'Organisations', row_index: idx + 2, field: 'GST', message: `Invalid GSTIN format '${gst}' (must be 15 alphanumeric characters matching GSTIN pattern)`, value: gst });
    }
    const pan = getFieldVal(org, 'PAN', 'pan', 'RegistrationNumber', 'registration_number', 'Registration Number (PAN)', 'Registration Number').toUpperCase();
    if (pan && pan !== '-' && !panRegex.test(pan)) {
      errors.push({ sheet_name: 'Organisations', row_index: idx + 2, field: 'PAN', message: `Invalid PAN format '${pan}' (must be 10 characters matching PAN pattern, e.g. ABCDE1234F)`, value: pan });
    }
  });

  parsedData.contacts.forEach((ct, idx) => {
    const orgCode = getFieldVal(ct, 'OrganisationCode', 'organisation_code', 'ParentCode', 'parent_code', 'Code');
    if (!orgCode) errors.push({ sheet_name: 'Contacts', row_index: idx + 2, field: 'OrganisationCode', message: 'OrganisationCode is mandatory to link contact with organisation', value: '' });
    else if (orgCodeSet.size > 0 && !orgCodeSet.has(orgCode.toLowerCase())) errors.push({ sheet_name: 'Contacts', row_index: idx + 2, field: 'OrganisationCode', message: `Parent OrganisationCode '${orgCode}' not found in Organisations sheet`, value: orgCode });
  });

  parsedData.addresses.forEach((addr, idx) => {
    const parentCode = getFieldVal(addr, 'ParentCode', 'parent_code', 'OrganisationCode', 'organisation_code');
    if (!parentCode) errors.push({ sheet_name: 'Addresses', row_index: idx + 2, field: 'ParentCode', message: 'ParentCode is mandatory to link address with organisation', value: '' });
    else if (orgCodeSet.size > 0 && !orgCodeSet.has(parentCode.toLowerCase())) errors.push({ sheet_name: 'Addresses', row_index: idx + 2, field: 'ParentCode', message: `ParentCode '${parentCode}' not found in Organisations sheet`, value: parentCode });
  });
  return errors;
};

export const computeDuplicateOrganisationRecords = (
  parsedDataSummary: ParsedOrganisationsSummary,
  importResponse: any
): DuplicateRecordItem[] => {
  const duplicates: DuplicateRecordItem[] = [];
  const checkArray = (items: any[], sheetName: 'Organisations' | 'Contacts' | 'Addresses', keyExtractors: { field: string; getKey: (item: any) => string }[]) => {
    keyExtractors.forEach(({ field, getKey }) => {
      const seenMap = new Map<string, number>();
      items.forEach((item, idx) => {
        const val = getKey(item)?.trim();
        if (!val) return;
        const lowerVal = val.toLowerCase();
        if (seenMap.has(lowerVal)) {
          const firstIdx = seenMap.get(lowerVal)!;
          duplicates.push({ id: `${sheetName}-${field}-${idx}-${firstIdx}`, sheet_name: sheetName, field, value: val, first_row_index: firstIdx + 2, duplicate_row_index: idx + 2, array_index: idx });
        } else seenMap.set(lowerVal, idx);
      });
    });
  };
  checkArray(parsedDataSummary.organisations, 'Organisations', [
    { field: 'Code', getKey: (o) => getFieldVal(o, 'Code', 'code', 'OrganisationCode', 'organisation_code', 'OrgCode') },
    { field: 'Tax Number (GST)', getKey: (o) => getFieldVal(o, 'GST', 'gst', 'TaxNumber', 'tax_number', 'Tax Number (GST)', 'Tax Number', 'tax_num') },
    { field: 'Registration Number (PAN)', getKey: (o) => getFieldVal(o, 'PAN', 'pan', 'RegistrationNumber', 'registration_number', 'Registration Number (PAN)', 'Registration Number', 'reg_num') },
    { field: 'Name', getKey: (o) => getFieldVal(o, 'Name', 'name', 'OrganisationName', 'organisation_name', 'Company Name', 'CompanyName') },
  ]);
  checkArray(parsedDataSummary.contacts, 'Contacts', [
    { field: 'Code', getKey: (c) => getFieldVal(c, 'Code', 'code', 'ContactCode') },
    { field: 'Email', getKey: (c) => getFieldVal(c, 'Email', 'email', 'PrimaryContactEmail', 'ContactEmail') },
    { field: 'Phone', getKey: (c) => getFieldVal(c, 'Phone', 'phone', 'PrimaryContactPhone', 'ContactPhone', 'Mobile') },
  ]);
  checkArray(parsedDataSummary.addresses, 'Addresses', [
    { field: 'Address Line', getKey: (a) => { const l = getFieldVal(a, 'AddressLine1', 'address_line1', 'Address Line 1', 'Address'); const p = getFieldVal(a, 'PostalCode', 'postal_code', 'PIN', 'PinCode', 'ZipCode'); return l ? `${l}-${p}` : ''; } },
  ]);
  if (importResponse?.errors && Array.isArray(importResponse.errors)) {
    importResponse.errors.forEach((err: any) => {
      const msg = String(err.message || '').toLowerCase();
      if (msg.includes('already exists') || msg.includes('duplicate')) {
        const sheet = String(err.sheet_name || 'Organisations');
        const sheetName: 'Organisations' | 'Contacts' | 'Addresses' = sheet.toLowerCase().includes('contact') ? 'Contacts' : sheet.toLowerCase().includes('address') ? 'Addresses' : 'Organisations';
        const rIdx = Number(err.row_index) || 2;
        if (!duplicates.some((d) => d.sheet_name === sheetName && d.duplicate_row_index === rIdx)) {
          duplicates.push({ id: `backend-${sheetName}-${rIdx}`, sheet_name: sheetName, field: err.field || 'Record Conflict', value: String(err.value || 'Duplicate'), first_row_index: 1, duplicate_row_index: rIdx, array_index: rIdx >= 2 ? rIdx - 2 : 0 });
        }
      }
    });
  }
  return duplicates;
};

export const exportOrganisationsSampleWorkbook = async () => {
  const XLSX = await import('xlsx');
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet([
    { code: 'ORG-001', name: 'Acme Corporation', legal_name: 'Acme Corp Pvt Ltd', tax_number: '27AAAAA0000A1Z5', registration_number: 'AACCA1234F', organisation_type: 'CUSTOMER', industry: 'Manufacturing', website: 'https://acme.com' },
    { code: 'ORG-002', name: 'Global Tech Suppliers', legal_name: 'Global Tech India Ltd', tax_number: '29BBBBB1111B2Z6', registration_number: 'BBCCB5678G', organisation_type: 'SUPPLIER', industry: 'Information Technology', website: 'https://globaltech.com' },
  ]), 'Organisations');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet([
    { organisation_code: 'ORG-001', code: 'CNT-001', name: 'John Doe', email: 'john@acme.com', phone: '+919876543210', designation: 'Procurement Manager', department: 'Purchasing', is_primary: 'TRUE' },
    { organisation_code: 'ORG-002', code: 'CNT-002', name: 'Alice Smith', email: 'alice@globaltech.com', phone: '+919812345678', designation: 'Account Manager', department: 'Sales', is_primary: 'TRUE' },
  ]), 'Contacts');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet([
    { parent_code: 'ORG-001', address_type: 'HEADQUARTERS', address_line1: '123 Business Park', address_line2: 'Sector 62', state: 'Uttar Pradesh', district: 'Gautam Buddha Nagar', city: 'Noida', postal_code: '201301', country: 'India', is_primary: 'TRUE' },
  ]), 'Addresses');
  XLSX.writeFile(wb, 'Organisations_Import_Template.xlsx');
};

export const exportOrganisationsCleanedWorkbook = async (parsedDataSummary: ParsedOrganisationsSummary) => {
  const XLSX = await import('xlsx');
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(parsedDataSummary.organisations), 'Organisations');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(parsedDataSummary.contacts), 'Contacts');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(parsedDataSummary.addresses), 'Addresses');
  XLSX.writeFile(wb, `Cleaned_Organisations_Import_${Date.now()}.xlsx`);
};

export const exportOrganisationsInvalidWorkbook = async (
  errors: any[],
  parsedDataSummary: ParsedOrganisationsSummary
): Promise<boolean> => {
  const XLSX = await import('xlsx');
  const wb = XLSX.utils.book_new();
  const idxMap: Record<'organisations' | 'contacts' | 'addresses', Set<number>> = { organisations: new Set(), contacts: new Set(), addresses: new Set() };
  errors.forEach((err: any) => {
    const sName = getErrorSheetName(err).toLowerCase();
    const rIndex = getErrorRowIndex(err);
    if (!rIndex) return;
    const arrayIdx = rIndex - 2;
    if (sName.includes('org')) idxMap.organisations.add(arrayIdx);
    else if (sName.includes('contact')) idxMap.contacts.add(arrayIdx);
    else if (sName.includes('address') || sName.includes('addr')) idxMap.addresses.add(arrayIdx);
  });
  const invalidOrgs = parsedDataSummary.organisations.filter((_, idx) => idxMap.organisations.has(idx));
  const invalidContacts = parsedDataSummary.contacts.filter((_, idx) => idxMap.contacts.has(idx));
  const invalidAddresses = parsedDataSummary.addresses.filter((_, idx) => idxMap.addresses.has(idx));
  let hasExported = false;
  if (invalidOrgs.length > 0) { XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(invalidOrgs), 'Organisations'); hasExported = true; }
  if (invalidContacts.length > 0) { XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(invalidContacts), 'Contacts'); hasExported = true; }
  if (invalidAddresses.length > 0) { XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(invalidAddresses), 'Addresses'); hasExported = true; }
  if (!hasExported) return false;
  XLSX.writeFile(wb, 'invalid_rows_report.xlsx');
  return true;
};
