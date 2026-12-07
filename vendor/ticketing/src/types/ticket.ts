export type TicketStatus = 'open' | 'in_progress' | 'resolved' | 'closed' | 'archived';
export type TicketSortOption =
  | 'CREATED_DESC'
  | 'CREATED_ASC'
  | 'RECENT_ACTIVITY'
  | 'EXTERNAL_REF_DESC'
  | 'EXTERNAL_REF_ASC';

export interface TicketUser {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  employee_id?: string;
}

export interface TicketImage {
  url: string;
}

export interface SubqueryType {
  id: string;
  query_type_id: string;
  name: string;
  code?: string;
  description?: string;
  sort_order?: number;
  title_template?: string;
  description_template?: string;
  default_priority?: string;
  level?: string;
  sla_hours?: number;
  default_team_id?: string;
  is_active: boolean;
}

export interface QueryType {
  id: string;
  name: string;
  code?: string;
  icon?: string;
  description?: string;
  level?: string;
  sort_order?: number;
  is_active: boolean;
  brand_ids?: string[];
  subqueries?: SubqueryType[];
}

export interface BrandOption {
  id: string;
  name: string;
  code?: string;
  logo_url?: string;
}

export interface Ticket {
  id: string;
  tenant_code: string;
  subscription_id: string;
  subscription_name: string;
  reference_type?: string;
  reference_id?: string;
  payment_status?: string;
  title: string;
  description: string;
  status: TicketStatus;
  ticket_type?: string;
  assigned_to?: TicketUser;
  assigned_team_id?: string;
  assigned_staff_id?: string;
  assigned_team_name?: string;
  owner_id?: string;
  owner_type?: string;
  owner_name?: string;
  query_type_id?: string;
  subquery_type_id?: string;
  level?: string;
  caller_id?: string;
  caller_name?: string;
  caller_phone?: string;
  caller_email?: string;
  caller_designation?: string;
  brand_ids?: string[];
  images?: any[];
  priority?: string;
  metadata?: any;
  created_at?: string;
  created_by?: TicketUser;
  updated_at?: string;
  updated_by?: TicketUser;
  last_message_time?: string;
}

export interface CreateTicketPayload {
  subscription_id?: string;
  subscription_name?: string;
  reference_type?: string;
  reference_id?: string;
  payment_status?: string;
  title: string;
  description?: string;
  status?: TicketStatus;
  ticket_type?: string;
  assigned_to?: TicketUser;
  assigned_team_id?: string;
  assigned_staff_id?: string;
  owner_id?: string;
  owner_type?: string;
  query_type_id?: string;
  subquery_type_id?: string;
  level?: string;
  caller_id?: string;
  caller_name?: string;
  caller_phone?: string;
  caller_email?: string;
  caller_designation?: string;
  brand_ids?: string[];
  images?: TicketImage[];
}

export interface UpdateTicketPayload {
  title?: string;
  description?: string;
  status?: TicketStatus;
  payment_status?: string;
  ticket_type?: string;
  assigned_to?: TicketUser;
  assigned_team_id?: string;
  assigned_staff_id?: string;
  owner_id?: string;
  owner_type?: string;
  query_type_id?: string;
  subquery_type_id?: string;
  level?: string;
  caller_id?: string;
  caller_name?: string;
  caller_phone?: string;
  caller_email?: string;
  caller_designation?: string;
  brand_ids?: string[];
  reference_type?: string;
  reference_id?: string;
  images?: TicketImage[];
}

export interface TicketingTeam {
  id: string;
  name: string;
  last_assigned_user_id?: string;
  member_user_ids: string[];
}

export interface SupportLevel {
  id: string;
  name: string;
  code: string;
  description?: string;
  color?: string;
  sort_order?: number;
  is_active?: boolean;
  created_at?: string;
}

export interface FilterTab {
  id: string;
  name: string;
  slug: string;
  color: string;
  query_type_ids?: string[];
  reference_types?: string[];
  sort_order?: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface CreateFilterTabPayload {
  name: string;
  slug?: string;
  color?: string;
  query_type_ids?: string[];
  reference_types?: string[];
  sort_order?: number;
  is_active?: boolean;
}

export interface UpdateFilterTabPayload {
  name?: string;
  slug?: string;
  color?: string;
  query_type_ids?: string[];
  reference_types?: string[];
  sort_order?: number;
  is_active?: boolean;
}

