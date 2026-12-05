import { useState, useEffect, useCallback } from 'react';
import {
  useToast,
  getCurrentUser,
  fetchPostalCodeDetails,
  findMatchingStateOption,
  INDIAN_STATES_GST_OPTIONS,
  useMediaUpload,
} from '@geeksman/core-ui';
import {
  useCustomerContacts,
  CustomerBankAccount,
  CustomerProfileData,
} from '../../../hooks/useCustomerContacts';
import { usePicklistMaster } from '../../../hooks/usePicklistMaster';
import {
  SelfProfileFormState,
  SelfAddressFormState,
  SelfDocumentDraftState,
  DEFAULT_SELF_PROFILE_FORM,
  DEFAULT_SELF_ADDRESS_FORM,
  DEFAULT_SELF_DOCUMENT_DRAFT,
  ADDRESS_TYPE_OPTIONS,
  DOCUMENT_TYPE_OPTIONS,
  mapProfileToForm,
  mapProfileFormToPayload,
  nextClientKey,
} from './CustomerSelfProfileAgent.types';

export function useCustomerSelfProfileAgent() {
  const {
    loading,
    fetchCustomerProfile,
    updateCustomerProfile,
  } = useCustomerContacts();
  const { fetchPicklist } = usePicklistMaster();
  const { upload: uploadMedia, uploading: uploadingDocument } = useMediaUpload();
  const { showToast } = useToast();
  const currentUser = getCurrentUser();

  const [profile, setProfile] = useState<CustomerProfileData | null>(null);
  const [formData, setFormData] = useState<SelfProfileFormState>(() => ({
    ...DEFAULT_SELF_PROFILE_FORM,
    display_name: currentUser?.userName || '',
    email: currentUser?.userEmail || '',
  }));
  const [savingProfile, setSavingProfile] = useState(false);

  // Master picklists (populated safely in hook with defaults)
  const [addressTypeOptions, setAddressTypeOptions] = useState(ADDRESS_TYPE_OPTIONS);
  const [documentTypeOptions, setDocumentTypeOptions] = useState(DOCUMENT_TYPE_OPTIONS);

  // Unified inline Address builder state
  const [editingAddressKey, setEditingAddressKey] = useState<string | null>(null);
  const [addressDraft, setAddressDraft] = useState<SelfAddressFormState>(() => ({
    ...DEFAULT_SELF_ADDRESS_FORM,
  }));
  const [availableAreas, setAvailableAreas] = useState<string[]>([]);
  const [availableDistricts, setAvailableDistricts] = useState<string[]>([]);
  const [loadingPostal, setLoadingPostal] = useState(false);
  const [deleteAddressKey, setDeleteAddressKey] = useState<string | null>(null);

  // Unified inline Document builder state
  const [documentDraft, setDocumentDraft] = useState<SelfDocumentDraftState>({
    ...DEFAULT_SELF_DOCUMENT_DRAFT,
  });
  const [deleteDocumentKey, setDeleteDocumentKey] = useState<string | null>(null);

  const loadProfile = useCallback(async () => {
    const data = await fetchCustomerProfile();
    if (data) {
      setProfile(data);
      setFormData(mapProfileToForm(data));
    }
  }, [fetchCustomerProfile]);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  useEffect(() => {
    let active = true;
    const loadPicklists = async () => {
      try {
        const [addrRes, docRes] = await Promise.all([
          fetchPicklist('/contacts/address-types', { status: 'ACTIVE', limit: 100 }),
          fetchPicklist('/contacts/document-types', { status: 'ACTIVE', limit: 100 }),
        ]);
        if (!active) return;
        const addrs = Array.isArray(addrRes) ? addrRes : addrRes?.data || [];
        if (addrs.length > 0) {
          setAddressTypeOptions(
            addrs.map((at: any) => ({ value: at.code || at.name, label: at.name || at.code }))
          );
        }
        const docs = Array.isArray(docRes) ? docRes : docRes?.data || [];
        if (docs.length > 0) {
          setDocumentTypeOptions(
            docs.map((dt: any) => ({ value: dt.code || dt.name, label: dt.name || dt.code }))
          );
        }
      } catch {
        // Retain safe default picklists
      }
    };
    void loadPicklists();
    return () => {
      active = false;
    };
  }, [fetchPicklist]);

  const handleFieldChange = useCallback(
    <K extends keyof SelfProfileFormState>(field: K, value: SelfProfileFormState[K]) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
    },
    []
  );

  // ── Additional Phones ──
  const handleAddPhone = useCallback(() => {
    setFormData((prev) => ({
      ...prev,
      phones: [
        ...prev.phones,
        { clientKey: nextClientKey('phone'), phone: '', is_primary: prev.phones.length === 0 },
      ],
    }));
  }, []);

  const handlePhoneChange = useCallback((clientKey: string, phoneVal: string) => {
    setFormData((prev) => ({
      ...prev,
      phones: prev.phones.map((item) =>
        item.clientKey === clientKey ? { ...item, phone: phoneVal } : item
      ),
    }));
  }, []);

  const handlePrimaryPhoneToggle = useCallback((clientKey: string, checked: boolean) => {
    setFormData((prev) => {
      const target = prev.phones.find((item) => item.clientKey === clientKey);
      return {
        ...prev,
        phone: checked && target?.phone ? target.phone : prev.phone,
        phones: prev.phones.map((item) => ({
          ...item,
          is_primary: item.clientKey === clientKey ? checked : false,
        })),
      };
    });
  }, []);

  const handleRemovePhone = useCallback((clientKey: string) => {
    setFormData((prev) => ({
      ...prev,
      phones: prev.phones.filter((item) => item.clientKey !== clientKey),
    }));
  }, []);

  // ── Additional Emails ──
  const handleAddEmail = useCallback(() => {
    setFormData((prev) => ({
      ...prev,
      emails: [
        ...prev.emails,
        { clientKey: nextClientKey('email'), email: '', is_primary: prev.emails.length === 0 },
      ],
    }));
  }, []);

  const handleEmailChange = useCallback((clientKey: string, emailVal: string) => {
    setFormData((prev) => ({
      ...prev,
      emails: prev.emails.map((item) =>
        item.clientKey === clientKey ? { ...item, email: emailVal } : item
      ),
    }));
  }, []);

  const handlePrimaryEmailToggle = useCallback((clientKey: string, checked: boolean) => {
    setFormData((prev) => {
      const target = prev.emails.find((item) => item.clientKey === clientKey);
      return {
        ...prev,
        email: checked && target?.email ? target.email : prev.email,
        emails: prev.emails.map((item) => ({
          ...item,
          is_primary: item.clientKey === clientKey ? checked : false,
        })),
      };
    });
  }, []);

  const handleRemoveEmail = useCallback((clientKey: string) => {
    setFormData((prev) => ({
      ...prev,
      emails: prev.emails.filter((item) => item.clientKey !== clientKey),
    }));
  }, []);

  // ── Addresses (inline unified form with Pincode lookup) ──
  const handleAddressDraftChange = useCallback(
    <K extends keyof SelfAddressFormState>(field: K, value: SelfAddressFormState[K]) => {
      setAddressDraft((prev) => ({ ...prev, [field]: value }));
    },
    []
  );

  const handlePincodeChange = useCallback(async (pinValue: string) => {
    const cleanPin = pinValue.replace(/\D/g, '').slice(0, 6);
    setAddressDraft((prev) => ({ ...prev, postal_code: cleanPin }));
    if (cleanPin.length !== 6) {
      setAvailableAreas([]);
      setAvailableDistricts([]);
      return;
    }
    setLoadingPostal(true);
    try {
      const details = await fetchPostalCodeDetails(cleanPin);
      if (!details) return;
      if (details.districts && details.districts.length > 0) {
        setAvailableDistricts(details.districts);
      }
      if (details.areas && details.areas.length > 0) {
        setAvailableAreas(details.areas);
      }
      setAddressDraft((prev) => {
        const matchedState = details.state
          ? findMatchingStateOption(details.state, INDIAN_STATES_GST_OPTIONS)?.value || details.state
          : prev.state;
        const resolvedDistrict =
          details.districts && details.districts.length > 0
            ? details.districts[0]
            : details.city || prev.district;
        return {
          ...prev,
          postal_code: cleanPin,
          state: matchedState,
          district: resolvedDistrict,
          city: details.city || prev.city,
          address_line2:
            !prev.address_line2 && details.areas && details.areas.length > 0
              ? details.areas[0]
              : prev.address_line2,
        };
      });
    } finally {
      setLoadingPostal(false);
    }
  }, []);

  const handleCommitAddress = useCallback(() => {
    if (!addressDraft.address_line1.trim() || !addressDraft.city.trim()) {
      showToast('Address line 1 and city are required to add an address', 'error');
      return;
    }
    setFormData((prev) => {
      let nextList: SelfAddressFormState[];
      const normalized: SelfAddressFormState = {
        ...addressDraft,
        clientKey: editingAddressKey || addressDraft.clientKey || nextClientKey('addr'),
      };
      if (editingAddressKey) {
        nextList = prev.addresses.map((item) =>
          item.clientKey === editingAddressKey ? normalized : item
        );
      } else {
        const isFirstDefault = prev.addresses.length === 0 ? true : normalized.is_default;
        nextList = [...prev.addresses, { ...normalized, is_default: isFirstDefault }];
      }
      if (normalized.is_default) {
        const activeKey = normalized.clientKey;
        nextList = nextList.map((item) => ({
          ...item,
          is_default: item.clientKey === activeKey,
        }));
      }
      return { ...prev, addresses: nextList };
    });
    setEditingAddressKey(null);
    setAddressDraft({ ...DEFAULT_SELF_ADDRESS_FORM });
    setAvailableAreas([]);
    setAvailableDistricts([]);
  }, [addressDraft, editingAddressKey, showToast]);

  const handleEditAddress = useCallback((addr: SelfAddressFormState) => {
    setEditingAddressKey(addr.clientKey || addr.id || null);
    setAddressDraft({ ...addr });
  }, []);

  const handleCancelAddressEdit = useCallback(() => {
    setEditingAddressKey(null);
    setAddressDraft({ ...DEFAULT_SELF_ADDRESS_FORM });
    setAvailableAreas([]);
    setAvailableDistricts([]);
  }, []);

  const handleConfirmDeleteAddress = useCallback(() => {
    if (!deleteAddressKey) return;
    const targetKey = deleteAddressKey;
    setDeleteAddressKey(null);
    setFormData((prev) => ({
      ...prev,
      addresses: prev.addresses.filter((item) => item.clientKey !== targetKey),
    }));
    if (editingAddressKey === targetKey) {
      handleCancelAddressEdit();
    }
  }, [deleteAddressKey, editingAddressKey, handleCancelAddressEdit]);

  // ── Documents (upload & attach inline inside unified form) ──
  const handleDocumentDraftChange = useCallback(
    <K extends keyof SelfDocumentDraftState>(field: K, value: SelfDocumentDraftState[K]) => {
      setDocumentDraft((prev) => {
        if (field === 'file' && value instanceof File) {
          return {
            ...prev,
            file: value,
            name: prev.name.trim() ? prev.name : value.name,
          };
        }
        return { ...prev, [field]: value };
      });
    },
    []
  );

  const handleAttachDocument = useCallback(async () => {
    if (!documentDraft.file && !documentDraft.name.trim()) {
      showToast('Select a document file or enter a document title', 'error');
      return;
    }
    let uploadedUrl = '';
    if (documentDraft.file) {
      const result = await uploadMedia(documentDraft.file, 'contact-documents');
      if (!result) {
        showToast('Failed to upload document file', 'error');
        return;
      }
      uploadedUrl = result;
    }
    const resolvedName = documentDraft.name.trim() || documentDraft.file?.name || 'Document';
    setFormData((prev) => ({
      ...prev,
      documents: [
        ...prev.documents,
        {
          clientKey: nextClientKey('doc'),
          name: resolvedName,
          document_type: documentDraft.document_type || 'OTHER',
          file_id: uploadedUrl,
          file_url: uploadedUrl,
          number: documentDraft.number.trim(),
          notes: documentDraft.notes.trim(),
          uploadedAt: new Date().toISOString().slice(0, 10),
        },
      ],
    }));
    setDocumentDraft({ ...DEFAULT_SELF_DOCUMENT_DRAFT });
  }, [documentDraft, uploadMedia, showToast]);

  const handleConfirmDeleteDocument = useCallback(() => {
    if (!deleteDocumentKey) return;
    const targetKey = deleteDocumentKey;
    setDeleteDocumentKey(null);
    setFormData((prev) => ({
      ...prev,
      documents: prev.documents.filter((doc) => doc.clientKey !== targetKey),
    }));
  }, [deleteDocumentKey]);

  // ── Bank Accounts ──
  const handleBankAccountsChange = useCallback((accounts: CustomerBankAccount[]) => {
    setFormData((prev) => ({ ...prev, bank_accounts: accounts }));
  }, []);

  // ── Reset & Save Profile ──
  const handleResetProfile = useCallback(() => {
    setFormData(mapProfileToForm(profile));
    handleCancelAddressEdit();
    setDocumentDraft({ ...DEFAULT_SELF_DOCUMENT_DRAFT });
  }, [profile, handleCancelAddressEdit]);

  const handleSaveProfile = useCallback(
    async (e?: React.FormEvent) => {
      if (e) e.preventDefault();
      if (!formData.display_name.trim()) {
        showToast('Display name is required', 'error');
        return;
      }
      setSavingProfile(true);
      try {
        const payload = mapProfileFormToPayload(formData, addressDraft, editingAddressKey);
        const updated = await updateCustomerProfile(payload);
        if (updated) {
          setProfile(updated);
          setFormData(mapProfileToForm(updated));
          handleCancelAddressEdit();
          setDocumentDraft({ ...DEFAULT_SELF_DOCUMENT_DRAFT });
        }
      } finally {
        setSavingProfile(false);
      }
    },
    [
      formData,
      addressDraft,
      editingAddressKey,
      updateCustomerProfile,
      handleCancelAddressEdit,
      showToast,
    ]
  );

  return {
    loading,
    profile,
    formData,
    savingProfile,
    addressTypeOptions,
    documentTypeOptions,
    stateOptions: INDIAN_STATES_GST_OPTIONS,
    editingAddressKey,
    addressDraft,
    availableAreas,
    availableDistricts,
    loadingPostal,
    deleteAddressKey,
    setDeleteAddressKey,
    documentDraft,
    uploadingDocument,
    deleteDocumentKey,
    setDeleteDocumentKey,
    handleFieldChange,
    handleAddPhone,
    handlePhoneChange,
    handlePrimaryPhoneToggle,
    handleRemovePhone,
    handleAddEmail,
    handleEmailChange,
    handlePrimaryEmailToggle,
    handleRemoveEmail,
    handleAddressDraftChange,
    handlePincodeChange,
    handleCommitAddress,
    handleEditAddress,
    handleCancelAddressEdit,
    handleConfirmDeleteAddress,
    handleDocumentDraftChange,
    handleAttachDocument,
    handleConfirmDeleteDocument,
    handleBankAccountsChange,
    handleResetProfile,
    handleSaveProfile,
    refreshProfile: loadProfile,
  };
}
