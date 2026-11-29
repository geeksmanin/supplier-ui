export interface TenantRecord {
  id: string;
  code: string;
  name: string;
  phone: string;
  email: string;
  workspace: string;
  service: string;
  active: boolean;
  is_platform: boolean;
  app_name?: string;
  logo_url?: string;
  favicon_url?: string;
  staff_app_name?: string;
  staff_logo_url?: string;
  customer_app_name?: string;
  customer_logo_url?: string;
  created_at?: string;
  updated_at?: string;
}

export interface TenantDomainRecord {
  id: string;
  domain: string;
  app_type: string;
  is_primary: boolean;
}

export interface TenantCreatePayload {
  code: string;
  name: string;
  phone: string;
  email: string;
  workspace: string;
  service: string;
  admin_password: string;
  seed_demo_data?: boolean;
}

export interface TenantUpdatePayload {
  name: string;
  phone: string;
  email: string;
  app_name?: string;
  logo_url?: string;
  favicon_url?: string;
  staff_app_name?: string;
  staff_logo_url?: string;
  customer_app_name?: string;
  customer_logo_url?: string;
  active?: boolean;
}

export interface TenantSettingsFormData {
  name: string;
  phone: string;
  email: string;
  app_name: string;
  logo_url: string;
  favicon_url: string;
  staff_app_name: string;
  staff_logo_url: string;
  customer_app_name: string;
  customer_logo_url: string;
  active: boolean;
}

export interface TenantOnboardFormState {
  code: string;
  name: string;
  phone: string;
  email: string;
  workspace: string;
  service: string;
  admin_password: string;
  seed_demo_data: boolean;
}
