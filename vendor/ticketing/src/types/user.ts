export interface TenantUser {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  employee_id?: string;
  tenant_code?: string;
  is_active?: boolean;
}
