import { useState, useEffect, useCallback } from 'react';
import { AuthorizedContactSectionProps, ExistingContactMatch } from './AuthorizedContactSection.types';

export function useAuthorizedContactSection({
  contactPerson,
  onContactPersonChange,
  designation = '',
  onDesignationChange,
  showDesignation = false,
  mobileNo,
  onMobileNoChange,
  email,
  onEmailChange,
  disabled = false,
  errors = {},
  title = 'Authorized Contact Person & Communication',
  onSearchByPhone,
  onSelectExistingContact,
}: AuthorizedContactSectionProps) {
  const [matchedContact, setMatchedContact] = useState<ExistingContactMatch | null>(null);
  const [searching, setSearching] = useState(false);

  // Phone-first lookup: Trigger search when phone number is entered (at least 10 digits)
  useEffect(() => {
    if (!onSearchByPhone) return;
    const cleanDigits = mobileNo.replace(/\D/g, '');
    if (cleanDigits.length < 10) {
      setMatchedContact(null);
      return;
    }

    let isMounted = true;
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const results = await onSearchByPhone(cleanDigits);
        if (!isMounted) return;
        if (Array.isArray(results) && results.length > 0) {
          const first = results[0];
          setMatchedContact({
            id: first.id,
            name: first.name || first.display_name || 'Contact',
            phone: first.mobile || first.phone || cleanDigits,
            email: first.email || '',
            designation: first.designation || '',
          });
        } else {
          setMatchedContact(null);
        }
      } catch {
        if (isMounted) setMatchedContact(null);
      } finally {
        if (isMounted) setSearching(false);
      }
    }, 400);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [mobileNo, onSearchByPhone]);

  const handleLinkContact = useCallback(() => {
    if (!matchedContact) return;
    onContactPersonChange(matchedContact.name);
    if (matchedContact.email) {
      onEmailChange(matchedContact.email);
    }
    if (matchedContact.designation && onDesignationChange) {
      onDesignationChange(matchedContact.designation);
    }
    if (onSelectExistingContact) {
      onSelectExistingContact(matchedContact);
    }
    setMatchedContact(null);
  }, [matchedContact, onContactPersonChange, onEmailChange, onDesignationChange, onSelectExistingContact]);

  return {
    contactPerson,
    onContactPersonChange,
    designation,
    onDesignationChange,
    showDesignation,
    mobileNo,
    onMobileNoChange,
    email,
    onEmailChange,
    disabled,
    errors,
    title,
    matchedContact,
    searching,
    handleLinkContact,
  };
}

export type AuthorizedContactSectionViewProps = ReturnType<typeof useAuthorizedContactSection>;
