import { getStoredPortalConfigs } from '@geeksman/tenant';

export interface SalesPortalPolicy {
  allow_place_order: boolean;
}

export const DEFAULT_SALES_PORTAL_POLICY: SalesPortalPolicy = {
  allow_place_order: true,
};

export const ORDERS_DISABLED_MESSAGE =
  'New orders are currently not allowed. Please contact support or wait for payment gateway integration.';

export function getSalesPortalPolicy(): SalesPortalPolicy {
  const settings = (getStoredPortalConfigs()?.customer?.settings as Record<string, any> | undefined) || undefined;
  if (!settings) {
    return DEFAULT_SALES_PORTAL_POLICY;
  }

  return {
    allow_place_order:
      settings.allow_place_order !== undefined ? Boolean(settings.allow_place_order) : true,
  };
}
