import { useState, useEffect, useCallback } from 'react';
import { useToast } from '@geeksman/core-ui';
import { LinkedContactItem, LinkedContactsSectionProps } from './LinkedContactsSection.types';

export interface LinkedContactPhoneMatch {
  id: string;
  name: string;
  phone: string;
  email: string;
  designation: string;
  department: string;
}

function normalizePhone10(raw: string): string {
  let cleanDigits = raw.replace(/\D/g, '');
  if (cleanDigits.length === 12 && cleanDigits.startsWith('91')) {
    cleanDigits = cleanDigits.slice(2);
  } else if (cleanDigits.length === 11 && cleanDigits.startsWith('0')) {
    cleanDigits = cleanDigits.slice(1);
  }
  return cleanDigits;
}

export function useLinkedContactsSection({
  contacts = [],
  onChange,
  disabled = false,
  onSearchByPhone,
  title = 'Linked Contact Persons & Designations',
}: LinkedContactsSectionProps) {
  const { showToast } = useToast();

  const [draftName, setDraftName] = useState('');
  const [draftDesignation, setDraftDesignation] = useState('');
  const [draftDepartment, setDraftDepartment] = useState('');
  const [draftPhone, setDraftPhone] = useState('');
  const [draftEmail, setDraftEmail] = useState('');
  const [draftIsPrimary, setDraftIsPrimary] = useState(false);

  const [phoneMatch, setPhoneMatch] = useState<LinkedContactPhoneMatch | null>(null);
  const [matchedContactId, setMatchedContactId] = useState<string | undefined>(undefined);
  const [searchingPhone, setSearchingPhone] = useState(false);

  useEffect(() => {
    if (!onSearchByPhone) return;
    const cleanDigits = normalizePhone10(draftPhone);
    if (cleanDigits.length !== 10) {
      setPhoneMatch(null);
      setMatchedContactId(undefined);
      return;
    }

    let isMounted = true;
    const timer = setTimeout(async () => {
      setSearchingPhone(true);
      try {
        const results = await onSearchByPhone(cleanDigits);
        if (!isMounted) return;
        if (Array.isArray(results) && results.length > 0) {
          const match = results[0];
          const resolvedName =
            match.display_name ||
            `${match.first_name || ''} ${match.last_name || ''}`.trim() ||
            match.name ||
            'Contact';
          setMatchedContactId(match.id);
          setDraftName(resolvedName);
          if (match.email) setDraftEmail(match.email);
          if (match.designation) setDraftDesignation(match.designation);
          if (match.department) setDraftDepartment(match.department);
          setPhoneMatch({
            id: match.id,
            name: resolvedName,
            phone: match.mobile || match.phone || cleanDigits,
            email: match.email || '',
            designation: match.designation || '',
            department: match.department || '',
          });
        } else {
          setPhoneMatch(null);
          setMatchedContactId(undefined);
        }
      } catch {
        if (isMounted) {
          setPhoneMatch(null);
          setMatchedContactId(undefined);
        }
      } finally {
        if (isMounted) setSearchingPhone(false);
      }
    }, 350);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [draftPhone, onSearchByPhone]);

  const handleApplyPhoneMatch = useCallback(() => {
    if (!phoneMatch) return;
    setMatchedContactId(phoneMatch.id);
    setDraftName(phoneMatch.name);
    if (phoneMatch.email) setDraftEmail(phoneMatch.email);
    if (phoneMatch.designation) setDraftDesignation(phoneMatch.designation);
    if (phoneMatch.department) setDraftDepartment(phoneMatch.department);
  }, [phoneMatch]);

  const handleAddContact = useCallback(() => {
    const cleanName = draftName.trim();
    if (!cleanName) {
      showToast('Contact person name is required', 'error');
      return;
    }

    const newContact: LinkedContactItem = {
      id: matchedContactId || String(Date.now()),
      contact_id: matchedContactId,
      name: cleanName,
      designation: draftDesignation.trim() || 'Key Contact',
      department: draftDepartment.trim() || undefined,
      phone: draftPhone.trim(),
      email: draftEmail.trim(),
      is_primary: draftIsPrimary,
      create_new_contact: !matchedContactId,
    };

    let updatedList = [...contacts];
    if (draftIsPrimary) {
      updatedList = updatedList.map((c) => ({ ...c, is_primary: false }));
    }
    updatedList.push(newContact);

    onChange(updatedList);
    setDraftName('');
    setDraftDesignation('');
    setDraftDepartment('');
    setDraftPhone('');
    setDraftEmail('');
    setDraftIsPrimary(false);
    setPhoneMatch(null);
    setMatchedContactId(undefined);
    showToast(matchedContactId ? 'Registered user linked' : 'Contact person added', 'success');
  }, [
    contacts,
    draftDepartment,
    draftDesignation,
    draftEmail,
    draftIsPrimary,
    draftName,
    draftPhone,
    matchedContactId,
    onChange,
    showToast,
  ]);

  const handleRemoveContact = useCallback(
    (index: number) => {
      onChange(contacts.filter((_, i) => i !== index));
    },
    [contacts, onChange]
  );

  const handleTogglePrimary = useCallback(
    (index: number) => {
      const updated = contacts.map((c, i) => ({
        ...c,
        is_primary: i === index,
      }));
      onChange(updated);
    },
    [contacts, onChange]
  );

  return {
    contacts,
    disabled,
    title,
    hasPhoneSearch: Boolean(onSearchByPhone),
    draftName,
    setDraftName,
    draftDesignation,
    setDraftDesignation,
    draftDepartment,
    setDraftDepartment,
    draftPhone,
    setDraftPhone,
    draftEmail,
    setDraftEmail,
    draftIsPrimary,
    setDraftIsPrimary,
    phoneMatch,
    searchingPhone,
    handleApplyPhoneMatch,
    handleAddContact,
    handleRemoveContact,
    handleTogglePrimary,
  };
}

export type LinkedContactsSectionViewProps = ReturnType<typeof useLinkedContactsSection>;
