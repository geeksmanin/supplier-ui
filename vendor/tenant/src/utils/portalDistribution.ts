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

const PORTAL_HOST_SUBDOMAIN: Record<string, string> = {
  customer: 'customer',
  admin: 'admin',
  erp: 'admin',
  staff: 'admin',
  samwad: 'samwad',
  pos: 'pos',
  supplier: 'supplier',
  supplier_marketplace: 'marketplace',
};

const COMMON_PORTAL_STORE_DEFAULTS: Record<string, Partial<PortalDistributionSettings>> = {
  samwad: {
    android_package_id: 'com.geeksmanos.samvad',
    android_store_url: 'https://play.google.com/store/apps/details?id=com.geeksmanos.samvad',
    ms_store_app_id: '9PM6PLF2MZDR',
    ms_store_url: 'https://apps.microsoft.com/detail/9PM6PLF2MZDR',
  },
  pos: {
    android_package_id: 'com.geeksmanos.pos',
    android_store_url: 'https://play.google.com/store/apps/details?id=com.geeksmanos.pos',
  },
  admin: {
    android_package_id: 'com.geeksmanos',
    android_store_url: 'https://play.google.com/store/apps/details?id=com.geeksmanos',
  },
  erp: {
    android_package_id: 'com.geeksmanos',
    android_store_url: 'https://play.google.com/store/apps/details?id=com.geeksmanos',
  },
};

export function getDefaultPortalStoreSettings(portalCode: PortalCode): Partial<PortalDistributionSettings> {
  const code = String(portalCode || 'customer').trim().toLowerCase();
  return COMMON_PORTAL_STORE_DEFAULTS[code] || {};
}

export function getDefaultPortalWebUrl(portalCode: PortalCode, tenantCode?: string): string {
  const code = String(portalCode || 'customer').trim().toLowerCase();
  const hostKey = PORTAL_HOST_SUBDOMAIN[code] || code;
  const cleanTenant = String(tenantCode || '').trim().toLowerCase();
  const prefix =
    cleanTenant && cleanTenant !== 'platform' && cleanTenant !== 'default'
      ? cleanTenant
      : 'business';
  return `https://${prefix}.${hostKey}.geeksman.co.in`;
}

export function resolvePortalDistribution(
  portal: { portal_code?: string; tenant_code?: string; settings?: Record<string, any> } | null | undefined,
  fallbackTenantCode?: string
): ResolvedPortalDistribution {
  const settings = (portal?.settings || {}) as Record<string, any>;
  const dist = (settings.distribution || {}) as PortalDistributionSettings;
  const tenantCode = portal?.tenant_code || fallbackTenantCode;
  const portalCode = portal?.portal_code || 'customer';
  const commonDefaults = getDefaultPortalStoreSettings(portalCode);

  const webUrl = String(dist.web_url || '').trim() || getDefaultPortalWebUrl(portalCode, tenantCode);
  const androidPackageId = String(dist.android_package_id || '').trim() || commonDefaults.android_package_id || '';
  const androidStoreUrl =
    String(dist.android_store_url || '').trim() ||
    commonDefaults.android_store_url ||
    (androidPackageId ? `https://play.google.com/store/apps/details?id=${encodeURIComponent(androidPackageId)}` : '');
  const msStoreAppId = String(dist.ms_store_app_id || '').trim() || commonDefaults.ms_store_app_id || '';
  const msStoreUrl =
    String(dist.ms_store_url || '').trim() ||
    commonDefaults.ms_store_url ||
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
