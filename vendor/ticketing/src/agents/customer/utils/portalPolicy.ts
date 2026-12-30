import { getCurrentUser } from '@geeksman/core-ui';
import { CustomerPortalTicketingPolicy } from '../../../types/customerSupport';

export const DEFAULT_CUSTOMER_PORTAL_TICKETING_POLICY: CustomerPortalTicketingPolicy = {
  ticket_category_mode: 'all',
  hide_query_type_fields: false,
  auto_select_single_org_sub: false,
  show_caller_info: true,
  use_priority_and_call_type_labels: false,
};

const PORTAL_CONFIG_STORAGE_PREFIX = 'portal_configs_';

/** Reads customer portal settings from localStorage with case-insensitive tenant matching. */
export function readStoredCustomerPortalSettings(): Record<string, any> | null {
  if (typeof window === 'undefined') return null;
  try {
    const user = getCurrentUser() as Record<string, any> | null;
    const rawTenantCode = String(
      user?.tenantCode || user?.tenant_code || localStorage.getItem('tenant_code') || 'platform'
    ).trim();
    if (!rawTenantCode) return null;

    const lowerKey = `${PORTAL_CONFIG_STORAGE_PREFIX}${rawTenantCode.toLowerCase()}`;
    let raw =
      localStorage.getItem(`${PORTAL_CONFIG_STORAGE_PREFIX}${rawTenantCode}`) ||
      localStorage.getItem(lowerKey);

    if (!raw) {
      for (let i = 0; i < localStorage.length; i++) {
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

export function readCustomerPortalPolicy(): CustomerPortalTicketingPolicy {
  const settings = readStoredCustomerPortalSettings();
  if (!settings) {
    return DEFAULT_CUSTOMER_PORTAL_TICKETING_POLICY;
  }

  return {
    ticket_category_mode:
      settings.ticket_category_mode === 'subscription_only' ? 'subscription_only' : 'all',
    hide_query_type_fields: Boolean(settings.hide_query_type_fields),
    auto_select_single_org_sub: Boolean(settings.auto_select_single_org_sub),
    show_caller_info: settings.show_caller_info !== undefined ? Boolean(settings.show_caller_info) : true,
    use_priority_and_call_type_labels: Boolean(settings.use_priority_and_call_type_labels),
  };
}
