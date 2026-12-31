import React from 'react';
import type { QueryType, SupportLevel } from '../../types/ticket';

export interface OptionItem {
  label: string;
  value: string;
}

export interface AssignmentRuleCondition {
  field: string;
  operator: string;
  value: string;
}

export interface TicketingAssignmentRule {
  id: string;
  rule_priority: number;
  conditions_json: string;
  target_team_id?: string;
  target_staff_id?: string;
  routing_algorithm?: string;
}

export interface HRTeam {
  id: string;
  name: string;
  description?: string;
}

export interface StaffMember {
  id: string;
  name: string;
  username?: string;
}

export interface RoutingAlgorithm {
  code: string;
  name: string;
}

export interface TicketSettingsProps {
  organisations: Array<{ id: string; name: string }>;
  variants: Array<{ id: string; name: string; sku?: string }>;
  queryTypes: QueryType[];
  supportLevels: SupportLevel[];
  rules: TicketingAssignmentRule[];
  hrTeams: HRTeam[];
  staffMembers: StaffMember[];
  loading: boolean;
  showModal: boolean;
  setShowModal: (val: boolean) => void;
  deleteConfirmId: string | null;
  setDeleteConfirmId: (id: string | null) => void;
  editingId: string | null;
  rulePriority: number;
  setRulePriority: (val: number) => void;
  targetType: 'team' | 'staff';
  setTargetType: (val: 'team' | 'staff') => void;
  targetTeamId: string;
  setTargetTeamId: (val: string) => void;
  targetStaffId: string;
  setTargetStaffId: (val: string) => void;
  routingAlgorithm: string;
  setRoutingAlgorithm: (val: string) => void;
  activeTab: 'list' | 'tree';
  setActiveTab: (val: 'list' | 'tree') => void;
  supportedAlgorithms: RoutingAlgorithm[];
  searchVal: string;
  setSearchVal: (val: string) => void;
  pageSize: number;
  setPageSize: (val: number) => void;
  currentPage: number;
  setCurrentPage: (val: number) => void;
  conditions: AssignmentRuleCondition[];
  setConditions: React.Dispatch<React.SetStateAction<AssignmentRuleCondition[]>>;
  handleOpenCreate: () => void;
  handleOpenEdit: (rule: TicketingAssignmentRule) => void;
  handleSubmit: (e: React.FormEvent) => Promise<void>;
  confirmDelete: () => Promise<void>;
  addCondition: () => void;
  removeCondition: (index: number) => void;
  updateCondition: (index: number, field: string, value: string) => void;
  toast: { show: (msg: string, type: 'success' | 'error') => void };
  onRefreshHRTeams: () => void;
  onRefreshStaff: () => void;
  onRefreshOrganisations: () => void;
  onRefreshVariants: () => void;
  onRefreshQueryTypes: () => void;
}
