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

/**
 * Resolves platform setup status and tenant workspace metadata on app startup.
 * Skips /tenant/workspace lookup for the generic "business" workspace-selector portal.
 */
export const useTenantWorkspaceInit = ({
  apiBaseUrl,
  tenantCode,
}: UseTenantWorkspaceInitOptions): UseTenantWorkspaceInitResult => {
  const [checkingSetup, setCheckingSetup] = useState(true);
  const [isSetup, setIsSetup] = useState(true);
  const [workspaceExists, setWorkspaceExists] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const initSystem = async () => {
      const startTime = Date.now();
      try {
        const ws = tenantCode;
        if (localStorage.getItem('current_tenant_code') && localStorage.getItem('current_tenant_code') !== ws) {
          localStorage.removeItem('token');
          localStorage.removeItem('user_email');
          localStorage.removeItem('user_id');
          localStorage.removeItem('user_name');
        }
        if (!isBusinessWorkspace(ws)) {
          localStorage.setItem('tenant_code', ws);
          localStorage.setItem('workspace_code', ws);
        }

        const setupData = await fetchTenantSetupStatus();
        const setupStatus = Boolean(setupData?.is_setup);
        if (cancelled) return;
        setIsSetup(setupStatus);

        if (!setupStatus) {
          if (ws === 'platform' || ws === '') {
            setWorkspaceExists(true);
          } else {
            setWorkspaceExists(false);
          }
        } else if (isBusinessWorkspace(ws)) {
          // Generic workspace-selector portal (e.g. business.admin.geeksman.co.in):
          // Do not query /tenant/workspace?workspace=business (intentionally 404).
          setWorkspaceExists(true);
        } else {
          const workspaceResponse = await apiClient.get(`/tenant/workspace?workspace=${ws}`);
          const tenantData = workspaceResponse.data?.data;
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
        const elapsed = Date.now() - startTime;
        const minDuration = 1000;
        if (elapsed < minDuration) {
          await new Promise((resolve) => setTimeout(resolve, minDuration - elapsed));
        }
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

