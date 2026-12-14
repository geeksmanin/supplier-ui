import { getCurrentUser } from '@geeksman/core-ui';
import { CustomerPortalTicketingPolicy } from '../../../types/customerSupport';

export const DEFAULT_CUSTOMER_PORTAL_TICKETING_POLICY: CustomerPortalTicketingPolicy = {
  ticket_category_mode: 'all',
  hide_query_type_fields: false,
  auto_select_single_org_sub: false,
  show_caller_info: true,
};

export function resolveCustomerTenantCode(): string {
  if (typeof window === 'undefined') {
    return 'platform';
  }
  const user = getCurrentUser() as Record<string, any> | null;
  return String(
    user?.tenantCode ||
      user?.tenant_code ||
      localStorage.getItem('tenant_code') ||
      'platform'
  )
    .trim()
    .toLowerCase();
}

export function isSynchxCustomerTenant(): boolean {
  return resolveCustomerTenantCode() === 'synchx';
}

export function readCustomerPortalPolicy(): CustomerPortalTicketingPolicy {
  if (typeof window === 'undefined') {
    return DEFAULT_CUSTOMER_PORTAL_TICKETING_POLICY;
  }

  try {
    const tenantCode = resolveCustomerTenantCode();
    const raw = localStorage.getItem(`portal_configs_${tenantCode}`);
    if (!raw) {
      return DEFAULT_CUSTOMER_PORTAL_TICKETING_POLICY;
    }

    const parsed = JSON.parse(raw);
    const settings = parsed?.customer?.settings || {};

    return {
      ticket_category_mode:
        settings.ticket_category_mode === 'subscription_only' ? 'subscription_only' : 'all',
      hide_query_type_fields: Boolean(settings.hide_query_type_fields),
      auto_select_single_org_sub: Boolean(settings.auto_select_single_org_sub),
      show_caller_info: settings.show_caller_info !== undefined ? Boolean(settings.show_caller_info) : true,
    };
  } catch {
    return DEFAULT_CUSTOMER_PORTAL_TICKETING_POLICY;
  }
}
