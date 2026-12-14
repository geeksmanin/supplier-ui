import { getCurrentUser } from '@geeksman/core-ui';
import { CustomerPortalTicketingPolicy } from '../../../types/customerSupport';

export const DEFAULT_CUSTOMER_PORTAL_TICKETING_POLICY: CustomerPortalTicketingPolicy = {
  ticket_category_mode: 'all',
  hide_query_type_fields: false,
  auto_select_single_org_sub: false,
};

export function readCustomerPortalPolicy(): CustomerPortalTicketingPolicy {
  if (typeof window === 'undefined') {
    return DEFAULT_CUSTOMER_PORTAL_TICKETING_POLICY;
  }

  try {
    const user = getCurrentUser() as Record<string, any> | null;
    const tenantCode = user?.tenantCode || localStorage.getItem('tenant_code') || 'platform';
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
    };
  } catch {
    return DEFAULT_CUSTOMER_PORTAL_TICKETING_POLICY;
  }
}
