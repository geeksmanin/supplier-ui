import React, { useState } from 'react';
import { useBusinessProfileAgent } from '../../../hooks/useBusinessProfileAgent';
import type { AddressListCardProps } from './types';

export function useAddressListCard({
  organisationId,
  onAddressSaved,
}: AddressListCardProps) {
  const { saveAddress, loading } = useBusinessProfileAgent();
  const [isAdding, setIsAdding] = useState(false);
  const [line1, setLine1] = useState('');
  const [line2, setLine2] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pincode, setPincode] = useState('');
  const [type, setType] = useState<'BILLING' | 'SHIPPING'>('BILLING');
  const [isDefault, setIsDefault] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleSave = async () => {
    if (!line1.trim() || !city.trim() || !state.trim()) return;
    const payload = {
      address_line1: line1.trim(),
      address_line2: line2.trim(),
      city: city.trim(),
      state: state.trim(),
      postal_code: pincode.trim(),
      type,
      is_default: isDefault,
      country: 'India',
    };
    const saved = await saveAddress(organisationId, payload);
    if (saved && onAddressSaved) {
      onAddressSaved(saved);
    }
    setLine1('');
    setLine2('');
    setCity('');
    setState('');
    setPincode('');
    setIsAdding(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Escape') {
      setIsAdding(false);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return {
    loading,
    isAdding,
    setIsAdding,
    line1,
    setLine1,
    line2,
    setLine2,
    city,
    setCity,
    state,
    setState,
    pincode,
    setPincode,
    type,
    setType,
    isDefault,
    setIsDefault,
    copiedId,
    setCopiedId,
    handleSave,
    handleKeyDown,
    handleCopy,
  };
}

export type UseAddressListCardReturn = ReturnType<typeof useAddressListCard>;
