import React, { useState, useCallback } from 'react';
import { useToast } from '@geeksman/core-ui';
import { organisationService } from '../services/organisationService';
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
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);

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
    if (!designation.trim()) {
      showToast('Please select a Designation', 'error');
      return;
    }
    const displayName = [firstName.trim(), lastName.trim()].filter(Boolean).join(' ');
    const payload = {
      phone: phone.trim(),
      contact_type: 'CUSTOMER',
      designation: designation.trim(),
      is_poc: isPoc,
      is_primary: persons.length === 0,
      create_contact: {
        display_name: displayName,
        phone: phone.trim(),
        email: email.trim(),
        contact_type: 'CUSTOMER',
      },
    };
    setLoading(true);
    try {
      const saved = await organisationService.saveOrganisationContact(organisationId, payload);
      showToast('Contact person saved', 'success');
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
    } catch (err: any) {
      showToast(err?.response?.data?.message || err?.message || 'Failed to save contact person', 'error');
    } finally {
      setLoading(false);
    }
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
    showToast,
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
    setLoading(true);
    try {
      if (confirmAction.type === 'promote') {
        await organisationService.updateOrganisationContact(organisationId, target.id!, {
          designation: target.designation || '',
          department: target.department || '',
          is_poc: Boolean(target.is_poc),
          is_primary: true,
        });
        showToast('Primary Contact updated', 'success');
        onPersonSaved?.({ ...target, is_primary: true });
      } else {
        await organisationService.deleteOrganisationContact(organisationId, target.id!);
        showToast('Contact person removed', 'success');
        onPersonSaved?.(target);
      }
    } catch (err: any) {
      showToast(err?.response?.data?.message || err?.message || 'Failed to update contact person', 'error');
    } finally {
      setLoading(false);
      setConfirmAction(null);
    }
  }, [
    canManage,
    confirmAction,
    onPersonSaved,
    organisationId,
    showToast,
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
