import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { apiClient, useToast } from '@geeksman/core-ui';
import { organisationService } from '../components/organisations/services/organisationService';
import { fetchOfficialGstCaptcha, fetchOfficialGstTaxpayerDetails } from '../components/organisations/services/gstService';
import { parseGstDetailsForForm } from '../components/organisations/cards/quickGstOnboarding.helpers';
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
          showOrgType: false,
          showAddress: false,
          showPhone: true,
          showEmail: false,
          requireGstin: false,
          requirePhone: false,
          requireEmail: false,
          requireAddress: false,
        }
      : {
          // 'invoice-b2b' default (Issue #93 quick modal: caller supplies role)
          showGstin: true,
          showOrgType: false,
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
  const [showGstinSection, setShowGstinSection] = useState(Boolean(initialValues?.gstin));
  const [gstin, setGstin] = useState(initialValues?.gstin || '');
  const [captchaBase64, setCaptchaBase64] = useState('');
  const [captchaImageUrl, setCaptchaImageUrl] = useState('');
  const [gstCookies, setGstCookies] = useState<string | undefined>(undefined);
  const [captchaInput, setCaptchaInput] = useState('');
  const [loadingCaptcha, setLoadingCaptcha] = useState(false);
  const [verifyingGst, setVerifyingGst] = useState(false);
  const [gstVerified, setGstVerified] = useState(false);
  const [gstError, setGstError] = useState('');
  const [organisationTypeId, setOrganisationTypeId] = useState(initialValues?.organisation_type_id || '');
  const [address, setAddress] = useState(initialValues?.address || '');
  const [phone, setPhone] = useState(initialValues?.phone || '');
  const [email, setEmail] = useState(initialValues?.email || '');

  const [orgTypeOptions, setOrgTypeOptions] = useState<OrgTypeOption[]>([]);
  const [loadingOrgTypes, setLoadingOrgTypes] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const wasOpenRef = useRef(false);

  useEffect(() => {
    const justOpened = isOpen && !wasOpenRef.current;
    wasOpenRef.current = isOpen;
    if (!justOpened) return;
    setName(initialValues?.name || '');
    setShowGstinSection(Boolean(initialValues?.gstin));
    setGstin(initialValues?.gstin || '');
    setCaptchaBase64('');
    setGstCookies(undefined);
    setCaptchaInput('');
    setGstVerified(false);
    setGstError('');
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
        if (document.querySelector('[data-select-dropdown]')) return;
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!captchaBase64) {
      setCaptchaImageUrl('');
      return;
    }
    try {
      const binary = window.atob(captchaBase64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      const url = URL.createObjectURL(new Blob([bytes], { type: 'image/png' }));
      setCaptchaImageUrl(url);
      return () => URL.revokeObjectURL(url);
    } catch {
      setCaptchaImageUrl('');
    }
  }, [captchaBase64]);

  const loadCaptcha = useCallback(async () => {
    setLoadingCaptcha(true);
    setGstError('');
    try {
      const res = await fetchOfficialGstCaptcha();
      setCaptchaBase64(res.captchaBase64 || '');
      setGstCookies(res.cookies);
      setCaptchaInput('');
    } catch (err: any) {
      setGstError(err?.message || 'Could not load GST Captcha. Click refresh to retry.');
    } finally {
      setLoadingCaptcha(false);
    }
  }, []);

  const handleGstinChange = useCallback(
    (val: string) => {
      const upper = val.toUpperCase().trim();
      setGstin(upper);
      setGstVerified(false);
      setGstError('');
      if (upper.length === 15 && !captchaBase64 && !loadingCaptcha) {
        void loadCaptcha();
      }
    },
    [captchaBase64, loadingCaptcha, loadCaptcha]
  );

  const handleToggleGstinSection = useCallback(() => {
    setShowGstinSection((prev) => {
      const next = !prev;
      if (!next) {
        setGstin('');
        setCaptchaInput('');
        setGstVerified(false);
        setGstError('');
      }
      return next;
    });
  }, []);

  const handleVerifyGst = useCallback(async () => {
    const cleanGstin = gstin.trim().toUpperCase();
    if (!GSTIN_REGEX.test(cleanGstin)) {
      setGstError('Invalid GSTIN format (expected 15-character alphanumeric GSTIN).');
      return;
    }
    if (!captchaInput.trim()) {
      setGstError('Please enter the captcha characters.');
      return;
    }
    setVerifyingGst(true);
    setGstError('');
    try {
      const details = await fetchOfficialGstTaxpayerDetails(cleanGstin, captchaInput.trim(), gstCookies);
      const parsed = parseGstDetailsForForm(details);
      if (parsed.name) setName(parsed.name);
      const fullAddress = [parsed.addressLine1, parsed.addressLine2, parsed.city, parsed.state, parsed.pincode]
        .filter(Boolean)
        .join(', ');
      if (fullAddress) setAddress(fullAddress);
      setGstVerified(true);
      showToast('GSTIN verified & details auto-filled', 'success');
    } catch (err: any) {
      setGstError(err?.message || 'Failed to verify GSTIN. Please check captcha and try again.');
      void loadCaptcha();
    } finally {
      setVerifyingGst(false);
    }
  }, [gstin, captchaInput, gstCookies, showToast, loadCaptcha]);

  useEffect(() => {
    if (!isOpen) return;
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

  const handleFormKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLFormElement>) => {
      if (e.key !== 'Enter') return;
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        void handleSubmit(e as unknown as React.FormEvent);
        return;
      }
      if (e.shiftKey) return;
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (
        target.closest('[data-select-dropdown]') ||
        target.closest('[data-select-container]') ||
        target.tagName === 'BUTTON'
      ) {
        return;
      }
      if (target.tagName === 'INPUT') {
        const focusables = Array.from(
          e.currentTarget.querySelectorAll<HTMLElement>(
            'input:not([disabled]):not([type="hidden"]), [data-select-container] [tabindex="0"]'
          )
        );
        const idx = focusables.indexOf(target);
        if (idx >= 0 && idx < focusables.length - 1) {
          e.preventDefault();
          focusables[idx + 1].focus();
        }
      }
    },
    [handleSubmit]
  );

  return {
    fieldConfig,
    roleLabel,
    name,
    setName,
    showGstinSection,
    onToggleGstinSection: handleToggleGstinSection,
    gstin,
    setGstin: handleGstinChange,
    captchaBase64: captchaImageUrl,
    captchaInput,
    setCaptchaInput,
    loadingCaptcha,
    verifyingGst,
    gstVerified,
    gstError,
    onRefreshCaptcha: loadCaptcha,
    onVerifyGst: handleVerifyGst,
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
    handleFormKeyDown,
  };
}
