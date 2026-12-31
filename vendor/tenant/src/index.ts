export { Login, LoginDesktop, LoginMobile } from './components/Login/Login';
export { Dashboard as TenantDashboard } from './components/Dashboard/Dashboard';
export { TenantSetup } from './components/TenantSetup/TenantSetup';
export { TenantsList } from './components/Tenants/TenantsList';
export { TenantSettings } from './components/Tenants/TenantSettings';
export { PlatformSetup } from './components/PlatformSetup/PlatformSetup';
export { BranchesList } from './components/BranchSetup/BranchesList';
export { BranchFormPage } from './components/BranchSetup/BranchFormPage';
export { PortalManagement } from './components/PortalManagement/PortalManagement';
export {
  registerTenantModule,
  registerBranchesModule,
  syncPlatformTenantsRegistration,
  isPlatformScope,
  isPlatformAdminUser,
} from './register';
export { applyDynamicBranding, useTenantBranding, isEmbedMode } from './branding';
export type { DynamicBrandingOptions, TenantBranding } from './branding';
export { useTenantAuth, logoutTenant, logoutStaff } from './hooks/useTenantAuth';
export type { TenantLoginPayload } from './hooks/useTenantAuth';
export { useTenantApi } from './hooks/useTenantApi';
export { fetchTenantUsersList } from './hooks/useDashboardData';
export { useTenantsList } from './hooks/useTenantsList';
export { useTenantSettings } from './hooks/useTenantSettings';
export { useTenantOnboarding } from './hooks/useTenantOnboarding';
export { usePortalManagement } from './hooks/usePortalManagement';
export { useTenantWorkspaceInit } from './hooks/useTenantWorkspaceInit';
export type { UseTenantWorkspaceInitOptions, UseTenantWorkspaceInitResult } from './hooks/useTenantWorkspaceInit';
export {
  PORTAL_CONFIG_STORAGE_PREFIX,
  PORTAL_CONFIG_UPDATED_EVENT,
  getStoredPortalConfigs,
  persistPortalConfigs,
} from './utils/portalConfigStore';
export type { PortalSummaryConfig } from './utils/portalConfigStore';
export {
  PortalSettingsProvider,
  PortalPostLoginRedirect,
  usePortalSettings,
  useCustomerPortalSettings,
  resolvePortalLandingPath,
  fetchTenantResolution,
} from './hooks/usePortalSettings';
export { PortalAppInstallBanner } from './components/PortalAppInstallBanner';
export type { PortalAppInstallBannerProps } from './components/PortalAppInstallBanner';
export { getDefaultPortalWebUrl, resolvePortalDistribution } from './utils/portalDistribution';
export type { PortalDistributionSettings, ResolvedPortalDistribution } from './utils/portalDistribution';
export type { PortalSettingsProviderProps, PortalPostLoginRedirectProps } from './hooks/usePortalSettings';
export type {
  PortalCode,
  PortalLandingMode,
  PortalAgentOption,
  PortalRouteOption,
  TenantPortalRecord,
  RegisterPortalPayload,
  UpdatePortalPayload,
} from './types/portal';
export type {
  TenantRecord,
  TenantDomainRecord,
  TenantCreatePayload,
  TenantUpdatePayload,
  TenantSettingsFormData,
  TenantOnboardFormState,
} from './types/tenant';
