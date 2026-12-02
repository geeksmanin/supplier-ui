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
  created_at?: string;
}

export interface StageConfig {
  key: string;
  label: string;
  color: string;
  bg: string;
  border: string;
}

export const STAGES: StageConfig[] = [
  { key: 'PROSPECTING', label: 'Prospecting', color: '#3b82f6', bg: '#eff6ff', border: '#bfdbfe' },
  { key: 'QUALIFICATION', label: 'Qualification', color: '#8b5cf6', bg: '#f5f3ff', border: '#ddd6fe' },
  { key: 'PROPOSAL', label: 'Proposal', color: '#f59e0b', bg: '#fffbeb', border: '#fde68a' },
  { key: 'NEGOTIATION', label: 'Negotiation', color: '#ec4899', bg: '#fdf2f8', border: '#fbcfe8' },
  { key: 'CLOSED_WON', label: 'Closed Won', color: '#10b981', bg: '#ecfdf5', border: '#a7f3d0' },
  { key: 'CLOSED_LOST', label: 'Closed Lost', color: '#ef4444', bg: '#fef2f2', border: '#fecaca' },
];

export interface LeadsPipelineSubProps {
  leads: Lead[];
  filteredLeads: Lead[];
  loading: boolean;
  viewMode: 'pipeline' | 'list';
  setViewMode: (mode: 'pipeline' | 'list') => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedStage: string;
  setSelectedStage: (stageKey: string) => void;
  onStageChange: (leadId: string, newStage: string, e: React.MouseEvent) => void;
  onNavigateNew: () => void;
  onNavigateDetail: (id: string) => void;
  onNavigateEdit: (id: string) => void;
  currentPage: number;
  setCurrentPage: (page: number) => void;
  pageSize: number;
  setPageSize: (size: number) => void;
}
