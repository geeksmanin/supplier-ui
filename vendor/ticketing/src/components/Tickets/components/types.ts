export interface Ticket {
  id: string;
  tenant_code: string;
  business_code?: string;
  ticket_number?: string;
  subscription_id?: string;
  subscription_name?: string;
  reference_type?: string;
  reference_id?: string;
  title: string;
  description: string;
  status: string;
  payment_status?: string;
  priority?: string;
  assigned_to?: any;
  assigned_staff_id?: string;
  assigned_team_id?: string;
  assigned_team_name?: string;
  images?: { url: string }[];
  metadata?: any;
  created_at: string;
  created_by?: any;
  owner_id?: string;
  owner_type?: string;
  owner_name?: string;
  ticket_type?: string;
  query_type_id?: string;
  subquery_type_id?: string;
  level?: string;
  caller_id?: string;
  caller_name?: string;
  caller_phone?: string;
  caller_email?: string;
  caller_designation?: string;
  brand_ids?: string[];
  updated_at?: string;
  last_message_time?: string;
}

export type TicketSortOption =
  | 'CREATED_DESC'
  | 'CREATED_ASC'
  | 'RECENT_ACTIVITY'
  | 'EXTERNAL_REF_DESC'
  | 'EXTERNAL_REF_ASC';

export interface Comment {
  id: string;
  content: string;
  created_at: string;
  created_by: any;
  created_by_id: string;
  images?: { url: string }[];
  parent_comment_id?: string;
  status?: 'sending' | 'failed' | 'sent';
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
}

