import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useMediaUpload, useRefreshOnVisible, useToast } from '@geeksman/core-ui';
import { useTenantApi } from './useTenantApi';
import type {
  TenantDomainRecord,
  TenantRecord,
  TenantSettingsFormData,
} from '../types/tenant';

const EMPTY_FORM: TenantSettingsFormData = {
  name: '',
  phone: '',
  email: '',
  app_name: '',
  logo_url: '',
  favicon_url: '',
  staff_app_name: '',
  staff_logo_url: '',
  customer_app_name: '',
  customer_logo_url: '',
  active: true,
};

const toFormData = (tenant: TenantRecord): TenantSettingsFormData => ({
  name: tenant.name || '',
  phone: tenant.phone || '',
  email: tenant.email || '',
  app_name: tenant.app_name || '',
  logo_url: tenant.logo_url || '',
  favicon_url: tenant.favicon_url || '',
  staff_app_name: tenant.staff_app_name || '',
  staff_logo_url: tenant.staff_logo_url || '',
  customer_app_name: tenant.customer_app_name || '',
  customer_logo_url: tenant.customer_logo_url || '',
  active: tenant.active ?? true,
});

export function useTenantSettings() {
  const { tenantId: routeTenantId } = useParams<{ tenantId?: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();
  const { upload: uploadMedia } = useMediaUpload({ bucket: 'branding' });
  const {
    listTenants,
    getTenant,
    updateTenant,
    listTenantDomains,
    createTenantDomain,
    deleteTenantDomain,
    resetTenantDatabase,
    seedTenantDemo,
  } = useTenantApi();

  const [tenants, setTenants] = useState<TenantRecord[]>([]);
  const [selectedTenantId, setSelectedTenantId] = useState<string>(routeTenantId || '');
  const [tenant, setTenant] = useState<TenantRecord | null>(null);
  const [formData, setFormData] = useState<TenantSettingsFormData>(EMPTY_FORM);
  const [domains, setDomains] = useState<TenantDomainRecord[]>([]);

  const [listLoading, setListLoading] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [domainsLoading, setDomainsLoading] = useState<boolean>(false);
  const [uploadingTarget, setUploadingTarget] = useState<'app' | 'staff' | 'customer' | null>(null);
  const [error, setError] = useState<string>('');

  const [newDomain, setNewDomain] = useState<string>('');
  const [newDomainAppType, setNewDomainAppType] = useState<string>('ALL');
  const [newDomainIsPrimary, setNewDomainIsPrimary] = useState<boolean>(false);
  const [deleteDomainTarget, setDeleteDomainTarget] = useState<TenantDomainRecord | null>(null);

  const [resetModalOpen, setResetModalOpen] = useState<boolean>(false);
  const [resetPassword, setResetPassword] = useState<string>('1234');
  const [seedModalOpen, setSeedModalOpen] = useState<boolean>(false);
  const [adminActionLoading, setAdminActionLoading] = useState<boolean>(false);

  const loadTenantsDirectory = useCallback(async () => {
    setListLoading(true);
    try {
      const list = await listTenants();
      setTenants(list);
      setSelectedTenantId((prev) => {
        if (routeTenantId && list.some((t) => t.id === routeTenantId)) return routeTenantId;
        if (prev && list.some((t) => t.id === prev)) return prev;
        const platformTenant = list.find((t) => t.is_platform || t.code === 'platform');
        return platformTenant?.id || list[0]?.id || '';
      });
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Failed to load tenants list';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setListLoading(false);
    }
  }, [listTenants, routeTenantId, showToast]);

  const loadTenantDetails = useCallback(
    async (targetId: string) => {
      if (!targetId) {
        setLoading(false);
        return;
      }
      setLoading(true);
      setDomainsLoading(true);
      setError('');
      try {
        const [detail, domainRows] = await Promise.all([
          getTenant({ id: targetId }),
          listTenantDomains(targetId).catch(() => []),
        ]);
        if (detail) {
          setTenant(detail);
          setFormData(toFormData(detail));
        }
        setDomains(domainRows || []);
      } catch (err: any) {
        const msg = err?.response?.data?.message || err?.message || 'Failed to load tenant settings';
        setError(msg);
        showToast(msg, 'error');
      } finally {
        setLoading(false);
        setDomainsLoading(false);
      }
    },
    [getTenant, listTenantDomains, showToast]
  );

  useEffect(() => {
    loadTenantsDirectory();
  }, [loadTenantsDirectory]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onTenantsUpdated = () => {
      loadTenantsDirectory();
    };
    window.addEventListener('tenants_list_updated', onTenantsUpdated);
    return () => window.removeEventListener('tenants_list_updated', onTenantsUpdated);
  }, [loadTenantsDirectory]);

  useEffect(() => {
    if (routeTenantId) {
      setSelectedTenantId(routeTenantId);
    }
  }, [routeTenantId]);

  useEffect(() => {
    if (selectedTenantId) {
      loadTenantDetails(selectedTenantId);
    }
  }, [selectedTenantId, loadTenantDetails]);

  useRefreshOnVisible(() => {
    if (selectedTenantId) {
      loadTenantDetails(selectedTenantId);
    }
  });

  const handleSelectTenant = useCallback(
    (nextId: string) => {
      setSelectedTenantId(nextId);
      const qs = searchParams.toString();
      navigate(qs ? `/tenants/${nextId}/settings?${qs}` : `/tenants/${nextId}/settings`);
    },
    [navigate, searchParams]
  );

  const handleFieldChange = useCallback(
    <K extends keyof TenantSettingsFormData>(key: K, value: TenantSettingsFormData[K]) => {
      setFormData((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const handleSaveSettings = useCallback(
    async (e?: React.FormEvent) => {
      if (e) e.preventDefault();
      if (!tenant) return;
      setSaving(true);
      setError('');
      try {
        const updated = await updateTenant(tenant.id, {
          name: formData.name,
          phone: formData.phone,
          email: formData.email,
          app_name: formData.app_name,
          logo_url: formData.logo_url,
          favicon_url: formData.favicon_url,
          staff_app_name: formData.staff_app_name,
          staff_logo_url: formData.staff_logo_url,
          customer_app_name: formData.customer_app_name,
          customer_logo_url: formData.customer_logo_url,
          active: tenant.is_platform ? undefined : formData.active,
        });
        if (updated) {
          const merged: TenantRecord = {
            ...tenant,
            ...updated,
            active: tenant.is_platform ? tenant.active : formData.active,
          };
          setTenant(merged);
          setTenants((prev) => prev.map((t) => (t.id === merged.id ? merged : t)));
        }
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('tenants_list_updated'));
        }
        showToast('Tenant settings saved successfully', 'success');
      } catch (err: any) {
        const msg = err?.response?.data?.message || err?.message || 'Failed to save tenant settings';
        setError(msg);
        showToast(msg, 'error');
      } finally {
        setSaving(false);
      }
    },
    [formData, showToast, tenant, updateTenant]
  );

  const handleUploadLogo = useCallback(
    async (file: File, target: 'app' | 'staff' | 'customer') => {
      setUploadingTarget(target);
      try {
        const url = await uploadMedia(file, 'branding');
        if (target === 'app') {
          setFormData((prev) => ({ ...prev, logo_url: url }));
        } else if (target === 'staff') {
          setFormData((prev) => ({ ...prev, staff_logo_url: url }));
        } else {
          setFormData((prev) => ({ ...prev, customer_logo_url: url }));
        }
        showToast('Logo uploaded successfully', 'success');
      } catch (err: any) {
        showToast(err?.message || 'Failed to upload logo', 'error');
      } finally {
        setUploadingTarget(null);
      }
    },
    [showToast, uploadMedia]
  );

  const handleAddDomain = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!tenant || !newDomain.trim()) return;
      setDomainsLoading(true);
      try {
        const created = await createTenantDomain(tenant.id, {
          domain: newDomain.trim(),
          app_type: newDomainAppType,
          is_primary: newDomainIsPrimary,
        });
        if (created) {
          setDomains((prev) => [...prev, created]);
          setNewDomain('');
          setNewDomainIsPrimary(false);
          showToast('Custom domain added', 'success');
        }
      } catch (err: any) {
        showToast(err?.response?.data?.message || err?.message || 'Failed to add domain', 'error');
      } finally {
        setDomainsLoading(false);
      }
    },
    [createTenantDomain, newDomain, newDomainAppType, newDomainIsPrimary, showToast, tenant]
  );

  const handleConfirmDeleteDomain = useCallback(async () => {
    if (!tenant || !deleteDomainTarget) return;
    setDomainsLoading(true);
    try {
      await deleteTenantDomain(tenant.id, deleteDomainTarget.id);
      setDomains((prev) => prev.filter((d) => d.id !== deleteDomainTarget.id));
      setDeleteDomainTarget(null);
      showToast('Custom domain removed', 'success');
    } catch (err: any) {
      showToast(err?.response?.data?.message || err?.message || 'Failed to delete domain', 'error');
    } finally {
      setDomainsLoading(false);
    }
  }, [deleteDomainTarget, deleteTenantDomain, showToast, tenant]);

  const handleConfirmResetDatabase = useCallback(async () => {
    if (!tenant) return;
    setAdminActionLoading(true);
    try {
      await resetTenantDatabase(tenant.code, resetPassword || '1234');
      setResetModalOpen(false);
      setResetPassword('1234');
      showToast(`Database reset successfully for "${tenant.name}"`, 'success');
    } catch (err: any) {
      showToast(err?.response?.data?.message || err?.message || 'Failed to reset database', 'error');
    } finally {
      setAdminActionLoading(false);
    }
  }, [resetPassword, resetTenantDatabase, showToast, tenant]);

  const handleConfirmSeedDemo = useCallback(async () => {
    if (!tenant) return;
    setAdminActionLoading(true);
    try {
      await seedTenantDemo(tenant.code);
      setSeedModalOpen(false);
      showToast(`Demo data seeded for "${tenant.name}"`, 'success');
    } catch (err: any) {
      showToast(err?.response?.data?.message || err?.message || 'Failed to seed demo data', 'error');
    } finally {
      setAdminActionLoading(false);
    }
  }, [seedTenantDemo, showToast, tenant]);

  const handleBackToList = useCallback(() => {
    const qs = searchParams.toString();
    navigate(qs ? `/tenants?${qs}` : '/tenants');
  }, [navigate, searchParams]);

  return {
    tenants,
    selectedTenantId,
    tenant,
    formData,
    domains,
    listLoading,
    loading,
    saving,
    domainsLoading,
    uploadingTarget,
    error,
    newDomain,
    setNewDomain,
    newDomainAppType,
    setNewDomainAppType,
    newDomainIsPrimary,
    setNewDomainIsPrimary,
    deleteDomainTarget,
    setDeleteDomainTarget,
    resetModalOpen,
    setResetModalOpen,
    resetPassword,
    setResetPassword,
    seedModalOpen,
    setSeedModalOpen,
    adminActionLoading,
    onSelectTenant: handleSelectTenant,
    onRefresh: () => loadTenantDetails(selectedTenantId),
    onFieldChange: handleFieldChange,
    onSaveSettings: handleSaveSettings,
    onUploadLogo: handleUploadLogo,
    onAddDomain: handleAddDomain,
    onConfirmDeleteDomain: handleConfirmDeleteDomain,
    onConfirmResetDatabase: handleConfirmResetDatabase,
    onConfirmSeedDemo: handleConfirmSeedDemo,
    onBackToList: handleBackToList,
  };
}
