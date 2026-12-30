import { useState, useEffect } from 'react';
import { getWorkspaceFromUrl, resolveTenantFromUrl, isBusinessWorkspace } from '@geeksman/core-ui';
import { fetchTenantResolution, normalizePortalDisplayName } from './hooks/usePortalSettings';

export interface DynamicBrandingOptions {
  target: 'admin' | 'staff' | 'customer';
  apiBaseUrl?: string;
}

let activeBrandingTarget: 'admin' | 'staff' | 'customer' = 'customer';

export const getActiveBrandingTarget = (): 'admin' | 'staff' | 'customer' => activeBrandingTarget;

export interface TenantBranding {
  appName: string;
  logoUrl: string;
  faviconUrl: string;
  themeColor: string;
  loading: boolean;
}

export const isEmbedMode = (): boolean => {
  if (typeof window === 'undefined') return false;
  const searchParams = new URLSearchParams(window.location.search);
  if (searchParams.get('embed') === '1' || searchParams.get('embed') === 'true') {
    return true;
  }
  const hashQuery = window.location.hash.split('?')[1];
  if (hashQuery) {
    const hashParams = new URLSearchParams(hashQuery);
    return hashParams.get('embed') === '1' || hashParams.get('embed') === 'true';
  }
  return false;
};

export const applyDynamicBranding = async (
  targetOrOptions: 'admin' | 'staff' | 'customer' | DynamicBrandingOptions = 'customer'
) => {
  if (typeof window === 'undefined') return;

  const target = typeof targetOrOptions === 'string' ? targetOrOptions : targetOrOptions.target;
  activeBrandingTarget = target;
  let backendBase = typeof targetOrOptions === 'object' && targetOrOptions.apiBaseUrl ? targetOrOptions.apiBaseUrl : '';

  if (!backendBase) {
    try {
      const globalConfig = (window as any)?.__APP_CONFIG__;
      backendBase = globalConfig?.apiBaseUrl || '';
    } catch {
      // fallback
    }
  }

  if (!backendBase) {
    backendBase = 'https://erpapi.geeksman.co.in';
  }

  let backendHost = '';
  if (backendBase.startsWith('http://') || backendBase.startsWith('https://')) {
    backendHost = backendBase.replace(/\/api\/v1\/?$/, '').replace(/\/$/, '');
  }

  const getAbsoluteLogoUrl = (url?: string) => {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
      return url;
    }
    return `${backendHost}${url.startsWith('/') ? '' : '/'}${url}`;
  };

  const host = window.location.host;
  const urlTenant = resolveTenantFromUrl();
  const isBusinessHost = (urlTenant !== null && isBusinessWorkspace(urlTenant)) || host.toLowerCase().startsWith('business.');
  const isCustomHost = !isBusinessHost && !!host && !host.includes('localhost') && !host.includes('127.0.0.1');
  const storedTenant = typeof window !== 'undefined'
    ? (localStorage.getItem('tenant_code') || localStorage.getItem('workspace_code') || getWorkspaceFromUrl())
    : getWorkspaceFromUrl();

  try {
    let info: any = null;
    const recentlyResolved =
      typeof window !== 'undefined' &&
      Boolean((window as any).__TENANT_RESOLVED_AT__) &&
      Date.now() - Number((window as any).__TENANT_RESOLVED_AT__) < 5000 &&
      Boolean(localStorage.getItem('branding_name') || localStorage.getItem('tenant_name'));
    const hasResolvedStoredTenant = !!storedTenant && !isBusinessWorkspace(storedTenant) && storedTenant !== 'platform';
    if (recentlyResolved) {
      info = {
        tenant_code: storedTenant,
        workspace: localStorage.getItem('workspace_code') || storedTenant,
        name: localStorage.getItem('branding_name') || localStorage.getItem('tenant_name') || '',
        logo_url: localStorage.getItem('branding_logo') || localStorage.getItem('tenant_logo_url') || '',
      };
    } else if (isCustomHost || hasResolvedStoredTenant) {
      try {
        info = await fetchTenantResolution(
          isCustomHost ? { host } : { code: storedTenant }
        );
      } catch {
        // Ignored if resolution fails, falls back to default assets
      }
    }
    if (info) {
      if (info.tenant_code) {
        localStorage.setItem('tenant_code', info.tenant_code);
        localStorage.setItem('workspace_code', info.workspace || info.tenant_code);
      }
      if (info.name) {
        localStorage.setItem('tenant_name', info.name);
      }
      const rawAppName = target === 'admin'
        ? (info.name || info.staff_app_name || 'Geeksman OS')
        : target === 'staff'
          ? (info.staff_app_name || 'Staff Portal')
          : (info.customer_app_name || 'Customer Portal');
      const appName = normalizePortalDisplayName(rawAppName) || rawAppName;
      const logoUrl = getAbsoluteLogoUrl(
        target === 'admin'
          ? (info.logo_url || info.staff_logo_url)
          : target === 'staff'
            ? info.staff_logo_url
            : info.customer_logo_url
      );
      const rawFavicon = info.favicon_url || (target === 'staff' ? info.staff_logo_url : info.customer_logo_url) || info.logo_url || '';
      const faviconUrl = rawFavicon ? getAbsoluteLogoUrl(rawFavicon) : '/favicon.png';
      const themeColor = info.theme_color || '';

      document.title = appName;

      // Update favicon
      let faviconLink: any =
        document.querySelector('link[rel="icon"]') || document.querySelector('link[rel="shortcut icon"]');
      if (!faviconLink) {
        faviconLink = document.createElement('link');
        faviconLink.rel = 'icon';
        document.head.appendChild(faviconLink);
      }
      faviconLink.href = faviconUrl;

      // Update apple-touch-icon for iOS
      let appleTouchIcon: any = document.querySelector('link[rel="apple-touch-icon"]');
      if (!appleTouchIcon) {
        appleTouchIcon = document.createElement('link');
        appleTouchIcon.rel = 'apple-touch-icon';
        document.head.appendChild(appleTouchIcon);
      }
      if (logoUrl) appleTouchIcon.href = logoUrl;

      // Point the manifest link at the backend dynamic manifest endpoint (web/PWA only)
      const isNativeShell =
        typeof window !== 'undefined' &&
        Boolean((window as any).Capacitor?.isNativePlatform?.() || (window as any).__TAURI__ || (window as any).__WAILS__);
      if (!isNativeShell) {
        const manifestWs = info.workspace || storedTenant || 'platform';
        const manifestBase = backendBase.endsWith('/api/v1') ? backendBase : `${backendBase}/api/v1`;
        const manifestApiUrl = `${manifestBase}/tenant/manifest?portal=${target}${
          manifestWs !== 'platform' ? `&workspace=${manifestWs}` : ''
        }`;
        let link = document.querySelector('link[rel="manifest"]');
        if (!link) {
          link = document.createElement('link');
          link.setAttribute('rel', 'manifest');
          document.head.appendChild(link);
        }
        link.setAttribute('href', manifestApiUrl);
        link.setAttribute('crossorigin', 'use-credentials');
      }

      if (logoUrl) localStorage.setItem('branding_logo', logoUrl);
      if (appName) localStorage.setItem('branding_name', appName);
      if (themeColor) localStorage.setItem('branding_theme_color', themeColor);

      window.dispatchEvent(
        new CustomEvent('tenant_branding_updated', {
          detail: { appName, logoUrl, faviconUrl, themeColor }
        })
      );
    }
  } catch (err) {
    console.warn('[TenantBranding] Failed to apply dynamic branding:', err);
  }
};

export const useTenantBranding = (
  fallbackName = 'GEEKSMAN OS',
  fallbackLogo = '/geeksman_logo.png',
  fallbackThemeColor = ''
): TenantBranding => {
  const [branding, setBranding] = useState<TenantBranding>(() => {
    const logo = (typeof window !== 'undefined' ? localStorage.getItem('branding_logo') : null) || fallbackLogo;
    const name = (typeof window !== 'undefined' ? localStorage.getItem('branding_name') : null) || fallbackName;
    const themeColor = (typeof window !== 'undefined' ? localStorage.getItem('branding_theme_color') : null) || fallbackThemeColor;
    return {
      appName: name,
      logoUrl: logo,
      faviconUrl: '/favicon.png',
      themeColor,
      loading: false,
    };
  });

  useEffect(() => {
    const handler = (e: any) => {
      if (e?.detail) {
        setBranding({
          appName: e.detail.appName || fallbackName,
          logoUrl: e.detail.logoUrl || fallbackLogo,
          faviconUrl: e.detail.faviconUrl || '/favicon.png',
          themeColor: e.detail.themeColor || fallbackThemeColor,
          loading: false,
        });
      }
    };
    window.addEventListener('tenant_branding_updated', handler);
    return () => window.removeEventListener('tenant_branding_updated', handler);
  }, [fallbackName, fallbackLogo, fallbackThemeColor]);

  return branding;
};

