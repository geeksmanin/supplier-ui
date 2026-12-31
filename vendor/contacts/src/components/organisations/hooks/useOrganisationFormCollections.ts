import { useState, useCallback, useEffect } from 'react';
import {
  uploadMediaFile,
  findMatchingStateOption,
  INDIAN_STATES_GST_OPTIONS,
} from '@geeksman/core-ui';
import { fetchPostalCodeDetails } from '../../../services/postalService';
import {
  AddressItemData,
  DocumentItemData,
  ContactPersonItemData,
  BankAccountItemData,
} from '../cards/CreateOrganisationCard.types';

interface UseOrganisationFormCollectionsParams {
  initialData?: any;
  name: string;
  phone: string;
  email: string;
  setPhone: (val: string) => void;
  setEmail: (val: string) => void;
  showToast: (msg: string, type?: 'success' | 'error' | 'warning' | 'info') => void;
  fetchCustomerProfile: () => Promise<any>;
}

export function useOrganisationFormCollections({
  initialData,
  name,
  phone,
  email,
  setPhone,
  setEmail,
  showToast,
  fetchCustomerProfile,
}: UseOrganisationFormCollectionsParams) {
  // Multiple Addresses State
  const [addresses, setAddresses] = useState<AddressItemData[]>(initialData?.addresses || []);
  const [editingAddressIndex, setEditingAddressIndex] = useState<number | null>(null);
  const [draftAddrType, setDraftAddrType] = useState('BRANCH');
  const [draftAddrLine, setDraftAddrLine] = useState('');
  const [draftAddrLine2, setDraftAddrLine2] = useState('');
  const [draftAddrCity, setDraftAddrCity] = useState('');
  const [draftAddrDistrict, setDraftAddrDistrict] = useState('');
  const [draftAddrState, setDraftAddrState] = useState('');
  const [draftAddrPin, setDraftAddrPin] = useState('');
  const [loadingPostal, setLoadingPostal] = useState(false);

  const handlePincodeChange = useCallback(async (val: string) => {
    const cleaned = val.replace(/\D/g, '').slice(0, 6);
    setDraftAddrPin(cleaned);
    if (cleaned.length === 6) {
      setLoadingPostal(true);
      try {
        const details = await fetchPostalCodeDetails(cleaned);
        if (details) {
          if (details.state) {
            const matched = findMatchingStateOption(details.state, INDIAN_STATES_GST_OPTIONS);
            setDraftAddrState(matched ? matched.value : details.state);
          }
          if (details.districts && details.districts.length > 0) {
            setDraftAddrDistrict(details.districts[0]);
          } else if (details.city) {
            setDraftAddrDistrict(details.city);
          }
          if (details.city) {
            setDraftAddrCity(details.city);
          } else if (details.districts && details.districts.length > 0) {
            setDraftAddrCity(details.districts[0]);
          }
          if (details.areas && details.areas.length > 0) {
            setDraftAddrLine2((prev) => prev || details.areas[0]);
          }
        }
      } catch (_) {
        // silent fallback
      } finally {
        setLoadingPostal(false);
      }
    }
  }, []);

  const handleSaveAddress = useCallback(() => {
    if (!draftAddrLine.trim() && !draftAddrCity.trim() && !draftAddrPin.trim()) {
      showToast('Please enter address details before adding', 'warning');
      return;
    }
    const newAddr: AddressItemData = {
      id: editingAddressIndex !== null ? addresses[editingAddressIndex]?.id || String(Date.now()) : String(Date.now()),
      type: draftAddrType,
      line1: draftAddrLine.trim(),
      line2: draftAddrLine2.trim() || undefined,
      city: draftAddrCity.trim(),
      district: draftAddrDistrict.trim() || undefined,
      state: draftAddrState.trim(),
      pinCode: draftAddrPin.trim(),
      isPrimary: addresses.length === 0,
    };

    if (editingAddressIndex !== null) {
      setAddresses(prev => {
        const updated = [...prev];
        updated[editingAddressIndex] = newAddr;
        return updated;
      });
      setEditingAddressIndex(null);
      showToast('Address updated', 'success');
    } else {
      setAddresses(prev => [...prev, newAddr]);
      showToast('Address added', 'success');
    }

    setDraftAddrLine('');
    setDraftAddrLine2('');
    setDraftAddrCity('');
    setDraftAddrDistrict('');
    setDraftAddrState('');
    setDraftAddrPin('');
  }, [draftAddrLine, draftAddrLine2, draftAddrCity, draftAddrDistrict, draftAddrState, draftAddrPin, draftAddrType, editingAddressIndex, addresses, showToast]);

  const handleEditAddress = useCallback((idx: number) => {
    const item = addresses[idx];
    if (!item) return;
    setEditingAddressIndex(idx);
    setDraftAddrType(item.type);
    setDraftAddrLine(item.line1 || '');
    setDraftAddrLine2(item.line2 || '');
    setDraftAddrCity(item.city || '');
    setDraftAddrDistrict(item.district || '');
    setDraftAddrState(item.state || '');
    setDraftAddrPin(item.pinCode || '');
  }, [addresses]);

  const handleCancelAddressEdit = useCallback(() => {
    setEditingAddressIndex(null);
    setDraftAddrLine('');
    setDraftAddrLine2('');
    setDraftAddrCity('');
    setDraftAddrDistrict('');
    setDraftAddrState('');
    setDraftAddrPin('');
  }, []);

  const handleRemoveAddress = useCallback((idx: number) => {
    setAddresses(prev => prev.filter((_, i) => i !== idx));
  }, []);

  // Document Attachments State
  const [documents, setDocuments] = useState<DocumentItemData[]>(initialData?.documents || []);
  const [draftDocType, setDraftDocType] = useState('GST Certificate');
  const [draftDocName, setDraftDocName] = useState('');
  const [draftDocNumber, setDraftDocNumber] = useState('');
  const [draftDocFile, setDraftDocFile] = useState<File | null>(null);
  const [uploadingDoc, setUploadingDoc] = useState(false);

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 20 * 1024 * 1024) {
      showToast('File size must be under 20MB', 'warning');
      return;
    }
    setDraftDocFile(file);
    if (!draftDocName) {
      setDraftDocName(file.name.replace(/\.[^/.]+$/, ''));
    }
  }, [draftDocName, showToast]);

  const handleAddDocument = useCallback(async () => {
    if (!draftDocFile && !draftDocName) {
      showToast('Please select a file or enter document name', 'warning');
      return;
    }

    setUploadingDoc(true);
    let uploadedUrl = '';
    const fileSizeStr = draftDocFile ? `${(draftDocFile.size / 1024).toFixed(1)} KB` : '';

    try {
      if (draftDocFile) {
        uploadedUrl = await uploadMediaFile(draftDocFile, 'organisations');
      }

      const newDoc: DocumentItemData = {
        id: 'doc-' + Date.now(),
        name: draftDocName.trim() || draftDocFile?.name || 'Document',
        docType: draftDocType,
        number: draftDocNumber.trim() || undefined,
        fileUrl: uploadedUrl,
        fileSize: fileSizeStr,
        uploadedAt: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      };

      setDocuments(prev => [...prev, newDoc]);
      showToast('Document attached successfully', 'success');

      setDraftDocFile(null);
      setDraftDocName('');
      setDraftDocNumber('');
    } catch (err: any) {
      showToast(err.message || 'Failed to upload document', 'error');
    } finally {
      setUploadingDoc(false);
    }
  }, [draftDocFile, draftDocName, draftDocType, draftDocNumber, showToast]);

  const handleRemoveDocument = useCallback((idx: number) => {
    setDocuments(prev => prev.filter((_, i) => i !== idx));
  }, []);

  // Linked Contact Persons State
  const [contacts, setContacts] = useState<ContactPersonItemData[]>(initialData?.contacts || []);
  const [draftContactName, setDraftContactName] = useState('');
  const [draftContactDesignation, setDraftContactDesignation] = useState('Director');
  const [draftContactDepartment, setDraftContactDepartment] = useState('');
  const [draftContactPhone, setDraftContactPhone] = useState('');
  const [draftContactEmail, setDraftContactEmail] = useState('');
  const [draftContactIsPrimary, setDraftContactIsPrimary] = useState(false);

  // Auto-fetch signed in customer profile to prefill first contact
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (contacts.length > 0) return;
      const profile = await fetchCustomerProfile();
      if (!profile || cancelled) return;
      const fullName = [profile.first_name, profile.last_name].filter(Boolean).join(' ').trim();
      const pName = profile.display_name || fullName || profile.legal_name || '';
      const pPhone = profile.mobile || profile.phone || profile.phone_number || '';
      const pEmail = profile.email || '';
      if (pName || pPhone) {
        setContacts([
          {
            id: 'contact-' + Date.now(),
            name: pName || 'Primary Contact',
            designation: 'Proprietor / Director',
            phone: pPhone,
            email: pEmail,
            is_primary: true,
          },
        ]);
        if (pPhone && !phone) setPhone(pPhone);
        if (pEmail && !email) setEmail(pEmail);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [fetchCustomerProfile, contacts.length, phone, email, setPhone, setEmail]);

  const handleAddContact = useCallback(() => {
    if (!draftContactName.trim() && !draftContactPhone.trim()) {
      showToast('Please enter contact person name or phone number', 'warning');
      return;
    }
    const isFirst = contacts.length === 0;
    const newContact: ContactPersonItemData = {
      id: 'contact-' + Date.now(),
      name: draftContactName.trim(),
      designation: draftContactDesignation.trim() || undefined,
      department: draftContactDepartment.trim() || undefined,
      phone: draftContactPhone.trim(),
      email: draftContactEmail.trim() || undefined,
      is_primary: isFirst || draftContactIsPrimary,
    };

    setContacts(prev => {
      let updated = [...prev];
      if (newContact.is_primary) {
        updated = updated.map(c => ({ ...c, is_primary: false }));
      }
      return [...updated, newContact];
    });

    setDraftContactName('');
    setDraftContactDepartment('');
    setDraftContactPhone('');
    setDraftContactEmail('');
    setDraftContactIsPrimary(false);
    showToast('Contact person added', 'success');
  }, [draftContactName, draftContactDesignation, draftContactDepartment, draftContactPhone, draftContactEmail, draftContactIsPrimary, contacts.length, showToast]);

  const handleRemoveContact = useCallback((idx: number) => {
    setContacts(prev => prev.filter((_, i) => i !== idx));
  }, []);

  const handleSetPrimaryContact = useCallback((idx: number) => {
    setContacts(prev => prev.map((c, i) => ({ ...c, is_primary: i === idx })));
  }, []);

  // Multiple Bank Accounts State
  const [bankAccounts, setBankAccounts] = useState<BankAccountItemData[]>(initialData?.bankAccounts || []);
  const [draftBankName, setDraftBankName] = useState('');
  const [draftAccountNumber, setDraftAccountNumber] = useState('');
  const [draftIfscCode, setDraftIfscCode] = useState('');
  const [draftAccountHolder, setDraftAccountHolder] = useState('');
  const [draftAccountType, setDraftAccountType] = useState('Current');
  const [draftBankIsPrimary, setDraftBankIsPrimary] = useState(false);

  const handleAddBank = useCallback(() => {
    if (!draftBankName.trim() && !draftAccountNumber.trim()) {
      showToast('Please enter bank name and account number', 'warning');
      return;
    }
    const isFirst = bankAccounts.length === 0;
    const newBank: BankAccountItemData = {
      id: 'bank-' + Date.now(),
      bank_name: draftBankName.trim(),
      account_number: draftAccountNumber.trim(),
      ifsc_code: draftIfscCode.trim().toUpperCase(),
      account_holder_name: draftAccountHolder.trim() || name.trim() || undefined,
      account_type: draftAccountType,
      is_primary: isFirst || draftBankIsPrimary,
    };

    setBankAccounts(prev => {
      let updated = [...prev];
      if (newBank.is_primary) {
        updated = updated.map(b => ({ ...b, is_primary: false }));
      }
      return [...updated, newBank];
    });

    setDraftBankName('');
    setDraftAccountNumber('');
    setDraftIfscCode('');
    setDraftAccountHolder('');
    setDraftBankIsPrimary(false);
    showToast('Bank account added', 'success');
  }, [draftBankName, draftAccountNumber, draftIfscCode, draftAccountHolder, draftAccountType, draftBankIsPrimary, bankAccounts.length, name, showToast]);

  const handleRemoveBank = useCallback((idx: number) => {
    setBankAccounts(prev => prev.filter((_, i) => i !== idx));
  }, []);

  const handleSetPrimaryBank = useCallback((idx: number) => {
    setBankAccounts(prev => prev.map((b, i) => ({ ...b, is_primary: i === idx })));
  }, []);

  return {
    addresses, setAddresses,
    draftAddrType, setDraftAddrType,
    draftAddrLine, setDraftAddrLine,
    draftAddrLine2, setDraftAddrLine2,
    draftAddrCity, setDraftAddrCity,
    draftAddrDistrict, setDraftAddrDistrict,
    draftAddrState, setDraftAddrState,
    draftAddrPin, handlePincodeChange,
    loadingPostal,
    editingAddressIndex,
    handleSaveAddress,
    handleEditAddress,
    handleCancelAddressEdit,
    handleRemoveAddress,

    documents, setDocuments,
    draftDocType, setDraftDocType,
    draftDocName, setDraftDocName,
    draftDocNumber, setDraftDocNumber,
    draftDocFile,
    uploadingDoc,
    handleFileChange,
    handleAddDocument,
    handleRemoveDocument,

    contacts, setContacts,
    draftContactName, setDraftContactName,
    draftContactDesignation, setDraftContactDesignation,
    draftContactDepartment, setDraftContactDepartment,
    draftContactPhone, setDraftContactPhone,
    draftContactEmail, setDraftContactEmail,
    draftContactIsPrimary, setDraftContactIsPrimary,
    handleAddContact,
    handleRemoveContact,
    handleSetPrimaryContact,

    bankAccounts, setBankAccounts,
    draftBankName, setDraftBankName,
    draftAccountNumber, setDraftAccountNumber,
    draftIfscCode, setDraftIfscCode,
    draftAccountHolder, setDraftAccountHolder,
    draftAccountType, setDraftAccountType,
    draftBankIsPrimary, setDraftBankIsPrimary,
    handleAddBank,
    handleRemoveBank,
    handleSetPrimaryBank,
  };
}
