import { useCallback, useEffect, useState } from 'react';
import {
  DEFAULT_SHORTCUTS,
  apiClient,
  getAuthToken,
  getCurrentUser,
  getShortcutBindings,
  useMediaUpload,
  useRefreshOnVisible,
  useTenantUsers,
  useToast,
} from '@geeksman/core-ui';
import { useTenantApi } from './useTenantApi';
import type { Role, TenantInfo, User } from '../components/Dashboard/Dashboard';
import type { DashboardTabKey, DashboardViewProps, WorkspaceFormValues } from '../components/Dashboard/Dashboard.types';

const EMPTY_WORKSPACE_FORM: WorkspaceFormValues = {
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
};

export async function fetchTenantRoles() {
  const res = await apiClient.get('/tenant/roles');
  return res.data?.data || [];
}

export async function fetchTenantUsersList(params?: Record<string, any>): Promise<any[]> {
  const res = await apiClient.get('/tenant/users/directory', { params })
    .catch(() => apiClient.get('/tenant/users', { params }));
  const list = res?.data?.data || res?.data || [];
  return Array.isArray(list) ? list : [];
}

export function useDashboardData(initialTab?: DashboardTabKey): DashboardViewProps {
  const { showToast } = useToast();
  const { upload: uploadMedia } = useMediaUpload({ bucket: 'branding' });
  const { listTenants, getTenant, updateTenant } = useTenantApi();
  const { fetchUsers: fetchTenantUsers } = useTenantUsers();

  const currentUser = getCurrentUser();
  const loggedTenantCode = localStorage.getItem('tenant_code') || currentUser.tenantCode || '';
  const rolesClaim = Array.isArray(currentUser?.roles) ? currentUser.roles : [];
  const isPlatformAdmin = rolesClaim.includes('platform-admin');
  const isSuperAdmin = loggedTenantCode === 'platform' && isPlatformAdmin;

  const [activeTab, setActiveTab] = useState<DashboardTabKey>(initialTab || 'dashboard');
  useEffect(() => {
    if (initialTab) setActiveTab(initialTab);
  }, [initialTab]);

  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [tenantInfo, setTenantInfo] = useState<TenantInfo | null>(null);
  const [tenantsList, setTenantsList] = useState<TenantInfo[]>([]);
  const [tenantsLoading, setTenantsLoading] = useState<boolean>(isSuperAdmin);

  const [workspaceForm, setWorkspaceForm] = useState<WorkspaceFormValues>(EMPTY_WORKSPACE_FORM);
  const [staffLogoUploading, setStaffLogoUploading] = useState<boolean>(false);
  const [customerLogoUploading, setCustomerLogoUploading] = useState<boolean>(false);
  const [shortcuts, setShortcuts] = useState<Record<string, string>>(() => getShortcutBindings());
  const [activeKebabUserId, setActiveKebabUserId] = useState<string | null>(null);
  const [activeKebabRoleId, setActiveKebabRoleId] = useState<string | null>(null);

  const [searchVal, setSearchVal] = useState('');
  const [pageSize, setPageSize] = useState(20);
  const [currentPage, setCurrentPage] = useState(1);
  const [columnFilters, setColumnFilters] = useState<Record<string, string>>({});
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);

  const [userModalOpen, setUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [allPermissions, setAllPermissions] = useState<Array<{ id: string; name: string; key: string }>>([]);

  useEffect(() => {
    if (tenantInfo) {
      setWorkspaceForm({
        name: tenantInfo.name || '',
        phone: tenantInfo.phone || '',
        email: tenantInfo.email || '',
        app_name: tenantInfo.app_name || '',
        logo_url: tenantInfo.logo_url || '',
        favicon_url: tenantInfo.favicon_url || '',
        staff_app_name: tenantInfo.staff_app_name || '',
        staff_logo_url: tenantInfo.staff_logo_url || '',
        customer_app_name: tenantInfo.customer_app_name || '',
        customer_logo_url: tenantInfo.customer_logo_url || '',
      });
    }
  }, [tenantInfo]);

  const fetchStaticData = useCallback(async () => {
    if (!getAuthToken()) return;
    setLoading(true);
    if (isSuperAdmin) setTenantsLoading(true);
    setError('');
    try {
      const rolesList = await fetchTenantRoles();
      if (rolesList.length > 0) setRoles(rolesList);

      if (loggedTenantCode) {
        const tenantData = await getTenant({ code: loggedTenantCode });
        if (tenantData) setTenantInfo(tenantData);
      }

      const permissionsRes = await apiClient.get('/tenant/permissions');
      if (permissionsRes.data?.data) setAllPermissions(permissionsRes.data.data.permissions || []);

      if (isSuperAdmin) {
        const tenantsData = await listTenants();
        setTenantsList(tenantsData);
      }
    } catch (err: any) {
      setError('Could not fetch workspace parameters. Check API connection.');
    } finally {
      setLoading(false);
      setTenantsLoading(false);
    }
  }, [getTenant, isSuperAdmin, listTenants, loggedTenantCode]);

  const fetchUsersData = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = { page: currentPage, limit: pageSize, search: searchVal };
      if (columnFilters.name) params.name = columnFilters.name;
      if (columnFilters.email) params.email = columnFilters.email;
      if (columnFilters.phone) params.phone = columnFilters.phone;
      if (columnFilters.employee_id) params.employee_id = columnFilters.employee_id;
      if (columnFilters.status) params.status = columnFilters.status;
      if (columnFilters.created_by) params.created_by = columnFilters.created_by;
      if (sortConfig) {
        params.sort_by = sortConfig.key;
        params.sort_order = sortConfig.direction;
      }

      const list = await fetchTenantUsers(params);
      setUsers(
        list.map((u: any) => ({
          id: u.id,
          name: u.name,
          email: u.email,
          phone: u.phone,
          employee_id: u.employee_id,
          timezone: u.timezone,
          role_ids: u.roles ? u.roles.map((r: any) => r.id) : [],
          status: u.is_active ? 'active' : 'inactive',
          created_at: u.created_at,
          created_by: u.created_by,
        }))
      );
    } catch (err: any) {
      setError('Failed to fetch user directory.');
    } finally {
      setLoading(false);
    }
  }, [columnFilters, currentPage, fetchTenantUsers, pageSize, searchVal, sortConfig]);

  useEffect(() => {
    fetchStaticData();
  }, [fetchStaticData]);

  useEffect(() => {
    fetchUsersData();
  }, [fetchUsersData]);

  useRefreshOnVisible(() => {
    fetchStaticData();
    fetchUsersData();
  });

  const setWorkspaceField = useCallback(
    <K extends keyof WorkspaceFormValues>(key: K, value: WorkspaceFormValues[K]) => {
      setWorkspaceForm((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const handleUpdateTenant = async () => {
    if (!tenantInfo) return;
    setLoading(true);
    try {
      const updated = await updateTenant(tenantInfo.id, {
        name: workspaceForm.name,
        phone: workspaceForm.phone,
        email: workspaceForm.email,
        app_name: workspaceForm.app_name,
        logo_url: workspaceForm.logo_url,
        favicon_url: workspaceForm.favicon_url,
        staff_app_name: workspaceForm.staff_app_name,
        staff_logo_url: workspaceForm.staff_logo_url,
        customer_app_name: workspaceForm.customer_app_name,
        customer_logo_url: workspaceForm.customer_logo_url,
      });
      if (updated) {
        setTenantInfo(updated);
        showToast('Workspace settings updated', 'success');
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to update tenant details.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleUploadLogo = async (file: File, target: 'staff' | 'customer') => {
    if (target === 'staff') setStaffLogoUploading(true);
    else setCustomerLogoUploading(true);
    try {
      const url = await uploadMedia(file, 'branding');
      setWorkspaceField(target === 'staff' ? 'staff_logo_url' : 'customer_logo_url', url);
      showToast('Logo uploaded successfully', 'success');
    } catch {
      showToast('Failed to upload logo.', 'error');
    } finally {
      if (target === 'staff') setStaffLogoUploading(false);
      else setCustomerLogoUploading(false);
    }
  };

  const updateTenantUser = async (userId: string, payload: Record<string, unknown>) => {
    const res = await apiClient.put(`/tenant/users/${userId}`, payload);
    return res.data.data;
  };

  const handleSaveUser = async (userPayload: any) => {
    setLoading(true);
    try {
      if (editingUser) {
        const updated = await updateTenantUser(editingUser.id, userPayload);
        setUsers((prev) =>
          prev.map((u) =>
            u.id === editingUser.id
              ? {
                  ...u,
                  name: updated.name,
                  email: updated.email,
                  phone: updated.phone,
                  employee_id: updated.employee_id,
                  timezone: updated.timezone,
                  role_ids: updated.roles ? updated.roles.map((r: any) => r.id) : [],
                }
              : u
          )
        );
      } else {
        const res = await apiClient.post('/tenant/users', userPayload);
        const created = res.data.data;
        setUsers((prev) => [
          ...prev,
          {
            id: created.id || `usr_${created.email || created.phone || Date.now()}`,
            name: created.name,
            email: created.email,
            phone: created.phone,
            employee_id: created.employee_id || '',
            timezone: created.timezone || 'UTC',
            role_ids: created.roles ? created.roles.map((r: any) => r.id) : [],
            status: 'active',
          },
        ]);
      }
      setUserModalOpen(false);
      setEditingUser(null);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save user profile.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveRole = async (rolePayload: any) => {
    setLoading(true);
    try {
      if (editingRole) {
        const res = await apiClient.put(`/tenant/roles/${editingRole.id}`, rolePayload);
        const updated = res.data.data;
        setRoles((prev) =>
          prev.map((r) =>
            r.id === editingRole.id ? { ...r, name: updated.name, permissions: updated.permissions || [] } : r
          )
        );
      } else {
        const res = await apiClient.post('/tenant/roles', rolePayload);
        const created = res.data.data;
        setRoles((prev) => [
          ...prev,
          {
            id: created.id || `role_${created.name || Date.now()}`,
            name: created.name,
            permissions: created.permissions || [],
            is_system_defined: false,
          },
        ]);
      }
      setRoleModalOpen(false);
      setEditingRole(null);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save role definition.');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleUserStatus = async (userId: string) => {
    const user = users.find((u) => u.id === userId);
    if (!user) return;
    const newStatus = user.status === 'active' ? 'inactive' : 'active';
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, status: newStatus } : u)));
    try {
      await updateTenantUser(userId, {
        name: user.name,
        email: user.email,
        phone: user.phone,
        employee_id: user.employee_id,
        timezone: user.timezone || 'UTC',
        role_ids: user.role_ids,
        is_active: newStatus === 'active',
        is_all_subscriptions: true,
      });
    } catch {
      setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, status: user.status } : u)));
    }
  };

  const handleShortcutChange = useCallback((key: string, combo: string) => {
    setShortcuts((prev) => ({ ...prev, [key]: combo }));
  }, []);

  const handleResetShortcuts = useCallback(() => {
    setShortcuts(DEFAULT_SHORTCUTS);
    localStorage.setItem('erp_keyboard_shortcuts', JSON.stringify(DEFAULT_SHORTCUTS));
    showToast('Shortcuts reset to defaults.', 'success');
  }, [showToast]);

  const handleSaveShortcuts = useCallback(() => {
    localStorage.setItem('erp_keyboard_shortcuts', JSON.stringify(shortcuts));
    showToast('Shortcuts saved successfully.', 'success');
  }, [shortcuts, showToast]);

  const handleRefresh = () => {
    fetchStaticData();
    fetchUsersData();
  };

  return {
    activeTab,
    setActiveTab,
    users,
    roles,
    tenantInfo,
    tenantsList,
    tenantsLoading,
    isSuperAdmin,
    allPermissions,
    loading,
    error,
    userModalOpen,
    setUserModalOpen,
    editingUser,
    setEditingUser,
    roleModalOpen,
    setRoleModalOpen,
    editingRole,
    setEditingRole,
    onSaveUser: handleSaveUser,
    onSaveRole: handleSaveRole,
    onToggleUserStatus: handleToggleUserStatus,
    onUpdateTenant: handleUpdateTenant,
    onRefresh: handleRefresh,
    searchVal,
    setSearchVal,
    pageSize,
    setPageSize,
    currentPage,
    setCurrentPage,
    columnFilters,
    setColumnFilters,
    sortConfig,
    setSortConfig,
    workspaceForm,
    setWorkspaceField,
    staffLogoUploading,
    customerLogoUploading,
    onUploadLogo: handleUploadLogo,
    shortcuts,
    onShortcutChange: handleShortcutChange,
    onResetShortcuts: handleResetShortcuts,
    onSaveShortcuts: handleSaveShortcuts,
    activeKebabUserId,
    setActiveKebabUserId,
    activeKebabRoleId,
    setActiveKebabRoleId,
  };
}
