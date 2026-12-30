import React from 'react';
import {
  UIRegistry,
  Dashboard3DIcon,
  Settings3DIcon,
  Tenant3DIcon,
  Branch3DIcon,
  Portals3DIcon,
  getCurrentUser,
  apiClient,
} from '@geeksman/core-ui';
import { fetchTenantRoles, fetchTenantUsersList } from './hooks/useDashboardData';
import { checkTenantUpdatesApi } from './hooks/useTenantProfileUpdates';

const lazyComp = (loader: () => Promise<Record<string, any>>, name: string) =>
  React.lazy(() => loader().catch(() => loader()).then((m) => ({ default: m[name] as React.ComponentType<any> })));

const Dashboard = lazyComp(() => import('./components/Dashboard/Dashboard'), 'Dashboard');
const TenantSetup = lazyComp(() => import('./components/TenantSetup/TenantSetup'), 'TenantSetup');
const Profile = lazyComp(() => import('./components/Profile/Profile'), 'Profile');
const ExportsHistory = lazyComp(() => import('./components/Exports/ExportsHistory'), 'ExportsHistory');
const BranchesList = lazyComp(() => import('./components/BranchSetup/BranchesList'), 'BranchesList');
const BranchFormPage = lazyComp(() => import('./components/BranchSetup/BranchFormPage'), 'BranchFormPage');
const PortalManagement = lazyComp(() => import('./components/PortalManagement/PortalManagement'), 'PortalManagement');
const TenantsList = lazyComp(() => import('./components/Tenants/TenantsList'), 'TenantsList');
const TenantSettings = lazyComp(() => import('./components/Tenants/TenantSettings'), 'TenantSettings');

export const isPlatformScope = (): boolean => {
  if (typeof window === 'undefined') return false;
  const winCfg = (window as any).currentTenantConfig;
  if (winCfg && typeof winCfg.is_platform === 'boolean') {
    return winCfg.is_platform;
  }
  const flag = localStorage.getItem('tenant_is_platform');
  if (flag === 'true') return true;
  if (flag === 'false') return false;
  const tenantCode =
    localStorage.getItem('tenant_code') ||
    localStorage.getItem('current_tenant_code') ||
    getCurrentUser()?.tenantCode ||
    '';
  return tenantCode === 'platform';
};

export const isPlatformAdminUser = (): boolean => {
  if (!isPlatformScope()) return false;
  const token = localStorage.getItem('token') || '';
  if (!token) return false;
  const user = getCurrentUser();
  const roles = Array.isArray(user?.roles) ? user.roles : [];
  return roles.includes('admin') || roles.includes('platform-admin');
};

const PLATFORM_TENANT_ROUTES = [
  '/tenants',
  '/tenants/new',
  '/tenants/settings',
  '/tenants/:tenantId/settings',
  '/tenant-setup',
  '/settings/tenants',
];

const PLATFORM_TENANT_NAV_IDS = [
  'tenants-main',
  'tenants-list',
  'tenants-settings',
  'tenant-onboarding',
  'tenant-management',
];

const PLATFORM_TENANT_SEARCH_IDS = [
  'search-tenants-list',
  'search-tenant-onboarding',
  'search-tenant-settings',
  'search-tenant-management',
];

let platformListenersBound = false;
let onboardingEnabledState = true;

export function syncPlatformTenantsRegistration(enableTenantOnboarding: boolean = onboardingEnabledState) {
  onboardingEnabledState = enableTenantOnboarding;

  if (!enableTenantOnboarding || !isPlatformScope()) {
    PLATFORM_TENANT_ROUTES.forEach((p) => UIRegistry.unregisterRoute(p));
    PLATFORM_TENANT_NAV_IDS.forEach((id) => UIRegistry.unregisterNavItem(id));
    PLATFORM_TENANT_SEARCH_IDS.forEach((id) => UIRegistry.unregisterSearchItem(id));
    return;
  }

  // Clean up legacy nav/search IDs if present
  UIRegistry.unregisterNavItem('tenant-onboarding');
  UIRegistry.unregisterNavItem('tenant-management');
  UIRegistry.unregisterSearchItem('search-tenant-management');

  // 1. Register Tenants App Routes (only when tenant is platform)
  UIRegistry.registerRoute({
    path: '/tenants',
    element: React.createElement(TenantsList),
    isProtected: true,
    title: 'Tenants',
  });

  UIRegistry.registerRoute({
    path: '/tenants/new',
    element: React.createElement(TenantSetup),
    isProtected: true,
    title: 'Onboard Tenant',
  });

  UIRegistry.registerRoute({
    path: '/tenant-setup',
    element: React.createElement(TenantSetup),
    isProtected: true,
    title: 'Onboard Tenant',
  });

  UIRegistry.registerRoute({
    path: '/tenants/settings',
    element: React.createElement(TenantSettings),
    isProtected: true,
    title: 'Tenant Settings',
  });

  UIRegistry.registerRoute({
    path: '/tenants/:tenantId/settings',
    element: React.createElement(TenantSettings),
    isProtected: true,
    title: 'Tenant Settings',
  });

  UIRegistry.registerRoute({
    path: '/settings/tenants',
    element: React.createElement(TenantsList),
    isProtected: true,
    title: 'Tenants',
  });

  // 2. Register Main Launcher App Icon ("Tenants")
  UIRegistry.registerNavItem({
    id: 'tenants-main',
    label: 'Tenants',
    path: '/tenants',
    icon: React.createElement(Tenant3DIcon),
    section: 'main',
    bgGradient: 'transparent',
    sublabel: 'Tenants & Settings',
    iconColor: '#ffffff',
    visible: isPlatformAdminUser,
  });

  // 3. Register Extended Sub-Navigation inside the Tenants App
  UIRegistry.registerNavItem({
    id: 'tenants-list',
    label: 'Tenants',
    path: '/tenants',
    icon: React.createElement('svg', {
      width: '16',
      height: '16',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: '2',
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
    },
      React.createElement('rect', { x: '2', y: '3', width: '20', height: '14', rx: '2', ry: '2' }),
      React.createElement('line', { x1: '2', y1: '10', x2: '22', y2: '10' })
    ),
    section: 'extended',
    parentId: 'tenants-main',
    visible: isPlatformAdminUser,
  });

  UIRegistry.registerNavItem({
    id: 'tenants-settings',
    label: 'Tenant Settings',
    path: '/tenants/settings',
    icon: React.createElement('svg', {
      width: '16',
      height: '16',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: '2',
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
    },
      React.createElement('circle', { cx: '12', cy: '12', r: '3' }),
      React.createElement('path', {
        d: 'M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z',
      })
    ),
    section: 'extended',
    parentId: 'tenants-main',
    visible: isPlatformAdminUser,
  });

  // 4. Register Global Search Items
  UIRegistry.registerSearchItem({
    id: 'search-tenants-list',
    title: 'Tenants',
    description: 'View and manage registered workspaces and tenants',
    category: 'Platform',
    keywords: ['tenants', 'workspaces', 'super admin', 'list tenants'],
    action: (navigate) => navigate('/tenants'),
    visible: isPlatformAdminUser,
  });

  UIRegistry.registerSearchItem({
    id: 'search-tenant-onboarding',
    title: '+ Onboard Tenant',
    description: 'Register and initialize a new isolated tenant workspace',
    category: 'Actions',
    keywords: ['onboard', 'register', 'tenant', 'setup', 'new tenant', 'create tenant'],
    action: (navigate) => navigate('/tenants/new'),
    visible: isPlatformAdminUser,
  });

  UIRegistry.registerSearchItem({
    id: 'search-tenant-settings',
    title: 'Tenant Settings',
    description: 'Configure tenant details, white-label branding, custom domains, and status',
    category: 'Platform',
    keywords: ['tenant settings', 'branding', 'custom domains', 'suspend tenant'],
    action: (navigate) => navigate('/tenants/settings'),
    visible: isPlatformAdminUser,
  });
}

export function registerTenantModule(options?: {
  enableTenantOnboarding?: boolean;
  enableFullTenantSettings?: boolean;
  enableBranches?: boolean;
}) {
  const enableTenantOnboarding = options?.enableTenantOnboarding ?? true;
  const enableFullTenantSettings = options?.enableFullTenantSettings ?? true;
  const enableBranches = options?.enableBranches ?? false;

  UIRegistry.registerCoreDataBridge({
    fetchUsers: fetchTenantUsersList,
    fetchRoles: fetchTenantRoles,
    fetchMyPermissions: async () => {
      const res = await apiClient.get('/tenant/users/me/permissions');
      const permsList = res.data?.data?.permissions || [];
      return permsList.map((p: any) => p.key);
    },
    checkTenantUpdates: checkTenantUpdatesApi,
  });

  // 1. Register main routes
  UIRegistry.registerRoute({
    path: '/dashboard',
    element: React.createElement(Dashboard, { tab: 'dashboard' }),
    isProtected: true,
  });

  UIRegistry.registerRoute({
    path: '/settings/profile',
    element: React.createElement(Profile),
    isProtected: true,
  });

  if (enableFullTenantSettings) {
    UIRegistry.registerRoute({
      path: '/settings/workspace',
      element: React.createElement(Dashboard, { tab: 'tenant' }),
      isProtected: true,
    });

    UIRegistry.registerRoute({
      path: '/settings/users',
      element: React.createElement(Dashboard, { tab: 'users' }),
      isProtected: true,
    });

    UIRegistry.registerRoute({
      path: '/settings/roles',
      element: React.createElement(Dashboard, { tab: 'roles' }),
      isProtected: true,
    });

    UIRegistry.registerRoute({
      path: '/settings/shortcuts',
      element: React.createElement(Dashboard, { tab: 'shortcuts' }),
      isProtected: true,
    });

    UIRegistry.registerRoute({
      path: '/settings/exports',
      element: React.createElement(ExportsHistory),
      isProtected: true,
    });

    UIRegistry.registerRoute({
      path: '/apps',
      element: React.createElement(PortalManagement),
      isProtected: true,
    });

    UIRegistry.registerRoute({
      path: '/apps/:portalCode',
      element: React.createElement(PortalManagement),
      isProtected: true,
    });

    UIRegistry.registerRoute({
      path: '/settings/portals',
      element: React.createElement(PortalManagement),
      isProtected: true,
    });

    UIRegistry.registerRoute({
      path: '/settings/portals/:portalCode',
      element: React.createElement(PortalManagement),
      isProtected: true,
    });
  }

  // 2. Register Navigation Items
  UIRegistry.registerNavItem({
    id: 'tenant-dashboard',
    label: 'Dashboard',
    path: '/dashboard',
    icon: React.createElement(Dashboard3DIcon),
    section: 'main',
    bgGradient: 'transparent',
    iconColor: '#ffffff',
  });

  UIRegistry.registerNavItem({
    id: 'tenant-settings',
    label: 'Settings',
    path: enableFullTenantSettings ? '/settings/workspace' : '/settings/profile',
    icon: React.createElement(Settings3DIcon),
    section: 'main',
    bgGradient: 'transparent',
    sublabel: 'System Config',
    iconColor: '#ffffff',
  });

  if (enableFullTenantSettings) {
    UIRegistry.registerNavItem({
      id: 'tenant-workspace-config',
      label: 'Workspace Details',
      path: '/settings/workspace',
      icon: React.createElement('svg', {
        width: '16',
        height: '16',
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: '2',
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      },
        React.createElement('rect', { x: '4', y: '2', width: '16', height: '20', rx: '2', ry: '2' }),
        React.createElement('line', { x1: '9', y1: '22', x2: '9', y2: '16' }),
        React.createElement('line', { x1: '15', y1: '22', x2: '15', y2: '16' }),
        React.createElement('line', { x1: '9', y1: '16', x2: '15', y2: '16' }),
        React.createElement('path', { d: 'M8 6h.01' }),
        React.createElement('path', { d: 'M16 6h.01' }),
        React.createElement('path', { d: 'M8 10h.01' }),
        React.createElement('path', { d: 'M16 10h.01' })
      ),
      section: 'extended',
      parentId: 'tenant-settings',
    });

    UIRegistry.registerNavItem({
      id: 'tenant-users-config',
      label: 'User Settings',
      path: '/settings/users',
      icon: React.createElement('svg', {
        width: '16',
        height: '16',
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: '2',
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      },
        React.createElement('path', { d: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2' }),
        React.createElement('circle', { cx: '9', cy: '7', r: '4' }),
        React.createElement('path', { d: 'M23 21v-2a4 4 0 0 0-3-3.87' }),
        React.createElement('path', { d: 'M16 3.13a4 4 0 0 1 0 7.75' })
      ),
      section: 'extended',
      parentId: 'tenant-settings',
    });

    UIRegistry.registerNavItem({
      id: 'tenant-roles-config',
      label: 'Role Settings',
      path: '/settings/roles',
      icon: React.createElement('svg', {
        width: '16',
        height: '16',
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: '2',
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      },
        React.createElement('path', { d: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z' })
      ),
      section: 'extended',
      parentId: 'tenant-settings',
    });

    UIRegistry.registerNavItem({
      id: 'tenant-shortcuts-config',
      label: 'Keyboard Shortcuts',
      path: '/settings/shortcuts',
      icon: React.createElement('svg', {
        width: '16',
        height: '16',
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: '2',
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      },
        React.createElement('rect', { x: '2', y: '4', width: '20', height: '16', rx: '2', ry: '2' }),
        React.createElement('line', { x1: '6', y1: '8', x2: '6', y2: '8' }),
        React.createElement('line', { x1: '10', y1: '8', x2: '10', y2: '8' }),
        React.createElement('line', { x1: '14', y1: '8', x2: '14', y2: '8' }),
        React.createElement('line', { x1: '18', y1: '8', x2: '18', y2: '8' }),
        React.createElement('line', { x1: '6', y1: '12', x2: '6', y2: '12' }),
        React.createElement('line', { x1: '10', y1: '12', x2: '10', y2: '12' }),
        React.createElement('line', { x1: '14', y1: '12', x2: '14', y2: '12' }),
        React.createElement('line', { x1: '18', y1: '12', x2: '18', y2: '12' }),
        React.createElement('line', { x1: '7', y1: '16', x2: '17', y2: '16' })
      ),
      section: 'extended',
      parentId: 'tenant-settings',
    });

    UIRegistry.registerNavItem({
      id: 'tenant-exports-config',
      label: 'Exports History',
      path: '/settings/exports',
      icon: React.createElement('svg', {
        width: '16',
        height: '16',
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: '2',
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      },
        React.createElement('path', { d: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4' }),
        React.createElement('polyline', { points: '7 10 12 15 17 10' }),
        React.createElement('line', { x1: '12', y1: '15', x2: '12', y2: '3' })
      ),
      section: 'extended',
      parentId: 'tenant-settings',
    });

    UIRegistry.registerNavItem({
      id: 'tenant-portals-config',
      label: 'Apps Management',
      path: '/settings/portals',
      icon: React.createElement(Portals3DIcon, { size: 18 }),
      section: 'extended',
      parentId: 'tenant-settings',
    });

    UIRegistry.registerNavItem({
      id: 'portals-main',
      label: 'Apps',
      path: '/apps',
      icon: React.createElement(Portals3DIcon),
      section: 'main',
      bgGradient: 'transparent',
      sublabel: 'Apps & Routing Config',
      iconColor: '#ffffff',
    });
  }

  // Only register Tenants app (Tenants + Tenant Settings + Onboard Tenant) when tenant is platform
  syncPlatformTenantsRegistration(enableTenantOnboarding);

  if (typeof window !== 'undefined' && !platformListenersBound) {
    platformListenersBound = true;
    const handleSync = () => syncPlatformTenantsRegistration(onboardingEnabledState);
    window.addEventListener('app_login_event', handleSync);
    window.addEventListener('app_tenant_resolved', handleSync);
  }

  // 3. Register Global Search Items
  if (enableFullTenantSettings) {
    UIRegistry.registerSearchItem({
      id: 'search-workspace-settings',
      title: 'Workspace Settings',
      description: 'Configure tenant name, contact email, and phone',
      category: 'Settings',
      keywords: ['tenant', 'domain', 'contact', 'email', 'profile'],
      action: (navigate) => navigate('/settings/workspace'),
    });

    UIRegistry.registerSearchItem({
      id: 'search-user-management',
      title: 'User Management',
      description: 'Create, update and assign roles to tenant users',
      category: 'Settings',
      keywords: ['users', 'employees', 'member', 'admin', 'password'],
      action: (navigate) => navigate('/settings/users'),
    });

    UIRegistry.registerSearchItem({
      id: 'search-role-management',
      title: 'Roles & Permissions',
      description: 'Configure access controls and security roles',
      category: 'Settings',
      keywords: ['roles', 'permissions', 'access', 'security', 'scopes'],
      action: (navigate) => navigate('/settings/roles'),
    });

    UIRegistry.registerSearchItem({
      id: 'search-portals-management',
      title: 'Apps Management',
      description: 'Configure default landing pages, agents, and live settings for Customer, Samwad, Supplier, and POS apps',
      category: 'Settings',
      keywords: ['app', 'apps', 'pos', 'portal', 'portals', 'customer', 'samwad', 'supplier', 'marketplace', 'landing page', 'default agent'],
      action: (navigate) => navigate('/apps'),
    });
  }

  UIRegistry.registerSearchItem({
    id: 'search-logout-action',
    title: 'Log out of Geeksman OS',
    description: 'Safely sign out of the current session',
    category: 'Actions',
    keywords: ['logout', 'signout', 'exit'],
    action: () => {
      localStorage.removeItem('token');
      localStorage.removeItem('user_email');
      localStorage.removeItem('tenant_code');
      window.location.href = '#/login';
    },
  });

  if (enableBranches) {
    registerBranchesModule();
  }
}

export function registerBranchesModule() {
  UIRegistry.registerRoute({
    path: '/settings/branches',
    element: React.createElement(BranchesList),
    isProtected: true,
  });

  UIRegistry.registerRoute({
    path: '/settings/branches/new',
    element: React.createElement(BranchFormPage),
    isProtected: true,
  });

  UIRegistry.registerRoute({
    path: '/settings/branches/:id',
    element: React.createElement(BranchFormPage),
    isProtected: true,
  });

  UIRegistry.registerRoute({
    path: '/settings/branches/:id/edit',
    element: React.createElement(BranchFormPage),
    isProtected: true,
  });

  UIRegistry.registerNavItem({
    id: 'branches-main',
    label: 'Branches',
    path: '/settings/branches',
    icon: React.createElement(Branch3DIcon),
    section: 'main',
    bgGradient: 'transparent',
    sublabel: 'Operating Branches & Depots',
    iconColor: '#ffffff',
  });

  UIRegistry.registerNavItem({
    id: 'tenant-branches-config',
    label: 'Branches',
    path: '/settings/branches',
    icon: React.createElement('svg', {
      width: '16',
      height: '16',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: '2',
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
    },
      React.createElement('path', { d: 'M6 3v12' }),
      React.createElement('circle', { cx: '18', cy: '6', r: '3' }),
      React.createElement('circle', { cx: '6', cy: '18', r: '3' }),
      React.createElement('path', { d: 'M18 9a9 9 0 0 1-9 9' })
    ),
    section: 'extended',
    parentId: 'tenant-settings',
  });

  UIRegistry.registerSearchItem({
    id: 'tenant-branches-search',
    title: 'Branches',
    description: 'Manage operating branches, head office, and business codes',
    category: 'Settings',
    keywords: ['branch', 'branches', 'head office', 'operating branch', 'business unit', 'gstin'],
    action: (navigate) => navigate('/settings/branches'),
  });

  UIRegistry.registerSearchItem({
    id: 'tenant-branches-create-search',
    title: '+ Create Branch',
    description: 'Add a new operating branch or regional office',
    category: 'Settings',
    keywords: ['new branch', 'create branch', 'add branch', 'branch setup'],
    action: (navigate) => navigate('/settings/branches/new'),
  });
}
