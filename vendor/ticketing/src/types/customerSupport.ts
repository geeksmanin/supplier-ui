export type CustomerTicketCategory =
  | 'ORDER_ISSUE'
  | 'SUBSCRIPTION'
  | 'BILLING_PAYMENT'
  | 'PRODUCT_ENQUIRY'
  | 'TECHNICAL_SUPPORT'
  | 'GENERAL';

export type CustomerTicketStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';

export type CustomerTicketPriority = 'NORMAL' | 'URGENT';

export interface AffectedItem {
  id: string;
  name: string;
  sku?: string;
  quantity?: number;
  selected?: boolean;
}

export interface CustomerTicketSummary {
  id: string;
  ticket_number: string;
  category: CustomerTicketCategory;
  subject: string;
  description: string;
  status: CustomerTicketStatus;
  priority: CustomerTicketPriority;
  visit_required?: boolean;
  reference_type?: 'order' | 'subscription' | 'invoice' | 'product' | 'none';
  reference_id?: string;
  reference_name?: string;
  affected_items?: AffectedItem[];
  photos?: string[];
  callback_contact?: string;
  created_at: string;
  updated_at?: string;
  last_message?: {
    sender_type: 'customer' | 'staff' | 'system';
    sender_name: string;
    body: string;
    created_at: string;
  };
  unread_count?: number;
}

export interface TicketChatMessage {
  id: string;
  ticket_id: string;
  sender_type: 'customer' | 'staff' | 'system';
  sender_id?: string;
  sender_name: string;
  body: string;
  images?: string[];
  created_at: string;
  is_activity?: boolean;
  activity_type?: string;
}

export interface SubqueryTypeItem {
  id: string;
  query_type_id: string;
  name: string;
  code: string;
  title_template?: string;
  description_template?: string;
  default_priority?: string;
  level?: string;
  sla_hours?: number;
  is_active?: boolean;
}

export interface QueryTypeItem {
  id: string;
  name: string;
  code: string;
  icon?: string;
  description?: string;
  level?: string;
  is_active?: boolean;
  subqueries?: SubqueryTypeItem[];
}

export type TicketCategoryMode = 'all' | 'subscription_only';

export interface CustomerPortalTicketingPolicy {
  ticket_category_mode: TicketCategoryMode;
  hide_query_type_fields: boolean;
  auto_select_single_org_sub: boolean;
  show_caller_info?: boolean;
  use_priority_and_call_type_labels?: boolean;
}

export interface CustomerReferenceOrganisation {
  id: string;
  name: string;
  code?: string;
}

export interface CreateCustomerTicketInput {
  client_msg_id?: string;
  owner_id?: string;
  organisation_name?: string;
  category: CustomerTicketCategory;
  reference_type?: 'order' | 'subscription' | 'invoice' | 'product' | 'none';
  reference_id?: string;
  reference_name?: string;
  affected_items?: AffectedItem[];
  subject: string;
  description: string;
  urgency: CustomerTicketPriority;
  visit_required?: boolean;
  photos?: string[];
  callback_contact?: string;
  caller_name?: string;
  caller_phone?: string;
  caller_email?: string;
  caller_designation?: string;
  query_type_id?: string;
  subquery_type_id?: string;
}

export interface CustomerReferenceOrder {
  id: string;
  number: string;
  date: string;
  total_amount: number;
  status: string;
  items: Array<{
    id: string;
    product_id: string;
    product_name: string;
    sku?: string;
    quantity: number;
    unit_price: number;
  }>;
}

export interface SubscriptionResourceSummary {
  id?: string | number;
  resource_type?: string;
  resource_code?: string;
  display_name?: string;
  included_quantity?: number;
  purchased_quantity?: number;
  active_quantity?: number;
  used_quantity?: number;
  available_quantity?: number;
  addon_renewal_rate?: number;
}

export interface CustomerReferenceSubscription {
  id: string;
  name: string;
  plan_name: string;
  status: string;
  valid_until?: string;
  license_key?: string;
  remarks?: string;
  owner_id?: string;
  organisation_name?: string;
  organisation_code?: string;
  resources?: SubscriptionResourceSummary[];
}

export interface CustomerReferenceInvoice {
  id: string;
  number: string;
  date: string;
  amount: number;
  payment_status: string;
  due_date?: string;
}
