import { useEffect, useState } from 'react';
import { apiClient, isBusinessWorkspace } from '@geeksman/core-ui';

export interface UseTenantWorkspaceInitOptions {
  apiBaseUrl: string;
  tenantCode: string;
}

export interface UseTenantWorkspaceInitResult {
  checkingSetup: boolean;
  isSetup: boolean;
  setIsSetup: (value: boolean) => void;
  workspaceExists: boolean;
}

/**
 * Fetches platform setup status and version metadata from the backend.
 */
export const fetchTenantSetupStatus = async (): Promise<{ is_setup?: boolean; app_version?: string } | undefined> => {
  const setupResponse = await apiClient.get('/tenant/setup-status');
  return setupResponse.data?.data;
};

const hasCachedWorkspaceInit = (tenantCode: string): boolean => {
  if (typeof window === 'undefined') return false;
  if (localStorage.getItem('tenant_setup_complete') !== 'true') return false;
  if (isBusinessWorkspace(tenantCode)) return true;
  const current = localStorage.getItem('current_tenant_code');
  return Boolean(current && current === tenantCode);
};

/**
 * Resolves platform setup status and tenant workspace metadata on app startup.
 * Skips /tenant/workspace lookup for the generic "business" workspace-selector portal.
 */
export const useTenantWorkspaceInit = ({
  apiBaseUrl,
  tenantCode,
}: UseTenantWorkspaceInitOptions): UseTenantWorkspaceInitResult => {
  const [checkingSetup, setCheckingSetup] = useState(() => !hasCachedWorkspaceInit(tenantCode));
  const [isSetup, setIsSetup] = useState(true);
  const [workspaceExists, setWorkspaceExists] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const initSystem = async () => {
      try {
        const ws = tenantCode;
        const currentTenant = localStorage.getItem('current_tenant_code');
        if (!isBusinessWorkspace(ws) && currentTenant && currentTenant !== ws) {
          localStorage.removeItem('token');
          localStorage.removeItem('user_email');
          localStorage.removeItem('user_id');
          localStorage.removeItem('user_name');
        }
        if (!isBusinessWorkspace(ws)) {
          localStorage.setItem('tenant_code', ws);
          localStorage.setItem('workspace_code', ws);
        }

        const shouldFetchWorkspace = !isBusinessWorkspace(ws);
        const [setupData, workspaceResponse] = await Promise.all([
          fetchTenantSetupStatus(),
          shouldFetchWorkspace
            ? apiClient.get(`/tenant/workspace?workspace=${ws}`).catch((err) => {
                if (err?.response?.status === 404) return null;
                throw err;
              })
            : Promise.resolve(null),
        ]);

        const setupStatus = Boolean(setupData?.is_setup);
        if (cancelled) return;
        setIsSetup(setupStatus);
        if (setupStatus) {
          localStorage.setItem('tenant_setup_complete', 'true');
        } else {
          localStorage.removeItem('tenant_setup_complete');
        }

        if (!setupStatus) {
          if (ws === 'platform' || ws === '') {
            setWorkspaceExists(true);
          } else {
            setWorkspaceExists(false);
          }
        } else if (!shouldFetchWorkspace) {
          // Generic workspace-selector portal (e.g. business.admin.geeksman.co.in):
          // Do not query /tenant/workspace?workspace=business (intentionally 404).
          setWorkspaceExists(true);
        } else {
          const tenantData = workspaceResponse?.data?.data;
          if (cancelled) return;
          if (tenantData) {
            localStorage.setItem('current_tenant_code', tenantData.code || tenantData.tenant_code || '');
            (window as any).currentTenantConfig = tenantData;

            const displayTitle = tenantData.app_name || tenantData.name || 'Geeksman OS';
            document.title = displayTitle;

            const faviconLink = document.querySelector("link[rel*='icon']") as HTMLLinkElement;
            if (faviconLink) {
              faviconLink.href = tenantData.favicon_url || '/favicon.png';
            }

            const isNativeShell =
              typeof window !== 'undefined' &&
              Boolean((window as any).Capacitor?.isNativePlatform?.() || (window as any).__TAURI__ || (window as any).__WAILS__);
            if (!isNativeShell) {
              const manifestBase = apiBaseUrl.endsWith('/api/v1') ? apiBaseUrl : `${apiBaseUrl.replace(/\/$/, '')}/api/v1`;
              const manifestApiUrl = `${manifestBase}/tenant/manifest${ws !== 'platform' && ws !== '' ? `?workspace=${ws}` : ''}`;
              let manifestLink = document.querySelector('link[rel="manifest"]');
              if (!manifestLink) {
                manifestLink = document.createElement('link');
                manifestLink.setAttribute('rel', 'manifest');
                document.head.appendChild(manifestLink);
              }
              manifestLink.setAttribute('href', manifestApiUrl);
              manifestLink.setAttribute('crossorigin', 'use-credentials');
            }

            setWorkspaceExists(true);
          } else {
            setWorkspaceExists(false);
          }
        }
      } catch (err) {
        console.error('System initialization failed', err);
        if (!cancelled) {
          setWorkspaceExists(false);
        }
      } finally {
        if (!cancelled) {
          setCheckingSetup(false);
        }
      }
    };

    initSystem();
    return () => {
      cancelled = true;
    };
  }, [apiBaseUrl, isSetup, tenantCode]);

  return { checkingSetup, isSetup, setIsSetup, workspaceExists };
};

