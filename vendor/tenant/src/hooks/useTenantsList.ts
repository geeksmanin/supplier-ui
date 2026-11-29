import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useRefreshOnVisible, useToast } from '@geeksman/core-ui';
import { useTenantApi } from './useTenantApi';
import type { TenantRecord } from '../types/tenant';

export function useTenantsList() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();
  const { listTenants, updateTenant, resetTenantDatabase, seedTenantDemo } = useTenantApi();

  const [tenants, setTenants] = useState<TenantRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [actionLoading, setActionLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const lastFetchedHighlightRef = useRef<string | null>(null);

  const [searchVal, setSearchValState] = useState<string>(() => searchParams.get('search') || '');
  const [pageSize, setPageSizeState] = useState<number>(() => {
    const parsed = Number(searchParams.get('limit') || '20');
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 20;
  });
  const [currentPage, setCurrentPageState] = useState<number>(() => {
    const parsed = Number(searchParams.get('page') || '1');
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
  });
  const [highlightedId, setHighlightedId] = useState<string | null>(() => searchParams.get('highlightedId'));

  const [statusTarget, setStatusTarget] = useState<TenantRecord | null>(null);
  const [resetTarget, setResetTarget] = useState<TenantRecord | null>(null);
  const [resetPassword, setResetPassword] = useState<string>('1234');
  const [seedTarget, setSeedTarget] = useState<TenantRecord | null>(null);

  const syncQueryParams = useCallback(
    (nextSearch: string, nextPage: number, nextLimit: number) => {
      const next = new URLSearchParams(searchParams);
      if (nextSearch.trim()) {
        next.set('search', nextSearch);
      } else {
        next.delete('search');
      }
      if (nextPage > 1) {
        next.set('page', String(nextPage));
      } else {
        next.delete('page');
      }
      if (nextLimit !== 20) {
        next.set('limit', String(nextLimit));
      } else {
        next.delete('limit');
      }
      setSearchParams(next, { replace: true });
    },
    [searchParams, setSearchParams]
  );

  const setSearchVal = useCallback(
    (val: string) => {
      setSearchValState(val);
      setCurrentPageState(1);
      syncQueryParams(val, 1, pageSize);
    },
    [pageSize, syncQueryParams]
  );

  const setPageSize = useCallback(
    (size: number) => {
      setPageSizeState(size);
      setCurrentPageState(1);
      syncQueryParams(searchVal, 1, size);
    },
    [searchVal, syncQueryParams]
  );

  const setCurrentPage = useCallback(
    (page: number) => {
      setCurrentPageState(page);
      syncQueryParams(searchVal, page, pageSize);
    },
    [pageSize, searchVal, syncQueryParams]
  );

  const fetchTenants = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await listTenants();
      const sorted = [...data].sort((a, b) => {
        const ta = a.created_at ? new Date(a.created_at).getTime() : 0;
        const tb = b.created_at ? new Date(b.created_at).getTime() : 0;
        return tb - ta;
      });
      setTenants(sorted);
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Failed to load tenants';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  }, [listTenants, showToast]);

  useEffect(() => {
    fetchTenants();
  }, [fetchTenants]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onTenantsUpdated = () => {
      fetchTenants();
    };
    window.addEventListener('tenants_list_updated', onTenantsUpdated);
    return () => window.removeEventListener('tenants_list_updated', onTenantsUpdated);
  }, [fetchTenants]);

  useRefreshOnVisible(() => {
    fetchTenants();
  });

  useEffect(() => {
    const hId = searchParams.get('highlightedId');
    if (hId) {
      setHighlightedId(hId);
      if (lastFetchedHighlightRef.current !== hId) {
        lastFetchedHighlightRef.current = hId;
        fetchTenants();
      }
      const timer = setTimeout(() => {
        const el = document.getElementById(`row-${hId}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          el.classList.add('row-flash-highlight');
        }
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [fetchTenants, searchParams, tenants.length]);

  const filteredTenants = useMemo(() => {
    const q = searchVal.trim().toLowerCase();
    if (!q) return tenants;
    return tenants.filter((t) => {
      return (
        (t.code || '').toLowerCase().includes(q) ||
        (t.name || '').toLowerCase().includes(q) ||
        (t.email || '').toLowerCase().includes(q) ||
        (t.phone || '').toLowerCase().includes(q) ||
        (t.workspace || '').toLowerCase().includes(q) ||
        (t.service || '').toLowerCase().includes(q)
      );
    });
  }, [tenants, searchVal]);

  const handleOnboard = useCallback(() => {
    const qs = searchParams.toString();
    navigate(qs ? `/tenants/new?${qs}` : '/tenants/new');
  }, [navigate, searchParams]);

  const handleOpenSettings = useCallback(
    (tenant: TenantRecord) => {
      const qs = searchParams.toString();
      navigate(qs ? `/tenants/${tenant.id}/settings?${qs}` : `/tenants/${tenant.id}/settings`);
    },
    [navigate, searchParams]
  );

  const handleConfirmToggleStatus = useCallback(async () => {
    if (!statusTarget) return;
    setActionLoading(true);
    try {
      const nextActive = !statusTarget.active;
      await updateTenant(statusTarget.id, {
        name: statusTarget.name,
        phone: statusTarget.phone,
        email: statusTarget.email,
        app_name: statusTarget.app_name || '',
        logo_url: statusTarget.logo_url || '',
        favicon_url: statusTarget.favicon_url || '',
        staff_app_name: statusTarget.staff_app_name || '',
        staff_logo_url: statusTarget.staff_logo_url || '',
        customer_app_name: statusTarget.customer_app_name || '',
        customer_logo_url: statusTarget.customer_logo_url || '',
        active: nextActive,
      });
      setTenants((prev) =>
        prev.map((t) => (t.id === statusTarget.id ? { ...t, active: nextActive } : t))
      );
      showToast(
        `Tenant "${statusTarget.name}" ${nextActive ? 'activated' : 'suspended'} successfully`,
        'success'
      );
      setStatusTarget(null);
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Failed to update tenant status';
      showToast(msg, 'error');
    } finally {
      setActionLoading(false);
    }
  }, [showToast, statusTarget, updateTenant]);

  const handleConfirmReset = useCallback(async () => {
    if (!resetTarget) return;
    setActionLoading(true);
    try {
      await resetTenantDatabase(resetTarget.code, resetPassword || '1234');
      showToast(`Database reset successfully for "${resetTarget.name}"`, 'success');
      setResetTarget(null);
      setResetPassword('1234');
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Failed to reset database';
      showToast(msg, 'error');
    } finally {
      setActionLoading(false);
    }
  }, [resetPassword, resetTarget, resetTenantDatabase, showToast]);

  const handleConfirmSeedDemo = useCallback(async () => {
    if (!seedTarget) return;
    setActionLoading(true);
    try {
      await seedTenantDemo(seedTarget.code);
      showToast(`Demo data seeded for "${seedTarget.name}"`, 'success');
      setSeedTarget(null);
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Failed to seed demo data';
      showToast(msg, 'error');
    } finally {
      setActionLoading(false);
    }
  }, [seedTarget, seedTenantDemo, showToast]);

  return {
    tenants,
    filteredTenants,
    loading,
    actionLoading,
    error,
    searchVal,
    setSearchVal,
    pageSize,
    setPageSize,
    currentPage,
    setCurrentPage,
    highlightedId,
    statusTarget,
    setStatusTarget,
    resetTarget,
    setResetTarget,
    resetPassword,
    setResetPassword,
    seedTarget,
    setSeedTarget,
    onRefresh: fetchTenants,
    onOnboard: handleOnboard,
    onOpenSettings: handleOpenSettings,
    onConfirmToggleStatus: handleConfirmToggleStatus,
    onConfirmReset: handleConfirmReset,
    onConfirmSeedDemo: handleConfirmSeedDemo,
  };
}
