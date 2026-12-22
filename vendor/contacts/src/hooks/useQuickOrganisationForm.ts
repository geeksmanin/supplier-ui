import { useState, useEffect, useCallback, useMemo } from 'react';
import { apiClient, useToast } from '@geeksman/core-ui';
import { organisationService } from '../components/organisations/services/organisationService';
import { Organisation } from '../components/organisations/types';
import {
  OrgTypeOption,
  QuickOrganisationFieldConfig,
  QuickOrganisationInitialValues,
  QuickOrganisationLockedContext,
} from '../components/quick-organisation/QuickOrganisationModal.types';

const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function resolveQuickOrganisationFieldConfig(
  preset?: string,
  overrides?: QuickOrganisationFieldConfig
): Required<QuickOrganisationFieldConfig> {
  const base: Required<QuickOrganisationFieldConfig> =
    preset === 'minimal'
      ? {
          showGstin: false,
          showOrgType: true,
          showAddress: false,
          showPhone: true,
          showEmail: false,
          requireGstin: false,
          requirePhone: false,
          requireEmail: false,
          requireAddress: false,
        }
      : {
          // 'invoice-b2b' default (Issue #93 6-field quick modal)
          showGstin: true,
          showOrgType: true,
          showAddress: true,
          showPhone: true,
          showEmail: true,
          requireGstin: false,
          requirePhone: false,
          requireEmail: false,
          requireAddress: false,
        };

  return { ...base, ...(overrides || {}) };
}

function getErrMsg(err: any, fallback: string): string {
  return err?.response?.data?.message || err?.response?.data?.error || err?.message || fallback;
}

export interface UseQuickOrganisationFormOptions {
  isOpen: boolean;
  initialValues?: QuickOrganisationInitialValues;
  lockedContext?: QuickOrganisationLockedContext;
  fieldConfig?: QuickOrganisationFieldConfig;
  preset?: string;
  fullFormUrl?: string;
  onSuccess: (created: Organisation) => void;
  onClose: () => void;
}

export function useQuickOrganisationForm({
  isOpen,
  initialValues,
  lockedContext,
  fieldConfig: fieldOverrides,
  preset = 'invoice-b2b',
  fullFormUrl: customFullFormUrl,
  onSuccess,
  onClose,
}: UseQuickOrganisationFormOptions) {
  const { showToast } = useToast();
  const fieldConfig = useMemo(
    () => resolveQuickOrganisationFieldConfig(preset, fieldOverrides),
    [preset, fieldOverrides]
  );

  const normalizedRole = (lockedContext?.role || 'customer').toString().trim().toLowerCase();
  const isSupplier = normalizedRole === 'supplier' || normalizedRole === 'vendor';
  const roleLabel = isSupplier ? 'Supplier' : normalizedRole === 'customer' ? 'Customer' : 'Organisation';
  const apiRole = isSupplier ? 'SUPPLIER' : normalizedRole === 'customer' ? 'CUSTOMER' : 'CUSTOMER';

  const [name, setName] = useState(initialValues?.name || '');
  const [gstin, setGstin] = useState(initialValues?.gstin || '');
  const [organisationTypeId, setOrganisationTypeId] = useState(initialValues?.organisation_type_id || '');
  const [address, setAddress] = useState(initialValues?.address || '');
  const [phone, setPhone] = useState(initialValues?.phone || '');
  const [email, setEmail] = useState(initialValues?.email || '');

  const [orgTypeOptions, setOrgTypeOptions] = useState<OrgTypeOption[]>([]);
  const [loadingOrgTypes, setLoadingOrgTypes] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setName(initialValues?.name || '');
    setGstin(initialValues?.gstin || '');
    setOrganisationTypeId(initialValues?.organisation_type_id || '');
    setAddress(initialValues?.address || '');
    setPhone(initialValues?.phone || '');
    setEmail(initialValues?.email || '');
    setError(null);
  }, [isOpen, initialValues]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen || !fieldConfig.showOrgType) return;
    let cancelled = false;
    setLoadingOrgTypes(true);
    apiClient
      .get('/contacts/organisation-types', { params: { status: 'ACTIVE', limit: 100 } })
      .then((res) => {
        if (cancelled) return;
        const rows = res?.data?.data || res?.data || [];
        const mapped: OrgTypeOption[] = (Array.isArray(rows) ? rows : []).map((r: any) => ({
          id: String(r.id || r.ID || ''),
          name: r.name || r.label || String(r.code || ''),
          code: r.code,
        }));
        setOrgTypeOptions(mapped);
        if (!organisationTypeId && mapped.length > 0) {
          const preferred = mapped.find((m) =>
            isSupplier
              ? (m.code || '').toUpperCase().includes('SUPPLIER') || m.name.toLowerCase().includes('supplier')
              : (m.code || '').toUpperCase().includes('CUSTOMER') || m.name.toLowerCase().includes('customer')
          );
          if (preferred) {
            setOrganisationTypeId(preferred.id);
          }
        }
      })
      .catch(() => {
        if (!cancelled) setOrgTypeOptions([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingOrgTypes(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, fieldConfig.showOrgType, isSupplier]);

  const fullFormUrl = useMemo(() => {
    if (customFullFormUrl) return customFullFormUrl;
    const params = new URLSearchParams();
    params.set('role', apiRole);
    if (name.trim()) params.set('name', name.trim());
    if (gstin.trim()) params.set('gstin', gstin.trim().toUpperCase());
    if (phone.trim()) params.set('phone', phone.trim());
    if (email.trim()) params.set('email', email.trim());
    return `/contacts-organisations/new?${params.toString()}`;
  }, [customFullFormUrl, apiRole, name, gstin, phone, email]);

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
        setError('Organisation Name is required.');
        return;
      }
      if (fieldConfig.showOrgType && orgTypeOptions.length > 0 && !organisationTypeId) {
        setError('Organisation Type is required.');
        return;
      }
      const trimmedGstin = gstin.trim().toUpperCase();
      if (fieldConfig.requireGstin && !trimmedGstin) {
        setError('GSTIN is required.');
        return;
      }
      if (trimmedGstin && !GSTIN_REGEX.test(trimmedGstin)) {
        setError('Invalid GSTIN format (expected 15-character alphanumeric GSTIN).');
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
      const trimmedAddress = address.trim();
      if (fieldConfig.requireAddress && !trimmedAddress) {
        setError('Address is required.');
        return;
      }

      setSaving(true);
      setError(null);
      try {
        const selectedType = orgTypeOptions.find((t) => t.id === organisationTypeId);
        const payload: Record<string, any> = {
          auto_generate_code: true,
          name: trimmedName,
          organisation_type: apiRole,
          organisation_type_id: organisationTypeId || undefined,
          organisation_type_name: selectedType?.name || undefined,
          tax_number: trimmedGstin || undefined,
          gst: trimmedGstin || undefined,
          phone: trimmedPhone || undefined,
          email: trimmedEmail || undefined,
          auto_create_default_contact: Boolean(trimmedPhone || trimmedEmail),
          primary_contact_name: trimmedName,
          primary_contact_phone: trimmedPhone || undefined,
          primary_contact_email: trimmedEmail || undefined,
          status: 'ACTIVE',
        };
        if (trimmedAddress) {
          const billingAddr = {
            address_line1: trimmedAddress,
            type: 'BILLING',
            is_default: true,
          };
          payload.billing_address = billingAddr;
          payload.addresses = [billingAddr];
        }

        const created = await organisationService.createOrganisation(payload);
        showToast(`${roleLabel} saved successfully`, 'success');
        onSuccess(created);
        onClose();
      } catch (err: any) {
        setError(getErrMsg(err, `Failed to save ${roleLabel.toLowerCase()}`));
      } finally {
        setSaving(false);
      }
    },
    [
      name,
      gstin,
      organisationTypeId,
      orgTypeOptions,
      address,
      phone,
      email,
      fieldConfig,
      apiRole,
      roleLabel,
      showToast,
      onSuccess,
      onClose,
    ]
  );

  return {
    fieldConfig,
    roleLabel,
    name,
    setName,
    gstin,
    setGstin,
    organisationTypeId,
    setOrganisationTypeId,
    orgTypeOptions,
    loadingOrgTypes,
    address,
    setAddress,
    phone,
    setPhone,
    email,
    setEmail,
    saving,
    error,
    fullFormUrl,
    handleOpenFullForm,
    handleSubmit,
  };
}
