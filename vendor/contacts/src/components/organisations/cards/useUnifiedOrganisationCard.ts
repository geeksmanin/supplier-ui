import React, { useState, useEffect } from 'react';
import { SelectOption, useMediaUpload, useToast } from '@geeksman/core-ui';
import type { UnifiedOrganisationCardProps } from './UnifiedOrganisationCard';

export const UNIFIED_CONSTITUTION_OPTIONS: SelectOption[] = [
  { value: '', label: 'Select Constitution (Optional)' },
  { value: 'Private Limited Company', label: 'Private Limited Company' },
  { value: 'Proprietorship', label: 'Proprietorship' },
  { value: 'Partnership', label: 'Partnership' },
  { value: 'Limited Liability Partnership (LLP)', label: 'Limited Liability Partnership (LLP)' },
  { value: 'Public Limited Company', label: 'Public Limited Company' },
  { value: 'Trust / Society / NGO', label: 'Trust / Society / NGO' },
];

export function useUnifiedOrganisationCard({
  business,
  onSave,
  addresses = [],
  contacts = [],
  bankAccounts = [],
  documents = [],
}: UnifiedOrganisationCardProps) {
  const safeAddresses = Array.isArray(addresses)
    ? addresses
    : Array.isArray((addresses as any)?.addresses)
      ? (addresses as any).addresses
      : Array.isArray((addresses as any)?.data)
        ? (addresses as any).data
        : [];

  const safeContacts = Array.isArray(contacts)
    ? contacts
    : Array.isArray((contacts as any)?.contacts)
      ? (contacts as any).contacts
      : Array.isArray((contacts as any)?.data)
        ? (contacts as any).data
        : [];

  const safeBankAccounts = Array.isArray(bankAccounts)
    ? bankAccounts
    : Array.isArray((bankAccounts as any)?.bank_accounts)
      ? (bankAccounts as any).bank_accounts
      : Array.isArray((bankAccounts as any)?.data)
        ? (bankAccounts as any).data
        : [];

  const safeDocuments = Array.isArray(documents)
    ? documents
    : Array.isArray((documents as any)?.documents)
      ? (documents as any).documents
      : Array.isArray((documents as any)?.data)
        ? (documents as any).data
        : Array.isArray((business as any)?.documents)
          ? (business as any).documents
          : [];

  const primaryAddress = safeAddresses.find((a: any) => a.is_default) || safeAddresses[0] || null;
  const primaryContact = safeContacts.find((c: any) => c.is_primary || c.is_poc) || safeContacts[0] || null;
  const initialContactName =
    primaryContact?.first_name || (primaryContact as any)?.name || business.primary_contact_name || '';
  const initialContactPhone =
    primaryContact?.phone_number || (primaryContact as any)?.phone || business.primary_contact_phone || '';
  const initialContactEmail = primaryContact?.email || business.primary_contact_email || '';

  const primaryBank = safeBankAccounts.find((b: any) => b.is_primary) || safeBankAccounts[0] || null;
  const initialBankName = primaryBank?.bank_name || '';
  const initialAccountNumber = primaryBank?.account_number || '';
  const initialIfscCode = primaryBank?.ifsc_code || '';

  const [name, setName] = useState(business?.name || '');
  const [tradeName, setTradeName] = useState(business?.trade_name || business?.name || '');
  const [constitution, setConstitution] = useState(business?.constitution || '');
  const [gstin, setGstin] = useState(business?.gstin || '');
  const [pan, setPan] = useState(business?.pan || '');
  const [logo, setLogo] = useState(business?.logo || business?.logo_url || '');

  const { showToast } = useToast();
  const { uploadMedia, uploading: uploadingLogo } = useMediaUpload();

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return;
    try {
      const res = await uploadMedia(file, 'organisations');
      const uploadedId = res?.upload_id || res?.filename || res?.url;
      if (uploadedId) {
        setLogo(uploadedId);
      }
    } catch (err: any) {
      showToast(err?.message || 'Failed to upload logo', 'error');
    }
  };

  const [addressLine1, setAddressLine1] = useState(primaryAddress?.address_line1 || '');
  const [city, setCity] = useState(primaryAddress?.city || '');
  const [state, setState] = useState(primaryAddress?.state || '');
  const [pincode, setPincode] = useState(primaryAddress?.postal_code || '');

  const [pocName, setPocName] = useState(initialContactName);
  const [pocPhone, setPocPhone] = useState(initialContactPhone);
  const [pocEmail, setPocEmail] = useState(initialContactEmail);

  const [bankName, setBankName] = useState(initialBankName);
  const [accountNumber, setAccountNumber] = useState(initialAccountNumber);
  const [ifscCode, setIfscCode] = useState(initialIfscCode);

  useEffect(() => {
    setName(business.name || '');
    setTradeName(business.trade_name || business.name || '');
    setConstitution(business.constitution || '');
    setGstin(business.gstin || '');
    setPan(business.pan || '');
    setLogo(business.logo || business.logo_url || '');
  }, [business]);

  useEffect(() => {
    if (primaryAddress) {
      setAddressLine1(primaryAddress.address_line1 || '');
      setCity(primaryAddress.city || '');
      setState(primaryAddress.state || '');
      setPincode(primaryAddress.postal_code || '');
    } else {
      setAddressLine1('');
      setCity('');
      setState('');
      setPincode('');
    }
  }, [primaryAddress]);

  useEffect(() => {
    setPocName(initialContactName);
    setPocPhone(initialContactPhone);
    setPocEmail(initialContactEmail);
  }, [initialContactName, initialContactPhone, initialContactEmail]);

  useEffect(() => {
    setBankName(initialBankName);
    setAccountNumber(initialAccountNumber);
    setIfscCode(initialIfscCode);
  }, [initialBankName, initialAccountNumber, initialIfscCode]);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onSave) return;
    await onSave({
      name: name.trim(),
      trade_name: tradeName.trim() || name.trim(),
      constitution,
      logo: logo.trim() || undefined,
      gstin: gstin.trim().toUpperCase(),
      pan: pan.trim().toUpperCase(),
      addresses: addressLine1.trim()
        ? [
            {
              type: 'REGISTERED',
              is_default: true,
              address_line1: addressLine1.trim(),
              city: city.trim(),
              state: state.trim(),
              postal_code: pincode.trim(),
            },
          ]
        : undefined,
      contact: pocName.trim() || pocPhone.trim() || pocEmail.trim()
        ? {
            name: pocName.trim(),
            phone: pocPhone.trim() || undefined,
            email: pocEmail.trim(),
          }
        : undefined,
      bank: bankName.trim() || accountNumber.trim()
        ? {
            bank_name: bankName.trim(),
            account_number: accountNumber.trim(),
            ifsc_code: ifscCode.trim().toUpperCase(),
          }
        : undefined,
    });
  };

  return {
    safeAddresses,
    safeContacts,
    safeBankAccounts,
    safeDocuments,
    primaryAddress,
    primaryContact,
    primaryBank,
    name,
    setName,
    tradeName,
    setTradeName,
    constitution,
    setConstitution,
    gstin,
    setGstin,
    pan,
    setPan,
    logo,
    setLogo,
    uploadingLogo,
    handleLogoUpload,
    addressLine1,
    setAddressLine1,
    city,
    setCity,
    state,
    setState,
    pincode,
    setPincode,
    pocName,
    setPocName,
    pocPhone,
    setPocPhone,
    pocEmail,
    setPocEmail,
    bankName,
    setBankName,
    accountNumber,
    setAccountNumber,
    ifscCode,
    setIfscCode,
    handleFormSubmit,
  };
}

export type UseUnifiedOrganisationCardReturn = ReturnType<typeof useUnifiedOrganisationCard>;
