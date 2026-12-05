import React, { useState, useCallback } from 'react';
import { useBusinessProfileAgent } from '../hooks/useBusinessProfileAgent';
import { ContactPersonItemData, ContactPersonsCardProps } from './types';

export interface ContactPersonsConfirmState {
  type: 'promote' | 'remove';
  person: ContactPersonItemData;
}

export function useContactPersonsCard({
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
    loading,
  } = useBusinessProfileAgent();

  const [isAdding, setIsAdding] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [designation, setDesignation] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [isPoc, setIsPoc] = useState(persons.length === 0);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<ContactPersonsConfirmState | null>(null);

  const isPersonPrimary = useCallback(
    (person: ContactPersonItemData) =>
      Boolean(person.is_primary || (primaryContactId && person.id === primaryContactId)),
    [primaryContactId]
  );

  const handleSave = useCallback(async () => {
    if (!canManage || !firstName.trim() || !phone.trim()) return;
    const payload = {
      first_name: firstName.trim(),
      last_name: lastName.trim(),
      designation: designation.trim() || 'Key Contact',
      phone_number: phone.trim(),
      email: email.trim(),
      is_poc: isPoc,
      is_primary: persons.length === 0,
    };
    const saved = await saveContactPerson(organisationId, payload);
    if (saved && onPersonSaved) {
      onPersonSaved(saved);
    }
    setFirstName('');
    setLastName('');
    setDesignation('');
    setPhone('');
    setEmail('');
    setIsPoc(false);
    setIsAdding(false);
  }, [
    canManage,
    designation,
    email,
    firstName,
    isPoc,
    lastName,
    onPersonSaved,
    organisationId,
    persons.length,
    phone,
    saveContactPerson,
  ]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault();
        void handleSave();
      } else if (e.key === 'Escape') {
        setIsAdding(false);
      }
    },
    [handleSave]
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
    firstName,
    setFirstName,
    lastName,
    setLastName,
    designation,
    setDesignation,
    phone,
    setPhone,
    email,
    setEmail,
    isPoc,
    setIsPoc,
    copiedKey,
    confirmAction,
    setConfirmAction,
    isPersonPrimary,
    handleSave,
    handleKeyDown,
    handleCopy,
    handleConfirmAction,
  };
}

export type ContactPersonsCardViewProps = ReturnType<typeof useContactPersonsCard>;
