import * as XLSX from 'xlsx';
import { DuplicateContactItem } from './ContactImportTables';

export interface ParsedContactsSummary {
  organisations: any[];
  contacts: any[];
  addresses: any[];
}

export const getCol = (row: any, ...aliases: string[]): string => {
  if (!row) return '';
  for (const a of aliases) {
    if (row[a] !== undefined && row[a] !== null) {
      const str = String(row[a]).trim();
      if (str !== '') return str;
    }
  }
  for (const a of aliases) {
    const cleanA = a.toLowerCase().replace(/[^a-z0-9]/g, '');
    for (const k of Object.keys(row)) {
      const cleanK = k.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (cleanA === cleanK && row[k] !== undefined && row[k] !== null) {
        const str = String(row[k]).trim();
        if (str !== '') return str;
      }
    }
  }
  return '';
};

export const parseSheetWithBannerDetection = (sheet: XLSX.WorkSheet): any[] => {
  const rawMatrix: any[][] = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
  if (!rawMatrix || rawMatrix.length === 0) return [];

  let headerRowIdx = 0;
  if (rawMatrix.length > 1) {
    const firstRowNonEmpty = (rawMatrix[0] || []).filter((c) => String(c).trim() !== '').length;
    const secondRowNonEmpty = (rawMatrix[1] || []).filter((c) => String(c).trim() !== '').length;
    if (firstRowNonEmpty <= 2 && secondRowNonEmpty >= 3 && secondRowNonEmpty > firstRowNonEmpty) {
      headerRowIdx = 1;
    }
  }

  const headers = (rawMatrix[headerRowIdx] || []).map((h) => String(h).trim());
  const resultRows: any[] = [];
  for (let rIdx = headerRowIdx + 1; rIdx < rawMatrix.length; rIdx++) {
    const row = rawMatrix[rIdx] || [];
    const rowObj: Record<string, any> = {};
    let hasData = false;
    for (let cIdx = 0; cIdx < headers.length; cIdx++) {
      const colHeader = headers[cIdx];
      if (!colHeader) continue;
      const val = row[cIdx] !== undefined ? String(row[cIdx]).trim() : '';
      if (val !== '') hasData = true;
      rowObj[colHeader] = val;
    }
    if (hasData) {
      rowObj.__rowNum = rIdx + 1;
      resultRows.push(rowObj);
    }
  }
  return resultRows;
};

const splitCompoundValues = (val: string): string[] => {
  if (!val) return [];
  const clean = String(val).replace(/[\u200B-\u200D\uFEFF\u200E\u200F\u202A-\u202E]/g, '').trim();
  if (!clean) return [];
  return clean.split(/:::|;|\n|\r/).map((s) => s.trim()).filter((s) => Boolean(s) && /[0-9a-zA-Z]/.test(s));
};

const extractAllPhones = (row: any): string[] => {
  const rawList: string[] = [];
  const p1 = getCol(row, 'Phone', 'phone', 'phone_number', 'mobile', 'primary_phone', 'Phone 1 - Value', 'Phone 1', 'Mobile 1');
  if (p1) rawList.push(...splitCompoundValues(p1));
  for (let i = 2; i <= 16; i++) {
    const pVal = getCol(row, `Phone ${i} - Value`, `phone_${i}_value`, `Phone ${i}`, `phone${i}`, `Mobile ${i}`);
    if (pVal) rawList.push(...splitCompoundValues(pVal));
  }
  const addl = getCol(row, 'AdditionalPhones', 'additional_phones', 'other_phones', 'phone2', 'Phone2');
  if (addl) rawList.push(...splitCompoundValues(addl));

  const seen = new Set<string>();
  const result: string[] = [];
  for (const p of rawList) {
    const digits = p.replace(/[^0-9]/g, '');
    const key = digits.length >= 10 ? digits.slice(-10) : digits || p;
    if (!seen.has(key)) { seen.add(key); result.push(p); }
  }
  return result;
};

const extractAllEmails = (row: any): string[] => {
  const rawList: string[] = [];
  const e1 = getCol(row, 'Email', 'email', 'email_address', 'primary_email', 'E-mail 1 - Value', 'Email 1');
  if (e1) rawList.push(...splitCompoundValues(e1));
  for (let i = 2; i <= 8; i++) {
    const eVal = getCol(row, `E-mail ${i} - Value`, `email_${i}_value`, `E-mail ${i}`, `email${i}`);
    if (eVal) rawList.push(...splitCompoundValues(eVal));
  }
  const seen = new Set<string>();
  const result: string[] = [];
  for (const e of rawList) {
    const clean = e.toLowerCase().trim();
    if (clean && !seen.has(clean)) { seen.add(clean); result.push(clean); }
  }
  return result;
};

export const extractContactFields = (row: any) => {
  let name = getCol(row, 'DisplayName', 'display_name', 'name', 'full_name', 'contact_name');
  const first = getCol(row, 'First Name', 'first_name', 'firstname');
  const middle = getCol(row, 'Middle Name', 'middle_name', 'middlename');
  const last = getCol(row, 'Last Name', 'last_name', 'lastname');
  if (!name) name = [first, middle, last].filter(Boolean).join(' ').trim();

  const phones = extractAllPhones(row);
  const phone = phones[0] || '';
  const phone2 = phones[1] || '';
  const additionalPhones = phones.slice(1).join(' ::: ');
  const emails = extractAllEmails(row);
  const email = emails[0] || '';
  const org = getCol(row, 'OrganisationName', 'organization_name', 'organisation_name', 'org_name', 'company', 'company_name', 'Organization Name');
  const title = getCol(row, 'Designation', 'designation', 'job_title', 'Organization Title', 'title');
  if (!name && phone) name = phone;
  else if (!name && email) name = email;

  return { name, phone, phone2, phones, additionalPhones, email, emails, org, title, first, last };
};

export const parseContactsExcelFile = (file: File): Promise<ParsedContactsSummary> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const wb = XLSX.read(e.target?.result, { type: 'binary', cellDates: true });
        let orgsSheet: any[] = [];
        let contactsSheet: any[] = [];
        let addressesSheet: any[] = [];

        wb.SheetNames.forEach((sName) => {
          const sLower = sName.toLowerCase();
          const rows = parseSheetWithBannerDetection(wb.Sheets[sName]);
          if (sLower.includes('org') || sLower.includes('company') || sLower.includes('client_org')) orgsSheet = rows;
          else if (sLower.includes('contact') || sLower.includes('people') || sLower.includes('person') || sLower.includes('customer') || sLower.includes('lead')) contactsSheet = rows;
          else if (sLower.includes('address')) addressesSheet = rows;
        });

        if (orgsSheet.length === 0 && contactsSheet.length === 0 && wb.SheetNames.length > 0) {
          const firstSheetRows = parseSheetWithBannerDetection(wb.Sheets[wb.SheetNames[0]]);
          const keys = Object.keys(firstSheetRows[0] || {}).map((k) => k.toLowerCase());
          const isOrgExclusive =
            (keys.includes('pan') || keys.includes('gst') || keys.includes('gstin') || keys.includes('tax_number')) &&
            !keys.includes('phone') && !keys.includes('email') && !keys.includes('mobile') && !keys.includes('display_name') && !keys.includes('first_name');
          if (isOrgExclusive) orgsSheet = firstSheetRows;
          else contactsSheet = firstSheetRows;
        }

        const enrichedContacts = contactsSheet.map((r, idx) => {
          const extracted = extractContactFields(r);
          return {
            DisplayName: extracted.name || r.DisplayName || r.display_name || `Contact ${idx + 1}`,
            Phone: extracted.phone,
            Phone2: extracted.phone2,
            Email: extracted.email,
            OrganisationName: extracted.org,
            Designation: extracted.title,
            ...r,
          };
        });
        resolve({ organisations: orgsSheet, contacts: enrichedContacts, addresses: addressesSheet });
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = (err) => reject(err);
    reader.readAsBinaryString(file);
  });

export const validateParsedContacts = (parsed: ParsedContactsSummary): { clientErrors: any[]; dups: DuplicateContactItem[] } => {
  const clientErrors: any[] = [];
  const dups: DuplicateContactItem[] = [];
  const seenOrgCodes = new Map<string, number>();
  const seenPANs = new Map<string, number>();
  const seenGSTs = new Map<string, number>();
  const seenContactPhones = new Map<string, number>();
  const seenContactEmails = new Map<string, number>();

  parsed.organisations.forEach((org, idx) => {
    const values = Object.values(org).filter((v) => (typeof v === 'string' ? v.trim() !== '' : v !== null && v !== undefined));
    if (values.length <= 1) return;
    const rowNum = org.__rowNum || idx + 2;
    const code = getCol(org, 'Code', 'code', 'organisation_code', 'org_code');
    const name = getCol(org, 'Name', 'name', 'organisation_name', 'org_name', 'company_name');
    const pan = getCol(org, 'PAN', 'pan', 'registration_number');
    const gst = getCol(org, 'GST', 'gst', 'tax_number');

    if (!name) clientErrors.push({ row_number: rowNum, sheet_name: 'Organisations', field: 'Name', value: '', message: 'Organisation Name is mandatory when defining an organisation' });
    if (code) {
      if (seenOrgCodes.has(code.toLowerCase())) dups.push({ id: `org-code-${idx}`, sheet_name: 'Organisations', field: 'Code', value: code, first_row_index: seenOrgCodes.get(code.toLowerCase())!, duplicate_row_index: rowNum, array_index: idx });
      else seenOrgCodes.set(code.toLowerCase(), rowNum);
    }
    if (pan) {
      const panUpper = pan.toUpperCase();
      if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(panUpper)) clientErrors.push({ row_number: rowNum, sheet_name: 'Organisations', field: 'PAN', value: pan, message: 'Invalid PAN format (Expected e.g. ABCDE1234F)' });
      else if (seenPANs.has(panUpper)) dups.push({ id: `org-pan-${idx}`, sheet_name: 'Organisations', field: 'PAN', value: panUpper, first_row_index: seenPANs.get(panUpper)!, duplicate_row_index: rowNum, array_index: idx });
      else seenPANs.set(panUpper, rowNum);
    }
    if (gst) {
      const gstUpper = gst.toUpperCase();
      if (!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(gstUpper)) clientErrors.push({ row_number: rowNum, sheet_name: 'Organisations', field: 'GST', value: gst, message: 'Invalid GSTIN format (Expected 15 alphanumeric e.g. 29ABCDE1234F1Z5)' });
      else if (seenGSTs.has(gstUpper)) dups.push({ id: `org-gst-${idx}`, sheet_name: 'Organisations', field: 'GST', value: gstUpper, first_row_index: seenGSTs.get(gstUpper)!, duplicate_row_index: rowNum, array_index: idx });
      else seenGSTs.set(gstUpper, rowNum);
    }
  });

  parsed.contacts.forEach((cnt, idx) => {
    const rowNum = cnt.__rowNum || idx + 2;
    const { name, phone, phones, email } = extractContactFields(cnt);
    if (!name && !phone && !email) clientErrors.push({ row_number: rowNum, sheet_name: 'Contacts', field: 'DisplayName', value: '', message: 'Contact requires at least a Name, Phone number, or Email address' });
    (phones || []).forEach((p) => {
      const cleanPhone = p.replace(/[^0-9]/g, '');
      const phoneKey = cleanPhone.length >= 10 ? cleanPhone.slice(-10) : cleanPhone;
      if (phoneKey.length >= 7) {
        if (seenContactPhones.has(phoneKey)) dups.push({ id: `cnt-phone-${idx}-${phoneKey}`, sheet_name: 'Contacts', field: 'Phone', value: p, first_row_index: seenContactPhones.get(phoneKey)!, duplicate_row_index: rowNum, array_index: idx });
        else seenContactPhones.set(phoneKey, rowNum);
      }
    });
    if (email) {
      const cleanEmail = email.toLowerCase();
      if (!cleanEmail.includes('@') || !cleanEmail.includes('.')) clientErrors.push({ row_number: rowNum, sheet_name: 'Contacts', field: 'Email', value: email, message: 'Invalid email address syntax' });
      else if (seenContactEmails.has(cleanEmail)) dups.push({ id: `cnt-email-${idx}`, sheet_name: 'Contacts', field: 'Email', value: cleanEmail, first_row_index: seenContactEmails.get(cleanEmail)!, duplicate_row_index: rowNum, array_index: idx });
      else seenContactEmails.set(cleanEmail, rowNum);
    }
  });

  return { clientErrors, dups };
};

export const buildSanitizedContactsUploadFile = (parsedDataSummary: ParsedContactsSummary): File => {
  const wb = XLSX.utils.book_new();
  const normalizedContacts = parsedDataSummary.contacts.map((cnt, idx) => {
    const { name, phone, phone2, additionalPhones, email, org, title, first, last } = extractContactFields(cnt);
    const code = getCol(cnt, 'Code', 'code', 'contact_code') || `CNT-${idx + 1}`;
    return {
      Code: code, DisplayName: name || `Contact ${idx + 1}`, FirstName: first || '', LastName: last || '',
      Phone: phone || '', Phone2: phone2 || '', AdditionalPhones: additionalPhones || '', Email: email || '',
      OrganisationName: org || '', Designation: title || '',
      AddressLine1: getCol(cnt, 'AddressLine1', 'address_line1', 'Address 1 - Formatted', 'Address 1 - Street', 'address') || '',
      City: getCol(cnt, 'City', 'city', 'Address 1 - City') || '',
      State: getCol(cnt, 'State', 'state', 'Address 1 - Region') || '',
      PostalCode: getCol(cnt, 'PostalCode', 'postal_code', 'Address 1 - Postal Code', 'pin') || '',
    };
  });
  if (normalizedContacts.length > 0) XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(normalizedContacts), 'Contacts');
  if (parsedDataSummary.organisations.length > 0) XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(parsedDataSummary.organisations.map(({ __rowNum, ...rest }) => rest)), 'Organisations');
  if (parsedDataSummary.addresses.length > 0) XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(parsedDataSummary.addresses.map(({ __rowNum, ...rest }) => rest)), 'Addresses');
  const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([wbout], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  return new File([blob], 'staged_contacts_clean.xlsx', { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
};

export const downloadContactsSampleWorkbook = () => {
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet([
    { Code: 'CNT-001', DisplayName: 'Amit Sharma', FirstName: 'Amit', LastName: 'Sharma', Phone: '+919876543210', Email: 'amit.sharma@example.com', OrganisationName: 'Acme Enterprises Pvt Ltd', Designation: 'Purchasing Manager', AddressLine1: '123 Industrial Area, Phase 1', City: 'Bengaluru', State: 'Karnataka', PostalCode: '560001' },
    { Code: 'CNT-002', DisplayName: 'Priya Patel', FirstName: 'Priya', LastName: 'Patel', Phone: '+919876543211', Email: 'priya.patel@example.com', OrganisationName: '', Designation: 'Independent Consultant', AddressLine1: '456 Commercial Hub', City: 'Mumbai', State: 'Maharashtra', PostalCode: '400001' },
    { Code: 'CNT-003', DisplayName: 'Rahul Verma', FirstName: 'Rahul', LastName: 'Verma', Phone: '+919876543212', Email: 'rahul.verma@example.com', OrganisationName: '', Designation: '', AddressLine1: '', City: 'Delhi', State: 'Delhi', PostalCode: '110001' },
  ]), 'Contacts');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet([
    { Code: 'ORG-001', Name: 'Acme Enterprises Pvt Ltd', GST: '29ABCDE1234F1Z5', PAN: 'ABCDE1234F', TaxNumber: '29ABCDE1234F1Z5', RegistrationNumber: 'ABCDE1234F', PrimaryContactName: 'Amit Sharma', PrimaryContactEmail: 'amit.sharma@example.com', PrimaryContactPhone: '+919876543210', PriceLevel: 'Standard', Status: 'ACTIVE' },
    { Code: 'ORG-002', Name: 'Global Logistics Solutions', GST: '27FGHIJ5678K1Z2', PAN: 'FGHIJ5678K', TaxNumber: '27FGHIJ5678K1Z2', RegistrationNumber: 'FGHIJ5678K', PrimaryContactName: 'Jane Smith', PrimaryContactEmail: 'jane@globallogistics.com', PrimaryContactPhone: '+919876543211', PriceLevel: 'Wholesale', Status: 'ACTIVE' },
  ]), 'Organisations (Optional)');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet([
    { ParentCode: 'CNT-001', Type: 'OFFICE', AddressLine1: '123 Industrial Area, Phase 1', AddressLine2: 'Near Ring Road', City: 'Bengaluru', State: 'Karnataka', PostalCode: '560001', Country: 'India' },
    { ParentCode: 'CNT-002', Type: 'BILLING', AddressLine1: '456 Commercial Hub', AddressLine2: 'Express Tower', City: 'Mumbai', State: 'Maharashtra', PostalCode: '400001', Country: 'India' },
  ]), 'Addresses (Optional)');
  XLSX.writeFile(wb, 'Contacts_MultiSheet_Template.xlsx');
};

export const downloadContactsErrorWorkbook = (errors: any[]) => {
  const reportRows = errors.map((e: any, idx: number) => ({
    'S.No': idx + 1, 'Row Number': e.row_number || '-', 'Worksheet': e.sheet_name || 'Organisations',
    'Field / Column': e.field || '-', 'Rejected Value': e.value !== undefined ? String(e.value) : '-', 'Error Message': e.message || '-',
  }));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(reportRows), 'Validation_Errors');
  XLSX.writeFile(wb, 'Contact_Import_Errors.xlsx');
};

export const downloadContactsInvalidWorkbook = (errors: any[], parsedDataSummary: ParsedContactsSummary) => {
  const invalidRowNums = new Set(errors.map((e: any) => Number(e.row_number)));
  const wb = XLSX.utils.book_new();
  const invalidOrgs = parsedDataSummary.organisations.filter((o, idx) => invalidRowNums.has(o.__rowNum || idx + 2));
  const invalidCnts = parsedDataSummary.contacts.filter((c, idx) => invalidRowNums.has(c.__rowNum || idx + 2));
  const invalidAddrs = parsedDataSummary.addresses.filter((a, idx) => invalidRowNums.has(a.__rowNum || idx + 2));
  if (invalidOrgs.length > 0) XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(invalidOrgs), 'Organisations');
  if (invalidCnts.length > 0) XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(invalidCnts), 'Contacts');
  if (invalidAddrs.length > 0) XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(invalidAddrs), 'Addresses');
  XLSX.writeFile(wb, 'Invalid_Rows_Only.xlsx');
};

export const downloadContactsCleanedWorkbook = (parsedDataSummary: ParsedContactsSummary) => {
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(parsedDataSummary.organisations), 'Organisations');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(parsedDataSummary.contacts), 'Contacts');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(parsedDataSummary.addresses), 'Addresses');
  XLSX.writeFile(wb, 'Cleaned_Contacts_Staging.xlsx');
};
