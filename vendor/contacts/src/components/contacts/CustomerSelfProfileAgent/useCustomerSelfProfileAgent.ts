import { useState, useEffect, useCallback } from 'react';
import {
  useToast,
  getCurrentUser,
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
  SelfDocumentDraftState,
  DEFAULT_SELF_PROFILE_FORM,
  DEFAULT_SELF_DOCUMENT_DRAFT,
  ADDRESS_TYPE_OPTIONS,
  DOCUMENT_TYPE_OPTIONS,
  mapProfileToForm,
  mapProfileFormToPayload,
  nextClientKey,
} from './CustomerSelfProfileAgent.types';
import { useSelfProfileAddressBuilder } from './useSelfProfileAddressBuilder';

const BASIC_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ESSENTIAL_PROFILE_FIELDS = new Set<keyof SelfProfileFormState>([
  'display_name',
  'mobile',
  'email',
]);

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
  const [isEditing, setIsEditing] = useState(false);
  const [isMoreDetailsOpen, setIsMoreDetailsOpen] = useState(false);
  const [hasEditedMoreDetails, setHasEditedMoreDetails] = useState(false);

  const handleStartEdit = useCallback(() => {
    setIsEditing(true);
  }, []);

  const toggleMoreDetails = useCallback(() => {
    setIsMoreDetailsOpen((prev) => !prev);
  }, []);

  const markMoreDetailsEdited = useCallback(() => {
    setHasEditedMoreDetails(true);
  }, []);

  // Master picklists (populated safely in hook with defaults)
  const [addressTypeOptions, setAddressTypeOptions] = useState(ADDRESS_TYPE_OPTIONS);
  const [documentTypeOptions, setDocumentTypeOptions] = useState(DOCUMENT_TYPE_OPTIONS);

  const {
    editingAddressKey,
    addressDraft,
    availableAreas,
    availableDistricts,
    loadingPostal,
    deleteAddressKey,
    setDeleteAddressKey,
    handleAddressDraftChange,
    handlePincodeChange,
    handleCommitAddress,
    handleEditAddress,
    handleCancelAddressEdit,
    handleConfirmDeleteAddress,
  } = useSelfProfileAddressBuilder({
    setFormData,
    markMoreDetailsEdited,
    showToast,
  });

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
      setHasEditedMoreDetails(false);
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
      if (!ESSENTIAL_PROFILE_FIELDS.has(field)) {
        setHasEditedMoreDetails(true);
      }
      setFormData((prev) => ({ ...prev, [field]: value }));
    },
    []
  );

  // ── Additional Phones ──
  const handleAddPhone = useCallback(() => {
    setHasEditedMoreDetails(true);
    setFormData((prev) => ({
      ...prev,
      phones: [
        ...prev.phones,
        { clientKey: nextClientKey('phone'), phone: '', is_primary: prev.phones.length === 0 },
      ],
    }));
  }, []);

  const handlePhoneChange = useCallback((clientKey: string, phoneVal: string) => {
    setHasEditedMoreDetails(true);
    setFormData((prev) => ({
      ...prev,
      phones: prev.phones.map((item) =>
        item.clientKey === clientKey ? { ...item, phone: phoneVal } : item
      ),
    }));
  }, []);

  const handlePrimaryPhoneToggle = useCallback((clientKey: string, checked: boolean) => {
    setHasEditedMoreDetails(true);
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
    setHasEditedMoreDetails(true);
    setFormData((prev) => ({
      ...prev,
      phones: prev.phones.filter((item) => item.clientKey !== clientKey),
    }));
  }, []);

  // ── Additional Emails ──
  const handleAddEmail = useCallback(() => {
    setHasEditedMoreDetails(true);
    setFormData((prev) => ({
      ...prev,
      emails: [
        ...prev.emails,
        { clientKey: nextClientKey('email'), email: '', is_primary: prev.emails.length === 0 },
      ],
    }));
  }, []);

  const handleEmailChange = useCallback((clientKey: string, emailVal: string) => {
    setHasEditedMoreDetails(true);
    setFormData((prev) => ({
      ...prev,
      emails: prev.emails.map((item) =>
        item.clientKey === clientKey ? { ...item, email: emailVal } : item
      ),
    }));
  }, []);

  const handlePrimaryEmailToggle = useCallback((clientKey: string, checked: boolean) => {
    setHasEditedMoreDetails(true);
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
    setHasEditedMoreDetails(true);
    setFormData((prev) => ({
      ...prev,
      emails: prev.emails.filter((item) => item.clientKey !== clientKey),
    }));
  }, []);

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
    setHasEditedMoreDetails(true);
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
    setHasEditedMoreDetails(true);
    setFormData((prev) => ({
      ...prev,
      documents: prev.documents.filter((doc) => doc.clientKey !== targetKey),
    }));
  }, [deleteDocumentKey]);

  // ── Bank Accounts ──
  const handleBankAccountsChange = useCallback((accounts: CustomerBankAccount[]) => {
    setHasEditedMoreDetails(true);
    setFormData((prev) => ({ ...prev, bank_accounts: accounts }));
  }, []);

  // ── Reset, Cancel & Save Profile ──
  const handleResetProfile = useCallback(() => {
    setFormData(mapProfileToForm(profile));
    setHasEditedMoreDetails(false);
    handleCancelAddressEdit();
    setDocumentDraft({ ...DEFAULT_SELF_DOCUMENT_DRAFT });
  }, [profile, handleCancelAddressEdit]);

  const handleCancelEdit = useCallback(() => {
    handleResetProfile();
    setIsEditing(false);
  }, [handleResetProfile]);

  const handleSaveProfile = useCallback(
    async (e?: React.FormEvent) => {
      if (e) e.preventDefault();
      if (!formData.display_name.trim()) {
        showToast('Name is required', 'error');
        return;
      }
      if (!formData.mobile.trim()) {
        showToast('Mobile number is required', 'error');
        return;
      }
      if (!BASIC_EMAIL_REGEX.test(formData.email.trim())) {
        showToast('Valid email ID is required', 'error');
        return;
      }
      const hasUncommittedAddress = Boolean(
        !editingAddressKey &&
          (addressDraft.address_line1.trim() || addressDraft.postal_code.trim())
      );
      setSavingProfile(true);
      try {
        const payload = mapProfileFormToPayload(
          formData,
          addressDraft,
          editingAddressKey,
          hasEditedMoreDetails || hasUncommittedAddress
        );
        const updated = await updateCustomerProfile(payload);
        if (updated) {
          setProfile(updated);
          setFormData(mapProfileToForm(updated));
          setHasEditedMoreDetails(false);
          handleCancelAddressEdit();
          setDocumentDraft({ ...DEFAULT_SELF_DOCUMENT_DRAFT });
          setIsEditing(false);
        }
      } finally {
        setSavingProfile(false);
      }
    },
    [
      formData,
      addressDraft,
      editingAddressKey,
      hasEditedMoreDetails,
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
    isEditing,
    handleStartEdit,
    handleCancelEdit,
    isMoreDetailsOpen,
    toggleMoreDetails,
    handleResetProfile,
    handleSaveProfile,
    refreshProfile: loadProfile,
  };
}
