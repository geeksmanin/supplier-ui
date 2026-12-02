import { useCallback, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useFormDraft, useToast } from '@geeksman/core-ui';
import { useTenantApi } from './useTenantApi';
import type { TenantOnboardFormState } from '../types/tenant';

const INITIAL_ONBOARD_STATE: TenantOnboardFormState = {
  code: '',
  name: '',
  phone: '',
  email: '',
  workspace: '',
  service: 'erp',
  admin_password: '',
  seed_demo_data: false,
};

export function useTenantOnboarding() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();
  const { createTenant } = useTenantApi();

  const [formData, setFormData] = useState<TenantOnboardFormState>(INITIAL_ONBOARD_STATE);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const {
    hasDraft,
    draftTime,
    handleRestoreDraft,
    handleDismissDraft,
    handleClearDraft,
  } = useFormDraft<TenantOnboardFormState>({
    formKey: 'tenant-onboard-new',
    formData,
    isEdit: false,
    onRestore: (saved) => setFormData({ ...INITIAL_ONBOARD_STATE, ...saved }),
  });

  const setField = useCallback(
    <K extends keyof TenantOnboardFormState>(key: K, value: TenantOnboardFormState[K]) => {
      setFormData((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const handleCancel = useCallback(() => {
    const qs = searchParams.toString();
    navigate(qs ? `/tenants?${qs}` : '/tenants');
  }, [navigate, searchParams]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setLoading(true);
      setError('');

      try {
        if (
          !formData.code.trim() ||
          !formData.name.trim() ||
          !formData.phone.trim() ||
          !formData.email.trim() ||
          !formData.workspace.trim() ||
          !formData.service.trim() ||
          !formData.admin_password
        ) {
          throw new Error('Please fill in all required fields');
        }

        const created = await createTenant({
          code: formData.code.trim(),
          name: formData.name.trim(),
          phone: formData.phone.trim(),
          email: formData.email.trim(),
          workspace: formData.workspace.trim(),
          service: formData.service,
          admin_password: formData.admin_password,
          seed_demo_data: formData.seed_demo_data,
        });

        await handleClearDraft();
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('tenants_list_updated'));
        }
        showToast(`Tenant "${formData.name.trim()}" onboarded successfully!`, 'success');
        const nextParams = new URLSearchParams(searchParams);
        if (created?.id) {
          nextParams.set('highlightedId', created.id);
        }
        const qs = nextParams.toString();
        navigate(qs ? `/tenants?${qs}` : '/tenants');
      } catch (err: any) {
        const msg =
          err?.response?.data?.message ||
          err?.message ||
          'Registration failed. Please make sure tenant code and workspace code are unique.';
        setError(msg);
        showToast(msg, 'error');
      } finally {
        setLoading(false);
      }
    },
    [createTenant, formData, handleClearDraft, navigate, searchParams, showToast]
  );

  return {
    formData,
    setField,
    loading,
    error,
    hasDraft,
    draftTime,
    onRestoreDraft: handleRestoreDraft,
    onDismissDraft: handleDismissDraft,
    onCancel: handleCancel,
    onSubmit: handleSubmit,
  };
}
