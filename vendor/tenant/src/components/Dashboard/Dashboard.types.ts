import type { Role, TenantInfo, User } from './Dashboard';

export type DashboardTabKey = 'dashboard' | 'users' | 'roles' | 'tenant' | 'super_tenants' | 'shortcuts';

export interface WorkspaceFormValues {
  name: string;
  phone: string;
  email: string;
  app_name: string;
  logo_url: string;
  favicon_url: string;
  staff_app_name: string;
  staff_logo_url: string;
  customer_app_name: string;
  customer_logo_url: string;
}

export interface DashboardViewProps {
  activeTab: DashboardTabKey;
  setActiveTab: (tab: DashboardTabKey) => void;
  users: User[];
  roles: Role[];
  tenantInfo: TenantInfo | null;
  tenantsList: TenantInfo[];
  tenantsLoading: boolean;
  isSuperAdmin: boolean;
  allPermissions: Array<{ id: string; name: string; key: string }>;
  loading: boolean;
  error: string;
  userModalOpen: boolean;
  setUserModalOpen: (val: boolean) => void;
  editingUser: User | null;
  setEditingUser: (val: User | null) => void;
  roleModalOpen: boolean;
  setRoleModalOpen: (val: boolean) => void;
  editingRole: Role | null;
  setEditingRole: (val: Role | null) => void;
  onSaveUser: (payload: any) => void;
  onSaveRole: (payload: any) => void;
  onToggleUserStatus: (id: string) => void;
  onUpdateTenant: () => void;
  onRefresh: () => void;
  searchVal: string;
  setSearchVal: (val: string) => void;
  pageSize: number;
  setPageSize: (val: number) => void;
  currentPage: number;
  setCurrentPage: (val: number) => void;
  columnFilters: Record<string, string>;
  setColumnFilters: (val: Record<string, string>) => void;
  sortConfig: { key: string; direction: 'asc' | 'desc' } | null;
  setSortConfig: (val: { key: string; direction: 'asc' | 'desc' } | null) => void;
  workspaceForm: WorkspaceFormValues;
  setWorkspaceField: <K extends keyof WorkspaceFormValues>(key: K, value: WorkspaceFormValues[K]) => void;
  staffLogoUploading: boolean;
  customerLogoUploading: boolean;
  onUploadLogo: (file: File, target: 'staff' | 'customer') => void;
  shortcuts: Record<string, string>;
  onShortcutChange: (key: string, combo: string) => void;
  onResetShortcuts: () => void;
  onSaveShortcuts: () => void;
  activeKebabUserId: string | null;
  setActiveKebabUserId: (id: string | null) => void;
  activeKebabRoleId: string | null;
  setActiveKebabRoleId: (id: string | null) => void;
}
