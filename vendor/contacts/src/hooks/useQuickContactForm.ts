import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useToast } from '@geeksman/core-ui';
import { useContacts } from './useContacts';
import {
  QuickContactFieldConfig,
  QuickContactInitialValues,
  QuickContactLockedContext,
} from '../components/quick-contact/QuickContactModal.types';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface UseQuickContactFormOptions {
  isOpen: boolean;
  initialValues?: QuickContactInitialValues;
  lockedContext?: QuickContactLockedContext;
  fieldConfig?: QuickContactFieldConfig;
  fullFormUrl?: string;
  onSuccess: (created: any) => void;
  onClose: () => void;
}

export function useQuickContactForm({
  isOpen,
  initialValues,
  lockedContext,
  fieldConfig: overrides,
  fullFormUrl: customFullFormUrl,
  onSuccess,
  onClose,
}: UseQuickContactFormOptions) {
  const { createContact } = useContacts();
  const { showToast } = useToast();

  const fieldConfig: Required<QuickContactFieldConfig> = useMemo(
    () => ({
      showPhone: true,
      showEmail: true,
      requirePhone: false,
      requireEmail: false,
      ...(overrides || {}),
    }),
    [overrides]
  );

  const [name, setName] = useState(initialValues?.name || '');
  const [phone, setPhone] = useState(initialValues?.phone || '');
  const [email, setEmail] = useState(initialValues?.email || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (document.querySelector('[data-select-dropdown]')) return;
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [isOpen, onClose]);

  const wasOpenRef = useRef(false);

  useEffect(() => {
    const justOpened = isOpen && !wasOpenRef.current;
    wasOpenRef.current = isOpen;
    if (!justOpened) return;
    setName(initialValues?.name || '');
    setPhone(initialValues?.phone || '');
    setEmail(initialValues?.email || '');
    setError(null);
  }, [isOpen, initialValues]);

  const fullFormUrl = useMemo(() => {
    if (customFullFormUrl) return customFullFormUrl;
    const params = new URLSearchParams();
    if (name.trim()) params.set('name', name.trim());
    if (phone.trim()) params.set('phone', phone.trim());
    if (email.trim()) params.set('email', email.trim());
    const orgId = lockedContext?.organisation_id || initialValues?.organisation_id;
    if (orgId) params.set('organisation_id', orgId);
    const qs = params.toString();
    return qs ? `/contacts/new?${qs}` : '/contacts/new';
  }, [customFullFormUrl, name, phone, email, lockedContext?.organisation_id, initialValues?.organisation_id]);

  const handleOpenFullForm = useCallback(() => {
    if (typeof window === 'undefined') return;
    const target = fullFormUrl.startsWith('#') ? fullFormUrl : `/#${fullFormUrl.startsWith('/') ? '' : '/'}${fullFormUrl}`;
    window.open(target, '_blank', 'noopener,noreferrer');
  }, [fullFormUrl]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      e.stopPropagation();

      const trimmedName = name.trim();
      if (!trimmedName) {
        setError('Contact Name is required.');
        return;
      }
      const trimmedPhone = phone.trim();
      if (fieldConfig.requirePhone && !trimmedPhone) {
        setError('Phone Number is required.');
        return;
      }
      if (trimmedPhone) {
        const digits = trimmedPhone.replace(/\D/g, '');
        if (digits.length < 10 || digits.length > 15) {
          setError('Please enter a valid 10–15 digit phone number.');
          return;
        }
      }
      const trimmedEmail = email.trim();
      if (fieldConfig.requireEmail && !trimmedEmail) {
        setError('Email ID is required.');
        return;
      }
      if (trimmedEmail && !EMAIL_REGEX.test(trimmedEmail)) {
        setError('Please enter a valid email address.');
        return;
      }

      setSaving(true);
      setError(null);
      try {
        const orgId = lockedContext?.organisation_id || initialValues?.organisation_id;
        const payload: Record<string, any> = {
          display_name: trimmedName,
          name: trimmedName,
          phone: trimmedPhone || undefined,
          mobile: trimmedPhone || undefined,
          email: trimmedEmail || undefined,
          organisation_id: orgId || undefined,
          contact_type: lockedContext?.contact_type || undefined,
          status: 'ACTIVE',
        };
        const created = await createContact('/contacts/contacts', payload);
        showToast('Contact saved successfully', 'success');
        onSuccess(created);
        onClose();
      } catch (err: any) {
        const msg = err?.response?.data?.message || err?.response?.data?.error || err?.message || 'Failed to save contact';
        setError(msg);
      } finally {
        setSaving(false);
      }
    },
    [name, phone, email, fieldConfig, lockedContext, initialValues?.organisation_id, createContact, showToast, onSuccess, onClose]
  );

  return {
    fieldConfig,
    name,
    setName,
    phone,
    setPhone,
    email,
    setEmail,
    saving,
    error,
    handleOpenFullForm,
    handleSubmit,
  };
}
