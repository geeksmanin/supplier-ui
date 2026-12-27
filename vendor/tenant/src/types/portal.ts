import type { PortalSummaryConfig } from '../utils/portalConfigStore';

export type PortalCode =
  | 'customer'
  | 'samwad'
  | 'supplier'
  | 'supplier_marketplace'
  | string;

export type PortalLandingMode = 'DASHBOARD' | 'AGENT' | 'CUSTOM_ROUTE';

export interface PortalAgentOption {
  id: string;
  slug: string;
  name: string;
  route: string;
  description?: string;
}

export interface PortalRouteOption {
  route: string;
  label: string;
}

export interface TenantPortalRecord extends PortalSummaryConfig {
  id: string;
  tenant_code: string;
  description: string;
  app_repo: string;
  available_agents: PortalAgentOption[];
  available_routes: PortalRouteOption[];
  is_system_registered: boolean;
}

export interface RegisterPortalPayload {
  portal_code: string;
  display_name: string;
  description?: string;
  app_repo?: string;
  default_landing_mode?: PortalLandingMode;
  default_route: string;
  default_agent_id?: string;
  available_agents?: PortalAgentOption[];
  available_routes?: PortalRouteOption[];
  default_settings?: Record<string, any>;
  propagate_all_tenants?: boolean;
}

export interface UpdatePortalPayload {
  tenant_code?: string;
  display_name?: string;
  description?: string;
  is_enabled?: boolean;
  landing_mode?: PortalLandingMode;
  default_route?: string;
  default_agent_id?: string;
  visible_agents?: string[];
  app_name?: string;
  logo_url?: string;
  favicon_url?: string;
  theme_color?: string;
  settings?: Record<string, any>;
}

export interface PortalAuthConfig {
  allow_password_login: boolean;
  allow_otp_login: boolean;
  allow_signup?: boolean;
  require_otp_on_signup?: boolean;
  require_profile_completion?: boolean;
  prompt_password_setup_after_otp?: boolean;
  otp_channels: string[];
  otp_primary_channel: 'whatsapp' | 'sms' | '';
  otp_sms_template_id: string;
  otp_whatsapp_template_name: string;
  otp_expiry_seconds: number;
}

export interface SMSTemplateSummary {
  id: string;
  name: string;
  dlt_template_id: string;
}

export interface WhatsAppTemplateSummary {
  name: string;
  language: string;
  category: string;
  status: string;
}

export interface NotificationCapabilities {
  sms_enabled: boolean;
  sms_templates: SMSTemplateSummary[];
  whatsapp_enabled: boolean;
  whatsapp_templates: WhatsAppTemplateSummary[];
}
