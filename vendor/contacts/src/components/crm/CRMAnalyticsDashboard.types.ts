export interface LeadMetrics {
  total_leads: number;
  active_leads: number;
  converted_leads: number;
  conversion_rate: number;
  status_breakdown: Record<string, number>;
}

export interface TaskMetrics {
  total_tasks: number;
  pending_tasks: number;
  completed_tasks: number;
  overdue_tasks: number;
}

export interface TicketMetrics {
  total_tickets: number;
  open_tickets: number;
  closed_tickets: number;
  sla_breached: number;
  sla_compliant: number;
}

export interface CommunicationMetrics {
  total_logs: number;
  type_breakdown: Record<string, number>;
}

export interface AnalyticsData {
  leads: LeadMetrics;
  tasks: TaskMetrics;
  tickets: TicketMetrics;
  communications: CommunicationMetrics;
}

export interface ObservatoryLog {
  id: string;
  customer_id: string;
  type: string;
  message: string;
  created_at: string;
}

export interface CRMAnalyticsDashboardViewProps {
  analytics: AnalyticsData | null;
  logs: ObservatoryLog[];
  loading: boolean;
  error: string | null;
  isLive: boolean;
  onToggleLive: () => void;
  onRefresh: () => void;
}
