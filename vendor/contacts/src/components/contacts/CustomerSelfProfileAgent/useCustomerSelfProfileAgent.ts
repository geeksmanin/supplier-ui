import { useState, useEffect, useCallback } from 'react';
import { useFormDraft, useToast, getCurrentUser } from '@geeksman/core-ui';
import {
  useCustomerContacts,
  CustomerProfileData,
  CustomerAddress,
} from '../../../hooks/useCustomerContacts';
import {
  SelfProfileFormState,
  SelfAddressFormState,
  DEFAULT_SELF_PROFILE_FORM,
  DEFAULT_SELF_ADDRESS_FORM,
  mapProfileToForm,
  mapProfileFormToPayload,
  mapAddressToForm,
  mapAddressFormToPayload,
} from './CustomerSelfProfileAgent.types';

export function useCustomerSelfProfileAgent() {
  const {
    loading,
    addresses,
    fetchCustomerProfile,
    updateCustomerProfile,
    fetchCustomerAddresses,
    createCustomerAddress,
    updateCustomerAddress,
    deleteCustomerAddress,
  } = useCustomerContacts();
  const { showToast } = useToast();
  const currentUser = getCurrentUser();

  const [profile, setProfile] = useState<CustomerProfileData | null>(null);
  const [formData, setFormData] = useState<SelfProfileFormState>(() => ({
    ...DEFAULT_SELF_PROFILE_FORM,
    display_name: currentUser?.userName || '',
    email: currentUser?.userEmail || '',
  }));
  const [savingProfile, setSavingProfile] = useState(false);

  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [addressForm, setAddressForm] = useState<SelfAddressFormState>({ ...DEFAULT_SELF_ADDRESS_FORM });
  const [savingAddress, setSavingAddress] = useState(false);
  const [deleteAddressId, setDeleteAddressId] = useState<string | null>(null);

  const loadProfile = useCallback(async () => {
    const data = await fetchCustomerProfile();
    if (data) {
      setProfile(data);
      setFormData(mapProfileToForm(data));
    }
  }, [fetchCustomerProfile]);

  useEffect(() => {
    void loadProfile();
    void fetchCustomerAddresses();
  }, [loadProfile, fetchCustomerAddresses]);

  const addressDraft = useFormDraft<SelfAddressFormState>({
    formKey: 'customer-self-address-new',
    formData: addressForm,
    isEdit: Boolean(editingAddressId),
    onRestore: (draft) => setAddressForm({ ...DEFAULT_SELF_ADDRESS_FORM, ...draft }),
  });

  const handleFieldChange = useCallback(
    <K extends keyof SelfProfileFormState>(field: K, value: SelfProfileFormState[K]) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
    },
    []
  );

  const handleResetProfile = useCallback(() => {
    setFormData(mapProfileToForm(profile));
  }, [profile]);

  const handleSaveProfile = useCallback(
    async (e?: React.FormEvent) => {
      if (e) e.preventDefault();
      if (!formData.display_name.trim()) {
        showToast('Display name is required', 'error');
        return;
      }
      setSavingProfile(true);
      try {
        const updated = await updateCustomerProfile(mapProfileFormToPayload(formData));
        if (updated) {
          setProfile(updated);
          setFormData(mapProfileToForm(updated));
        }
      } finally {
        setSavingProfile(false);
      }
    },
    [formData, updateCustomerProfile, showToast]
  );

  const handleAddressFieldChange = useCallback(
    <K extends keyof SelfAddressFormState>(field: K, value: SelfAddressFormState[K]) => {
      setAddressForm((prev) => ({ ...prev, [field]: value }));
    },
    []
  );

  const handleEditAddress = useCallback((addr: CustomerAddress) => {
    setEditingAddressId(addr.id || null);
    setAddressForm(mapAddressToForm(addr));
  }, []);

  const handleCancelAddressEdit = useCallback(() => {
    setEditingAddressId(null);
    setAddressForm({ ...DEFAULT_SELF_ADDRESS_FORM });
  }, []);

  const handleSaveAddress = useCallback(
    async (e?: React.FormEvent) => {
      if (e) e.preventDefault();
      if (!addressForm.address_line1.trim() || !addressForm.city.trim()) {
        showToast('Address line 1 and city are required', 'error');
        return;
      }
      setSavingAddress(true);
      try {
        const payload = mapAddressFormToPayload(addressForm);
        const result = editingAddressId
          ? await updateCustomerAddress(editingAddressId, payload)
          : await createCustomerAddress(payload);
        if (result) {
          if (!editingAddressId) {
            await addressDraft.handleClearDraft();
          }
          setEditingAddressId(null);
          setAddressForm({ ...DEFAULT_SELF_ADDRESS_FORM });
        }
      } finally {
        setSavingAddress(false);
      }
    },
    [addressForm, editingAddressId, updateCustomerAddress, createCustomerAddress, addressDraft, showToast]
  );

  const handleConfirmDeleteAddress = useCallback(async () => {
    if (!deleteAddressId) return;
    const targetId = deleteAddressId;
    setDeleteAddressId(null);
    await deleteCustomerAddress(targetId);
    if (editingAddressId === targetId) {
      setEditingAddressId(null);
      setAddressForm({ ...DEFAULT_SELF_ADDRESS_FORM });
    }
  }, [deleteAddressId, deleteCustomerAddress, editingAddressId]);

  return {
    loading,
    profile,
    formData,
    savingProfile,
    addresses,
    editingAddressId,
    addressForm,
    savingAddress,
    deleteAddressId,
    setDeleteAddressId,
    addressDraft,
    handleFieldChange,
    handleResetProfile,
    handleSaveProfile,
    handleAddressFieldChange,
    handleEditAddress,
    handleCancelAddressEdit,
    handleSaveAddress,
    handleConfirmDeleteAddress,
    refreshProfile: loadProfile,
  };
}
