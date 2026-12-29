import { getCurrentUser } from '@geeksman/core-ui';

export type RenewButtonMode = 'never' | 'expiring_or_expired' | 'expired_only' | 'always';

export interface MySubscriptionsPortalPolicy {
  show_buy_license: boolean;
  show_renew_plan: boolean;
  renew_button_mode: RenewButtonMode;
}

export const DEFAULT_MY_SUBSCRIPTIONS_PORTAL_POLICY: MySubscriptionsPortalPolicy = {
  show_buy_license: true,
  show_renew_plan: true,
  renew_button_mode: 'expiring_or_expired',
};

const PORTAL_CONFIG_STORAGE_PREFIX = 'portal_configs_';

/** Reads customer portal settings from localStorage using case-insensitive tenant resolution. */
function readStoredCustomerSettings(): Record<string, any> | null {
  if (typeof window === 'undefined') return null;
  try {
    const user = getCurrentUser() as Record<string, any> | null;
    const rawTenantCode = String(
      user?.tenantCode ||
        user?.tenant_code ||
        localStorage.getItem('tenant_code') ||
        localStorage.getItem('workspace_code') ||
        'platform'
    ).trim();
    if (!rawTenantCode) return null;

    const lowerKey = `${PORTAL_CONFIG_STORAGE_PREFIX}${rawTenantCode.toLowerCase()}`;
    let raw =
      localStorage.getItem(`${PORTAL_CONFIG_STORAGE_PREFIX}${rawTenantCode}`) ||
      localStorage.getItem(lowerKey);

    if (!raw) {
      for (let i = 0; i < localStorage.length; i += 1) {
        const key = localStorage.key(i);
        if (key && key.toLowerCase() === lowerKey) {
          raw = localStorage.getItem(key);
          break;
        }
      }
    }
    if (!raw) return null;

    const parsed = JSON.parse(raw);
    const settings = parsed?.customer?.settings;
    return settings && typeof settings === 'object' ? settings : null;
  } catch {
    return null;
  }
}

/** Returns Customer Portal My Subscriptions action visibility flags, defaulting to enabled. */
export function readMySubscriptionsPolicy(): MySubscriptionsPortalPolicy {
  const settings = readStoredCustomerSettings();
  if (!settings) {
    return DEFAULT_MY_SUBSCRIPTIONS_PORTAL_POLICY;
  }

  const rawMode = settings.renew_button_mode;
  const renew_button_mode: RenewButtonMode =
    rawMode === 'never' ||
    rawMode === 'expiring_or_expired' ||
    rawMode === 'expired_only' ||
    rawMode === 'always'
      ? rawMode
      : settings.show_renew_plan === false
        ? 'never'
        : 'expiring_or_expired';

  return {
    show_buy_license:
      settings.show_buy_license !== undefined ? Boolean(settings.show_buy_license) : true,
    show_renew_plan: renew_button_mode !== 'never',
    renew_button_mode,
  };
}

export function shouldShowRenewButton(
  effectiveStatus: string | null | undefined,
  mode: RenewButtonMode = 'expiring_or_expired'
): boolean {
  if (mode === 'never') return false;
  if (mode === 'always') return true;
  if (mode === 'expired_only') return effectiveStatus === 'EXPIRED';
  return effectiveStatus === 'EXPIRING' || effectiveStatus === 'EXPIRED';
}
