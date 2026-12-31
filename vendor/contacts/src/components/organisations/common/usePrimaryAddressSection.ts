import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { INDIAN_STATES_GST_OPTIONS, findMatchingStateOption } from '@geeksman/core-ui';
import { fetchPostalCodeDetails } from '../../../services/postalService';
import { PrimaryAddressSectionProps, AdditionalAddressItem } from './PrimaryAddressSection.types';

export const DEFAULT_ADDRESS_TYPES = [
  { value: 'BRANCH', label: 'Branch Office' },
  { value: 'WAREHOUSE', label: 'Warehouse / Godown' },
  { value: 'FACTORY', label: 'Factory / Plant' },
  { value: 'SHIPPING', label: 'Shipping / Delivery' },
  { value: 'BILLING', label: 'Billing Address' },
  { value: 'REGISTERED', label: 'Registered Office' },
];

export function usePrimaryAddressSection({
  addressLine1,
  onAddressLine1Change,
  addressLine2,
  onAddressLine2Change,
  city,
  onCityChange,
  district,
  onDistrictChange,
  state,
  onStateChange,
  stateOptions = INDIAN_STATES_GST_OPTIONS,
  pinCode,
  onPinCodeChange,
  districtOptions,
  disabled = false,
  errors = {},
  title = 'Primary Registered Address',
  additionalAddresses,
  onAdditionalAddressesChange,
  addressTypeOptions = DEFAULT_ADDRESS_TYPES,
}: PrimaryAddressSectionProps) {
  const [loadingPostal, setLoadingPostal] = useState(false);
  const [availableDistricts, setAvailableDistricts] = useState<string[]>([]);
  const lastFetchedPinRef = useRef<string>('');

  // Auto-fetch district and state options whenever a valid 6-digit PIN is entered
  useEffect(() => {
    const cleanPin = (pinCode || '').replace(/\D/g, '').substring(0, 6);
    if (cleanPin.length === 6 && lastFetchedPinRef.current !== cleanPin) {
      lastFetchedPinRef.current = cleanPin;
      setLoadingPostal(true);
      fetchPostalCodeDetails(cleanPin)
        .then((details) => {
          if (details) {
            if (details.city && !city) {
              onCityChange(details.city);
            }
            if (details.districts && details.districts.length > 0) {
              setAvailableDistricts(details.districts);
              if (onDistrictChange && !district) {
                onDistrictChange(details.districts[0]);
              }
            }
            if (details.state && !state) {
              const matchedState = findMatchingStateOption(details.state, stateOptions);
              if (matchedState) {
                onStateChange(matchedState.value);
              }
            }
          }
        })
        .catch(() => {
          // Ignore pincode lookup error; user can fill fields manually
        })
        .finally(() => {
          setLoadingPostal(false);
        });
    } else if (cleanPin.length !== 6 && availableDistricts.length > 0) {
      setAvailableDistricts([]);
      lastFetchedPinRef.current = '';
    }
  }, [
    pinCode,
    city,
    district,
    state,
    onCityChange,
    onDistrictChange,
    onStateChange,
    stateOptions,
    availableDistricts.length,
  ]);

  const handlePincodeInput = useCallback(
    (val: string) => {
      const cleanPin = val.replace(/\D/g, '').substring(0, 6);
      onPinCodeChange(cleanPin);
    },
    [onPinCodeChange]
  );

  const districtSelectOptions = useMemo(() => {
    if (districtOptions && districtOptions.length > 0) {
      return districtOptions;
    }
    const set = new Set(availableDistricts);
    if (district && district.trim()) {
      set.add(district.trim());
    }
    return Array.from(set).map((d) => ({ value: d, label: d }));
  }, [districtOptions, availableDistricts, district]);

  // Additional Operating Addresses State
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [draftType, setDraftType] = useState('BRANCH');
  const [draftLine1, setDraftLine1] = useState('');
  const [draftLine2, setDraftLine2] = useState('');
  const [draftCity, setDraftCity] = useState('');
  const [draftDistrict, setDraftDistrict] = useState('');
  const [draftState, setDraftState] = useState('');
  const [draftPin, setDraftPin] = useState('');
  const [loadingDraftPostal, setLoadingDraftPostal] = useState(false);

  const handleDraftPincodeChange = useCallback(
    (val: string) => {
      const cleanPin = val.replace(/\D/g, '').substring(0, 6);
      setDraftPin(cleanPin);
      if (cleanPin.length === 6) {
        setLoadingDraftPostal(true);
        fetchPostalCodeDetails(cleanPin)
          .then((details) => {
            if (details) {
              if (details.city && !draftCity) setDraftCity(details.city);
              if (details.districts && details.districts.length > 0 && !draftDistrict) {
                setDraftDistrict(details.districts[0]);
              }
              if (details.state && !draftState) {
                const matched = findMatchingStateOption(details.state, stateOptions);
                if (matched) setDraftState(matched.value);
              }
            }
          })
          .catch(() => {})
          .finally(() => setLoadingDraftPostal(false));
      }
    },
    [draftCity, draftDistrict, draftState, stateOptions]
  );

  const resetDraftForm = useCallback(() => {
    setDraftType('BRANCH');
    setDraftLine1('');
    setDraftLine2('');
    setDraftCity('');
    setDraftDistrict('');
    setDraftState('');
    setDraftPin('');
    setEditingIndex(null);
    setShowAddForm(false);
  }, []);

  const handleOpenAddForm = useCallback(() => {
    setEditingIndex(null);
    setShowAddForm(true);
  }, []);

  const handleSaveAdditionalAddress = useCallback(() => {
    if (!draftLine1.trim() || !onAdditionalAddressesChange) return;
    const currentList = additionalAddresses || [];
    const itemData: AdditionalAddressItem = {
      id: editingIndex !== null ? currentList[editingIndex]?.id || String(Date.now()) : String(Date.now()),
      type: draftType,
      address_line1: draftLine1.trim(),
      address_line2: draftLine2.trim() || undefined,
      city: draftCity.trim() || undefined,
      district: draftDistrict.trim() || undefined,
      state: draftState.trim() || undefined,
      postal_code: draftPin.trim() || undefined,
      country: 'India',
      is_default: false,
    };

    if (editingIndex !== null) {
      const updated = currentList.map((addr, idx) => (idx === editingIndex ? itemData : addr));
      onAdditionalAddressesChange(updated);
    } else {
      onAdditionalAddressesChange([...currentList, itemData]);
    }
    resetDraftForm();
  }, [
    additionalAddresses,
    draftCity,
    draftDistrict,
    draftLine1,
    draftLine2,
    draftPin,
    draftState,
    draftType,
    editingIndex,
    onAdditionalAddressesChange,
    resetDraftForm,
  ]);

  const handleStartEdit = useCallback(
    (idx: number) => {
      if (!additionalAddresses || !additionalAddresses[idx]) return;
      const addr = additionalAddresses[idx];
      setEditingIndex(idx);
      setDraftType(addr.type || 'BRANCH');
      setDraftLine1(addr.address_line1 || '');
      setDraftLine2(addr.address_line2 || '');
      setDraftCity(addr.city || '');
      setDraftDistrict(addr.district || '');
      setDraftState(addr.state || '');
      setDraftPin(addr.postal_code || '');
      setShowAddForm(true);
    },
    [additionalAddresses]
  );

  const handleRemoveAddress = useCallback(
    (idx: number) => {
      if (!additionalAddresses || !onAdditionalAddressesChange) return;
      const updated = additionalAddresses.filter((_, i) => i !== idx);
      onAdditionalAddressesChange(updated);
      if (editingIndex === idx) {
        resetDraftForm();
      }
    },
    [additionalAddresses, editingIndex, onAdditionalAddressesChange, resetDraftForm]
  );

  return {
    addressLine1,
    onAddressLine1Change,
    addressLine2,
    onAddressLine2Change,
    city,
    onCityChange,
    district,
    onDistrictChange,
    state,
    onStateChange,
    stateOptions,
    pinCode,
    disabled,
    errors,
    title,
    additionalAddresses,
    onAdditionalAddressesChange,
    addressTypeOptions,
    loadingPostal,
    handlePincodeInput,
    districtSelectOptions,
    showAddForm,
    editingIndex,
    draftType,
    setDraftType,
    draftLine1,
    setDraftLine1,
    draftLine2,
    setDraftLine2,
    draftCity,
    setDraftCity,
    draftDistrict,
    setDraftDistrict,
    draftState,
    setDraftState,
    draftPin,
    loadingDraftPostal,
    handleDraftPincodeChange,
    resetDraftForm,
    handleOpenAddForm,
    handleSaveAdditionalAddress,
    handleStartEdit,
    handleRemoveAddress,
  };
}

export type PrimaryAddressSectionViewProps = ReturnType<typeof usePrimaryAddressSection>;
