import React, { useState } from 'react';
import { useOrganisations } from '@geeksman/contacts';
import { QuickCreateCustomerModalProps, QuickCreateCustomerModalViewProps } from './QuickCreateCustomerModal.types';

export function useQuickCreateCustomerModal({
  isOpen,
  onClose,
  onCreated,
}: QuickCreateCustomerModalProps): QuickCreateCustomerModalViewProps {
  const { createOrganisation } = useOrganisations({ autoFetch: false });
  const [name, setName] = useState('');
  const [gstin, setGstin] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      setSaving(true);
      const created = await createOrganisation({
        name: name.trim(),
        code: name.toUpperCase().replace(/\s+/g, '-').slice(0, 20),
        tax_number: gstin.trim().toUpperCase(),
        gstin: gstin.trim().toUpperCase(),
        phone: phone.trim(),
        email: email.trim(),
      });
      if (created) {
        onCreated(created);
        setName('');
        setGstin('');
        setPhone('');
        setEmail('');
        onClose();
      }
    } catch (err) {
      console.error('Failed to create customer', err);
    } finally {
      setSaving(false);
    }
  };

  return {
    isOpen,
    onClose,
    name,
    setName,
    gstin,
    setGstin,
    phone,
    setPhone,
    email,
    setEmail,
    saving,
    onSubmit: handleSubmit,
  };
}
