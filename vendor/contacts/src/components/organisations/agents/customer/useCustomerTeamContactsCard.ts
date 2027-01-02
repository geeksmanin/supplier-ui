import React, { useState, useCallback, useEffect } from 'react';
import { useToast } from '@geeksman/core-ui';
import { useBusinessProfileAgent } from '../../../../hooks/useBusinessProfileAgent';
import { ContactPersonItemData, ContactPersonsCardProps } from '../../cards/types';

export interface CustomerTeamConfirmState {
  type: 'promote' | 'remove';
  person: ContactPersonItemData;
}

export interface ExactPhoneMatchedUser {
  id: string;
  display_name?: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
  mobile?: string;
  email?: string;
}

function normalizeExact10Digits(raw: string): string {
  let digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  return digits;
}

export function useCustomerTeamContactsCard({
  organisationId,
  persons = [],
  primaryContactId,
  canManage = true,
  onPersonSaved,
}: ContactPersonsCardProps) {
  const {
    saveContactPerson,
    updateContactPerson,
    removeContactPerson,
    searchCustomerByExactPhone,
    loading,
  } = useBusinessProfileAgent();

  const { showToast } = useToast();
  const [isAdding, setIsAdding] = useState(false);
  const [designation, setDesignation] = useState('');
  const [phone, setPhone] = useState('');
  const [isPoc, setIsPoc] = useState(persons.length === 0);
  const [searchingPhone, setSearchingPhone] = useState(false);
  const [matchedUser, setMatchedUser] = useState<ExactPhoneMatchedUser | null>(null);
  const [searchNotFound, setSearchNotFound] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<CustomerTeamConfirmState | null>(null);

  const normalizedPhoneDigits = normalizeExact10Digits(phone);
  const isPartialPhone = phone.trim().length > 0 && normalizedPhoneDigits.length !== 10;

  useEffect(() => {
    if (!isAdding) return;
    if (normalizedPhoneDigits.length !== 10) {
      setMatchedUser(null);
      setSearchNotFound(false);
      setSearchError(null);
      return;
    }

    let active = true;
    const timer = setTimeout(async () => {
      setSearchingPhone(true);
      setSearchError(null);
      setSearchNotFound(false);
      try {
        const results = await searchCustomerByExactPhone(normalizedPhoneDigits);
        if (!active) return;
        if (results.length > 0) {
          setMatchedUser(results[0]);
          setSearchNotFound(false);
        } else {
          setMatchedUser(null);
          setSearchNotFound(true);
        }
      } catch (err: any) {
        if (!active) return;
        setMatchedUser(null);
        setSearchError(err?.response?.data?.message || err?.message || 'Failed to search user');
      } finally {
        if (active) setSearchingPhone(false);
      }
    }, 300);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [isAdding, normalizedPhoneDigits, searchCustomerByExactPhone]);

  const isPersonPrimary = useCallback(
    (person: ContactPersonItemData) =>
      Boolean(person.is_primary || (primaryContactId && person.id === primaryContactId)),
    [primaryContactId]
  );

  const resetLinkForm = useCallback(() => {
    setPhone('');
    setDesignation('');
    setIsPoc(false);
    setMatchedUser(null);
    setSearchNotFound(false);
    setSearchError(null);
    setIsAdding(false);
  }, []);

  const hasAssignedPrimary = Boolean(primaryContactId || persons.some((p) => p.is_primary));

  const handleSave = useCallback(async () => {
    if (!canManage || !matchedUser?.id) return;
    if (!designation.trim()) {
      showToast('Please select a Designation before linking user', 'error');
      return;
    }
    const payload = {
      contact_id: matchedUser.id,
      first_name: matchedUser.first_name || matchedUser.display_name || 'User',
      last_name: matchedUser.last_name || '',
      designation: designation.trim(),
      phone_number: matchedUser.mobile || matchedUser.phone || normalizedPhoneDigits,
      email: matchedUser.email || '',
      is_poc: isPoc,
      is_primary: persons.length === 0,
    };
    const saved = await saveContactPerson(organisationId, payload);
    if (saved && onPersonSaved) {
      onPersonSaved(saved);
    }
    resetLinkForm();
  }, [
    canManage,
    designation,
    isPoc,
    matchedUser,
    normalizedPhoneDigits,
    onPersonSaved,
    organisationId,
    persons.length,
    resetLinkForm,
    saveContactPerson,
    showToast,
  ]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault();
        void handleSave();
      } else if (e.key === 'Escape') {
        resetLinkForm();
      }
    },
    [handleSave, resetLinkForm]
  );

  const handleCopy = useCallback((key: string, val: string) => {
    navigator.clipboard.writeText(val);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
  }, []);

  const handleConfirmAction = useCallback(async () => {
    if (!canManage || !confirmAction?.person?.id) {
      setConfirmAction(null);
      return;
    }
    const target = confirmAction.person;
    if (confirmAction.type === 'promote') {
      await updateContactPerson(organisationId, target.id!, {
        designation: target.designation || '',
        department: target.department || '',
        is_poc: Boolean(target.is_poc),
        is_primary: true,
      });
      onPersonSaved?.({ ...target, is_primary: true });
    } else {
      await removeContactPerson(organisationId, target.id!);
      onPersonSaved?.(target);
    }
    setConfirmAction(null);
  }, [
    canManage,
    confirmAction,
    onPersonSaved,
    organisationId,
    removeContactPerson,
    updateContactPerson,
  ]);

  return {
    organisationId,
    persons,
    canManage,
    loading,
    isAdding,
    setIsAdding,
    designation,
    setDesignation,
    phone,
    setPhone,
    isPoc,
    setIsPoc,
    isPartialPhone,
    searchingPhone,
    matchedUser,
    searchNotFound,
    searchError,
    copiedKey,
    confirmAction,
    setConfirmAction,
    hasAssignedPrimary,
    isPersonPrimary,
    handleSave,
    resetLinkForm,
    handleKeyDown,
    handleCopy,
    handleConfirmAction,
  };
}

export type CustomerTeamContactsCardViewProps = ReturnType<typeof useCustomerTeamContactsCard>;

