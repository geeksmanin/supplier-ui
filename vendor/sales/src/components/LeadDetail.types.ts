export interface Lead {
  id: string;
  title: string;
  contact_person?: string;
  description?: string;
  email?: string;
  phone?: string;
  whatsapp?: string;
  company?: string;
  customer_id?: string;
  stage: string;
  value: number;
  status: string;
  priority?: string;
  rating?: string;
  source?: string;
  expected_close_date?: string;
  probability?: number;
  industry?: string;
  business_type?: string;
  product?: string;
  city?: string;
  state?: string;
  country?: string;
  pincode?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  media?: string[];
  created_at?: string;
  updated_at?: string;
}

export interface CRMTask {
  id: string;
  title: string;
  description?: string;
  status: string;
  priority: string;
  category: string;
  due_date?: string;
}

export interface CommunicationLog {
  id: string;
  type: string;
  message: string;
  created_at?: string;
  created_by?: string;
}

export interface StageItem {
  key: string;
  label: string;
  color: string;
}

export const DETAIL_STAGES: StageItem[] = [
  { key: 'PROSPECTING', label: 'Prospecting', color: '#3b82f6' },
  { key: 'QUALIFICATION', label: 'Qualification', color: '#8b5cf6' },
  { key: 'PROPOSAL', label: 'Proposal', color: '#f59e0b' },
  { key: 'NEGOTIATION', label: 'Negotiation', color: '#ec4899' },
  { key: 'CLOSED_WON', label: 'Closed Won', color: '#10b981' },
  { key: 'CLOSED_LOST', label: 'Closed Lost', color: '#ef4444' },
];

export interface LeadDetailSubProps {
  lead: Lead;
  tasks: CRMTask[];
  logs: CommunicationLog[];
  logType: string;
  setLogType: (type: string) => void;
  logMessage: string;
  setLogMessage: (msg: string) => void;
  savingLog: boolean;
  onAddLog: (e: React.FormEvent) => void;
  taskTitle: string;
  setTaskTitle: (title: string) => void;
  taskDueDate: string;
  setTaskDueDate: (date: string) => void;
  taskPriority: string;
  setTaskPriority: (prio: string) => void;
  savingTask: boolean;
  onAddTask: (e: React.FormEvent) => void;
  onToggleTaskStatus: (task: CRMTask) => void;
  onStageChange: (newStage: string) => void;
  converting: boolean;
  onConvertLead: () => void;
  onNavigateBack: () => void;
  onNavigateEdit: () => void;
}
