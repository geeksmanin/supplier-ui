import React, { useState, useCallback } from 'react';
import { organisationService } from '../components/organisations/services/organisationService';
import { useContacts } from './useContacts';

export interface QuickCustomerCreatePayload {
  phone: string;
  name: string;
  address: string;
  city?: string;
  state?: string;
  pincode?: string;
  gst_registered: boolean;
  gstin?: string;
  legal_name?: string;
}

export interface QuickCustomerPartyOption {
  value: string;
  label: string;
  gstin?: string;
  phone?: string;
  meta?: Record<string, any>;
}

function getErrMsg(err: any, fallback: string): string {
  return err?.response?.data?.message || err?.response?.data?.error || err?.message || fallback;
}

function toPartyOptionFromResult(data: any): QuickCustomerPartyOption | null {
  const org = data?.organisation || (Array.isArray(data?.organisations) ? data.organisations[0] : null);
  if (org && org.id) {
    return {
      value: String(org.id),
      label: org.name || org.legal_name || 'Customer',
      gstin: org.tax_number || org.gstin || '',
      phone: org.primary_contact_phone || org.phone || '',
      meta: {
        id: org.id,
        name: org.name,
        code: org.code || org.organisation_code,
        gstin: org.tax_number || org.gstin,
        phone: org.primary_contact_phone || org.phone,
        address: org.billing_address?.address_line1 || '',
        is_organisation: true,
      },
    };
  }

  const contact = data?.contact || (Array.isArray(data?.contacts) ? data.contacts[0] : null);
  if (contact && contact.id) {
    const primaryAddr = Array.isArray(contact.addresses) && contact.addresses.length > 0
      ? contact.addresses[0].address_line1 || ''
      : '';
    return {
      value: String(contact.id),
      label: contact.display_name || contact.name || contact.phone || 'Walk-in Customer',
      phone: contact.phone || contact.mobile || '',
      meta: {
        id: contact.id,
        contact_id: contact.id,
        name: contact.display_name || contact.name,
        code: contact.code,
        phone: contact.phone || contact.mobile,
        address: primaryAddr,
        is_organisation: false,
      },
    };
  }
  return null;
}

export function useQuickCustomer() {
  const { searchByPhone, createContact } = useContacts();
  const [lookingUp, setLookingUp] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const lookupByPhone = useCallback(async (phone: string): Promise<QuickCustomerPartyOption | null> => {
    const trimmed = phone.trim();
    if (!trimmed) return null;
    setLookingUp(true);
    setError(null);
    try {
      const data = await searchByPhone(trimmed);
      return toPartyOptionFromResult(data);
    } catch (err: any) {
      setError(getErrMsg(err, 'Failed to look up phone number'));
      return null;
    } finally {
      setLookingUp(false);
    }
  }, [searchByPhone]);

  const createQuickCustomer = useCallback(async (payload: QuickCustomerCreatePayload): Promise<QuickCustomerPartyOption> => {
    setSaving(true);
    setError(null);
    try {
      const phone = payload.phone.trim();
      const name = payload.name.trim();
      const address = payload.address.trim();
      const state = (payload.state || '').trim();

      if (payload.gst_registered) {
        const gstin = (payload.gstin || '').trim().toUpperCase();
        const orgName = (payload.legal_name || '').trim() || name;
        const orgRes = await organisationService.createOrganisation({
          auto_generate_code: true,
          name: orgName,
          organisation_type: 'CUSTOMER',
          tax_number: gstin,
          gst: gstin,
          phone: phone || undefined,
          auto_create_default_contact: Boolean(phone || name),
          primary_contact_name: name || undefined,
          primary_contact_phone: phone || undefined,
          billing_address: address || state ? {
            address_line1: address || undefined,
            state: state || undefined,
            type: 'BILLING',
            is_default: true,
          } : undefined,
        });
        const org = orgRes?.data || orgRes;
        const option = toPartyOptionFromResult({ organisation: org });
        if (!option) throw new Error('Organisation created but response payload was empty');
        return option;
      }

      if (phone) {
        const existingData = await searchByPhone(phone);
        const existingOption = toPartyOptionFromResult(existingData);
        if (existingOption) return existingOption;
      }

      const contact = await createContact('/contacts/customers', {
        contact: {
          auto_generate_code: true,
          display_name: name || phone,
          contact_type: 'CUSTOMER',
          phone,
          mobile: phone,
          addresses: address ? [{
            address_line1: address,
            state: state || undefined,
            type: 'BILLING',
            is_default: true,
          }] : undefined,
        },
      });
      const option = toPartyOptionFromResult({ contact });
      if (!option) throw new Error('Customer contact created but response payload was empty');
      return option;
    } catch (err: any) {
      const msg = getErrMsg(err, 'Failed to save customer');
      setError(msg);
      throw new Error(msg);
    } finally {
      setSaving(false);
    }
  }, [searchByPhone, createContact]);

  return {
    lookingUp,
    saving,
    error,
    setError,
    lookupByPhone,
    createQuickCustomer,
  };
}

export interface UseQuickCustomerFormOptions {
  initialPhone?: string;
  requirePhone?: boolean;
  onCustomerCreated: (party: QuickCustomerPartyOption) => void;
  onClose: () => void;
}

export function useQuickCustomerForm({
  initialPhone = '',
  requirePhone = false,
  onCustomerCreated,
  onClose,
}: UseQuickCustomerFormOptions) {
  const quick = useQuickCustomer();
  const [phone, setPhone] = useState(initialPhone);
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [gstRegistered, setGstRegistered] = useState(false);
  const [gstin, setGstin] = useState('');
  const [legalName, setLegalName] = useState('');
  const [stateName, setStateName] = useState('');
  const [captchaModalOpen, setCaptchaModalOpen] = useState(false);

  const handleGstDetailsSuccess = useCallback((details: { legalName?: string; tradeName?: string; stateJurisdiction?: string; principalAddress?: string }) => {
    if (details.legalName || details.tradeName) {
      setLegalName(details.legalName || details.tradeName || '');
    }
    if (details.stateJurisdiction) {
      setStateName(details.stateJurisdiction);
    }
    if (details.principalAddress) {
      setAddress(details.principalAddress);
    }
    setCaptchaModalOpen(false);
  }, []);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (requirePhone && !gstRegistered && !phone.trim()) {
      quick.setError('Phone number is required for walk-in customers.');
      return;
    }
    if (!gstRegistered && !phone.trim() && !name.trim()) {
      quick.setError('Please enter at least a phone number or customer name.');
      return;
    }
    try {
      const party = await quick.createQuickCustomer({
        phone: phone.trim(),
        name: name.trim(),
        address: address.trim(),
        state: stateName.trim(),
        gst_registered: gstRegistered,
        gstin: gstRegistered ? gstin.trim().toUpperCase() : '',
        legal_name: gstRegistered ? legalName.trim() : '',
      });
      onCustomerCreated(party);
      onClose();
    } catch {
      // Error surfaced via hook state
    }
  }, [requirePhone, gstRegistered, phone, name, address, stateName, gstin, legalName, quick, onCustomerCreated, onClose]);

  return {
    phone,
    setPhone,
    name,
    setName,
    address,
    setAddress,
    gstRegistered,
    setGstRegistered,
    gstin,
    setGstin,
    legalName,
    setLegalName,
    stateName,
    setStateName,
    captchaModalOpen,
    setCaptchaModalOpen,
    handleGstDetailsSuccess,
    saving: quick.saving,
    error: quick.error,
    onSubmit: handleSubmit,
  };
}
