import { useCallback } from 'react';
import { apiClient } from '@geeksman/core-ui';
import type {
  TenantCreatePayload,
  TenantDomainRecord,
  TenantRecord,
  TenantUpdatePayload,
} from '../types/tenant';

export function useTenantApi() {
  const listTenants = useCallback(async (): Promise<TenantRecord[]> => {
    const res = await apiClient.get('/tenant/list');
    return (res.data?.data || []) as TenantRecord[];
  }, []);

  const getTenant = useCallback(async (params: { id?: string; code?: string }): Promise<TenantRecord | null> => {
    const res = await apiClient.get('/tenant', { params });
    return (res.data?.data || null) as TenantRecord | null;
  }, []);

  const createTenant = useCallback(async (payload: TenantCreatePayload): Promise<TenantRecord | null> => {
    const res = await apiClient.post('/tenant', payload);
    return (res.data?.data || null) as TenantRecord | null;
  }, []);

  const updateTenant = useCallback(async (id: string, payload: TenantUpdatePayload): Promise<TenantRecord | null> => {
    const res = await apiClient.put(`/tenant/${encodeURIComponent(id)}`, payload);
    return (res.data?.data || null) as TenantRecord | null;
  }, []);

  const listTenantDomains = useCallback(async (tenantId: string): Promise<TenantDomainRecord[]> => {
    const res = await apiClient.get(`/tenant/${encodeURIComponent(tenantId)}/domains`);
    return (res.data?.data || []) as TenantDomainRecord[];
  }, []);

  const createTenantDomain = useCallback(
    async (
      tenantId: string,
      payload: { domain: string; app_type: string; is_primary: boolean }
    ): Promise<TenantDomainRecord | null> => {
      const res = await apiClient.post(`/tenant/${encodeURIComponent(tenantId)}/domains`, payload);
      return (res.data?.data || null) as TenantDomainRecord | null;
    },
    []
  );

  const deleteTenantDomain = useCallback(async (tenantId: string, domainId: string): Promise<void> => {
    await apiClient.delete(`/tenant/${encodeURIComponent(tenantId)}/domains/${encodeURIComponent(domainId)}`);
  }, []);

  const resetTenantDatabase = useCallback(async (tenantCode: string, adminPassword: string): Promise<void> => {
    await apiClient.post(`/tenant/${encodeURIComponent(tenantCode)}/reset`, {
      admin_password: adminPassword,
    });
  }, []);

  const seedTenantDemo = useCallback(async (tenantCode: string): Promise<void> => {
    await apiClient.post(`/tenant/${encodeURIComponent(tenantCode)}/seed-demo`, {});
  }, []);

  const setupPlatform = useCallback(
    async (payload: {
      code: string;
      name: string;
      phone: string;
      email: string;
      workspace: string;
      admin_email: string;
      admin_password: string;
    }): Promise<void> => {
      await apiClient.post('/tenant/setup', payload);
    },
    []
  );

  const checkUserPhoneUnique = useCallback(async (phone: string, excludeId?: string): Promise<boolean> => {
    const response = await apiClient.get('/tenant/users/check-phone', {
      params: {
        phone,
        exclude_id: excludeId || undefined,
      },
    });
    if (response.data && response.data.data) {
      return Boolean(response.data.data.unique);
    }
    return true;
  }, []);

  const listBranches = useCallback(async (): Promise<any[]> => {
    const res = await apiClient.get('/tenant/branches');
    return res.data?.data || [];
  }, []);

  const getBranch = useCallback(async (id: string): Promise<any> => {
    const res = await apiClient.get(`/tenant/branches/${encodeURIComponent(id)}`);
    return res.data?.data || null;
  }, []);

  const createBranch = useCallback(async (payload: Record<string, any>): Promise<any> => {
    const res = await apiClient.post('/tenant/branches', payload);
    return res.data?.data || null;
  }, []);

  const updateBranch = useCallback(async (id: string, payload: Record<string, any>): Promise<any> => {
    const res = await apiClient.put(`/tenant/branches/${encodeURIComponent(id)}`, payload);
    return res.data?.data || null;
  }, []);

  const deleteBranch = useCallback(async (id: string): Promise<void> => {
    await apiClient.delete(`/tenant/branches/${encodeURIComponent(id)}`);
  }, []);

  return {
    listTenants,
    getTenant,
    createTenant,
    updateTenant,
    listTenantDomains,
    createTenantDomain,
    deleteTenantDomain,
    resetTenantDatabase,
    seedTenantDemo,
    setupPlatform,
    checkUserPhoneUnique,
    listBranches,
    getBranch,
    createBranch,
    updateBranch,
    deleteBranch,
  };
}
