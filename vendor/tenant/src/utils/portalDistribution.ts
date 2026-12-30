import type { ClientPlatform } from '@geeksman/core-ui';
import type { PortalCode, TenantPortalRecord } from '../types/portal';

export interface PortalDistributionSettings {
  web_url?: string;
  android_package_id?: string;
  android_store_url?: string;
  ms_store_app_id?: string;
  ms_store_url?: string;
  ios_app_id?: string;
  ios_store_url?: string;
  macos_download_url?: string;
  linux_download_url?: string;
}

export interface ResolvedPortalDistribution {
  webUrl: string;
  androidPackageId: string;
  androidStoreUrl: string;
  msStoreAppId: string;
  msStoreUrl: string;
  iosAppId: string;
  iosStoreUrl: string;
  macosDownloadUrl: string;
  linuxDownloadUrl: string;
  nativeDownloadUrls: Partial<Record<Exclude<ClientPlatform, 'unknown'>, string>>;
}

const PORTAL_DEFAULT_PATH: Record<string, string> = {
  customer: '/',
  samwad: '/samwad',
  pos: '/pos',
  supplier: '/supplier',
  supplier_marketplace: '/marketplace',
};

export function getDefaultPortalWebUrl(portalCode: PortalCode, tenantCode?: string): string {
  const code = String(portalCode || 'customer').toLowerCase();
  const cleanTenant = String(tenantCode || '').trim().toLowerCase();
  const suffix = PORTAL_DEFAULT_PATH[code] || '/';
  if (cleanTenant && cleanTenant !== 'platform' && cleanTenant !== 'default') {
    const base = `https://${cleanTenant}.business.geeksman.co.in`;
    return suffix === '/' ? base : `${base}${suffix}`;
  }
  if (code === 'samwad') return 'https://samwad.geeksman.co.in';
  if (code === 'pos') return 'https://pos.geeksman.co.in';
  if (code === 'supplier') return 'https://supplier.geeksman.co.in';
  if (code === 'supplier_marketplace') return 'https://marketplace.geeksman.co.in';
  return 'https://customer.geeksman.co.in';
}

export function resolvePortalDistribution(
  portal: { portal_code?: string; tenant_code?: string; settings?: Record<string, any> } | null | undefined,
  fallbackTenantCode?: string
): ResolvedPortalDistribution {
  const settings = (portal?.settings || {}) as Record<string, any>;
  const dist = (settings.distribution || {}) as PortalDistributionSettings;
  const tenantCode = portal?.tenant_code || fallbackTenantCode;
  const portalCode = portal?.portal_code || 'customer';

  const webUrl = String(dist.web_url || '').trim() || getDefaultPortalWebUrl(portalCode, tenantCode);
  const androidPackageId = String(dist.android_package_id || '').trim();
  const androidStoreUrl =
    String(dist.android_store_url || '').trim() ||
    (androidPackageId ? `https://play.google.com/store/apps/details?id=${encodeURIComponent(androidPackageId)}` : '');
  const msStoreAppId = String(dist.ms_store_app_id || '').trim();
  const msStoreUrl =
    String(dist.ms_store_url || '').trim() ||
    (msStoreAppId ? `https://apps.microsoft.com/detail/${encodeURIComponent(msStoreAppId)}` : '');
  const iosAppId = String(dist.ios_app_id || '').trim();
  const iosStoreUrl =
    String(dist.ios_store_url || '').trim() ||
    (iosAppId ? `https://apps.apple.com/app/id${encodeURIComponent(iosAppId.replace(/^id/i, ''))}` : '');
  const macosDownloadUrl = String(dist.macos_download_url || '').trim();
  const linuxDownloadUrl = String(dist.linux_download_url || '').trim();

  const nativeDownloadUrls: Partial<Record<Exclude<ClientPlatform, 'unknown'>, string>> = {};
  if (androidStoreUrl) nativeDownloadUrls.android = androidStoreUrl;
  if (msStoreUrl) nativeDownloadUrls.windows = msStoreUrl;
  if (iosStoreUrl) nativeDownloadUrls.ios = iosStoreUrl;
  if (macosDownloadUrl) nativeDownloadUrls.macos = macosDownloadUrl;
  if (linuxDownloadUrl) nativeDownloadUrls.linux = linuxDownloadUrl;

  return {
    webUrl,
    androidPackageId,
    androidStoreUrl,
    msStoreAppId,
    msStoreUrl,
    iosAppId,
    iosStoreUrl,
    macosDownloadUrl,
    linuxDownloadUrl,
    nativeDownloadUrls,
  };
}
