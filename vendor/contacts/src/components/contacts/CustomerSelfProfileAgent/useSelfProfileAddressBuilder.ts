import { useState, useCallback, Dispatch, SetStateAction } from 'react';
import {
  findMatchingStateOption,
  INDIAN_STATES_GST_OPTIONS,
} from '@geeksman/core-ui';
import { fetchPostalCodeDetails } from '../../../services/postalService';
import {
  SelfProfileFormState,
  SelfAddressFormState,
  DEFAULT_SELF_ADDRESS_FORM,
  nextClientKey,
} from './CustomerSelfProfileAgent.types';

interface UseSelfProfileAddressBuilderArgs {
  setFormData: Dispatch<SetStateAction<SelfProfileFormState>>;
  markMoreDetailsEdited: () => void;
  showToast: (message: string, type?: 'success' | 'error' | 'info' | 'warning') => void;
}

export function useSelfProfileAddressBuilder({
  setFormData,
  markMoreDetailsEdited,
  showToast,
}: UseSelfProfileAddressBuilderArgs) {
  const [editingAddressKey, setEditingAddressKey] = useState<string | null>(null);
  const [addressDraft, setAddressDraft] = useState<SelfAddressFormState>(() => ({
    ...DEFAULT_SELF_ADDRESS_FORM,
  }));
  const [availableAreas, setAvailableAreas] = useState<string[]>([]);
  const [availableDistricts, setAvailableDistricts] = useState<string[]>([]);
  const [loadingPostal, setLoadingPostal] = useState(false);
  const [deleteAddressKey, setDeleteAddressKey] = useState<string | null>(null);

  const handleAddressDraftChange = useCallback(
    <K extends keyof SelfAddressFormState>(field: K, value: SelfAddressFormState[K]) => {
      markMoreDetailsEdited();
      setAddressDraft((prev) => ({ ...prev, [field]: value }));
    },
    [markMoreDetailsEdited]
  );

  const handlePincodeChange = useCallback(
    async (pinValue: string) => {
      const cleanPin = pinValue.replace(/\D/g, '').slice(0, 6);
      markMoreDetailsEdited();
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
            ? findMatchingStateOption(details.state, INDIAN_STATES_GST_OPTIONS)?.value ||
              details.state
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
    },
    [markMoreDetailsEdited]
  );

  const handleCancelAddressEdit = useCallback(() => {
    setEditingAddressKey(null);
    setAddressDraft({ ...DEFAULT_SELF_ADDRESS_FORM });
    setAvailableAreas([]);
    setAvailableDistricts([]);
  }, []);

  const handleCommitAddress = useCallback(() => {
    if (!addressDraft.address_line1.trim() || !addressDraft.city.trim()) {
      showToast('Address line 1 and city are required to add an address', 'error');
      return;
    }
    markMoreDetailsEdited();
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
    handleCancelAddressEdit();
  }, [addressDraft, editingAddressKey, markMoreDetailsEdited, setFormData, showToast, handleCancelAddressEdit]);

  const handleEditAddress = useCallback((addr: SelfAddressFormState) => {
    setEditingAddressKey(addr.clientKey || addr.id || null);
    setAddressDraft({ ...addr });
  }, []);

  const handleConfirmDeleteAddress = useCallback(() => {
    if (!deleteAddressKey) return;
    const targetKey = deleteAddressKey;
    setDeleteAddressKey(null);
    markMoreDetailsEdited();
    setFormData((prev) => ({
      ...prev,
      addresses: prev.addresses.filter((item) => item.clientKey !== targetKey),
    }));
    if (editingAddressKey === targetKey) {
      handleCancelAddressEdit();
    }
  }, [deleteAddressKey, editingAddressKey, handleCancelAddressEdit, markMoreDetailsEdited, setFormData]);

  return {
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
  };
}
