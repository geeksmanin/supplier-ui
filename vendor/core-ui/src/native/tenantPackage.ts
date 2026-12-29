import { getAppConfig } from '../config';
import { getCapacitor, isNativePlatform, waitForCapacitor } from './platform';

/**
 * Extracts a locked tenant code from a white-labelled native Android/iOS package ID
 * (e.g. `com.geeksmanos.synchx.customer` -> `synchx`) and applies it to AppConfig
 * before `resolveTenantCodeFromServer()` runs, preserving tenant locking across OTA updates.
 */
export const applyNativePackageTenantLock = async (): Promise<string | null> => {
  if (typeof window === 'undefined' || !isNativePlatform()) return null;

  const config = getAppConfig();
  if (config.lockTenant && config.defaultTenant && config.defaultTenant !== 'platform' && config.defaultTenant !== 'business') {
    return config.defaultTenant.trim().toLowerCase();
  }

  try {
    await waitForCapacitor(1500);
    const cap = getCapacitor();
    const AppPlugin =
      cap?.Plugins?.App ||
      (typeof cap?.registerPlugin === 'function' ? cap.registerPlugin('App') : null) ||
      (window as any).App;
    if (!AppPlugin || typeof AppPlugin.getInfo !== 'function') return null;

    const info = await AppPlugin.getInfo();
    const pkgId = String(info?.id || '').trim().toLowerCase();
    const match = pkgId.match(/^com\.(?:geeksmanos|geeksman)\.([a-z0-9-]+)\.(?:customer|staff|erp|pos)$/);
    if (match?.[1] && match[1] !== 'platform' && match[1] !== 'business') {
      const tenant = match[1];
      config.defaultTenant = tenant;
      config.lockTenant = true;
      config.resolveTenantFromUrl = false;
      return tenant;
    }
  } catch {
    // Ignore native bridge errors and fall back to web resolution
  }
  return null;
};
