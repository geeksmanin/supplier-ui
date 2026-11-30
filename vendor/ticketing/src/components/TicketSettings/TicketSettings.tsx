import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { apiClient, useMediaQuery, useToast, useRefreshOnVisible } from '@geeksman/core-ui';
import { Layers, GitFork, Award, SlidersHorizontal } from 'lucide-react';
import { ticketingClient } from '../../api/ticketingClient';
import { TicketSettingsDesktop } from './TicketSettings.desktop';
import { TicketSettingsMobile } from './TicketSettings.mobile';
import { QueryTypeManager } from './QueryTypeManager';
import { SupportLevelManager } from './SupportLevelManager';
import { FilterTabManager } from './FilterTabManager';
import { QueryType, SupportLevel } from '../../types/ticket';
import { fetchSupportLevels } from '../../api/supportLevels';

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

export const TicketSettings: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const { showToast } = useToast();

  const toast = {
    show: (msg: string, type: 'success' | 'error') => {
      showToast(msg, type);
    },
  };

  const [rules, setRules] = useState<TicketingAssignmentRule[]>([]);
  const [hrTeams, setHrTeams] = useState<HRTeam[]>([]);
  const [staffMembers, setStaffMembers] = useState<StaffMember[]>([]);
  const [organisations, setOrganisations] = useState<Array<{ id: string; name: string }>>([]);
  const [variants, setVariants] = useState<Array<{ id: string; name: string; sku?: string }>>([]);
  const [queryTypes, setQueryTypes] = useState<QueryType[]>([]);
  const [supportLevels, setSupportLevels] = useState<SupportLevel[]>([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Tab State
  const [activeTab, setActiveTab] = useState<'list' | 'tree'>('list');

  // Search & Pagination States
  const [searchVal, setSearchVal] = useState<string>('');
  const [pageSize, setPageSize] = useState<number>(10);
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Form State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [rulePriority, setRulePriority] = useState<number>(10);
  const [targetType, setTargetType] = useState<'team' | 'staff'>('team');
  const [targetTeamId, setTargetTeamId] = useState<string>('');
  const [targetStaffId, setTargetStaffId] = useState<string>('');
  const [routingAlgorithm, setRoutingAlgorithm] = useState<string>('round-robin');
  const [supportedAlgorithms, setSupportedAlgorithms] = useState<RoutingAlgorithm[]>([]);
  const [conditions, setConditions] = useState<AssignmentRuleCondition[]>([
    { field: 'status', operator: '=', value: 'open' },
  ]);

  const fetchOrganisations = async () => {
    try {
      const res = await apiClient.get('/contacts/organisations', { params: { limit: 100 } });
      if (res.data?.data) {
        setOrganisations(res.data.data);
      } else if (Array.isArray(res.data)) {
        setOrganisations(res.data);
      }
    } catch (e) {
      console.error('Failed to fetch organisations:', e);
    }
  };

  const fetchVariants = async () => {
    try {
      const res = await apiClient.get('/catalogue/variants', { params: { limit: 100 } });
      if (res.data?.data) {
        setVariants(res.data.data);
      } else if (Array.isArray(res.data)) {
        setVariants(res.data);
      }
    } catch (e) {
      console.error('Failed to fetch variants:', e);
    }
  };

  const fetchHRTeams = async () => {
    try {
      const res = await apiClient.get('/hr/teams', { params: { limit: 100 } });
      if (res.data?.data) {
        setHrTeams(res.data.data);
      } else if (Array.isArray(res.data)) {
        setHrTeams(res.data);
      }
    } catch (e) {
      console.error('Failed to fetch HR teams:', e);
    }
  };

  const fetchStaffMembers = async () => {
    try {
      const res = await apiClient.get('/tenant/users', { params: { limit: 100 } });
      if (res.data?.data) {
        setStaffMembers(res.data.data);
      } else if (Array.isArray(res.data)) {
        setStaffMembers(res.data);
      }
    } catch (e) {
      console.error('Failed to fetch staff members:', e);
    }
  };

  const fetchRules = async () => {
    setLoading(true);
    try {
      const res = await ticketingClient.get('/tickets/rules');
      setRules(res.data?.data || res.data || []);
    } catch (err) {
      console.error('Failed to fetch assignment rules:', err);
      toast.show('Failed to fetch assignment rules', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchSupportedAlgorithms = async () => {
    try {
      const res = await ticketingClient.get('/tickets/rules/algorithms');
      setSupportedAlgorithms(res.data?.data || res.data || []);
    } catch (e) {
      console.error('Failed to fetch supported algorithms:', e);
    }
  };

  const fetchQueryTypesList = async () => {
    try {
      const res = await ticketingClient.get('/tickets/query-types');
      setQueryTypes(res.data?.data || res.data || []);
    } catch (e) {
      console.error('Failed to fetch query types:', e);
    }
  };

  const fetchLevels = async () => {
    try {
      const lvls = await fetchSupportLevels();
      setSupportLevels(lvls);
    } catch (e) {
      console.error('Failed to fetch support levels:', e);
    }
  };

  const loadAll = () => {
    fetchHRTeams();
    fetchStaffMembers();
    fetchOrganisations();
    fetchVariants();
    fetchRules();
    fetchSupportedAlgorithms();
    fetchQueryTypesList();
    fetchLevels();
  };

  useEffect(() => {
    loadAll();
  }, []);

  useRefreshOnVisible(loadAll);

  const handleOpenCreate = () => {
    setEditingId(null);
    setRulePriority(10);
    setTargetType('team');
    setTargetTeamId(hrTeams[0]?.id || '');
    setTargetStaffId(staffMembers[0]?.id || '');
    setRoutingAlgorithm('round-robin');
    setConditions([{ field: 'status', operator: '=', value: 'open' }]);
    setShowModal(true);
  };

  const handleOpenEdit = (rule: TicketingAssignmentRule) => {
    setEditingId(rule.id);
    setRulePriority(rule.rule_priority);
    setRoutingAlgorithm(rule.routing_algorithm || 'round-robin');
    if (rule.target_staff_id) {
      setTargetType('staff');
      setTargetStaffId(rule.target_staff_id);
      setTargetTeamId('');
    } else {
      setTargetType('team');
      setTargetTeamId(rule.target_team_id || '');
      setTargetStaffId('');
    }
    try {
      setConditions(JSON.parse(rule.conditions_json));
    } catch (e) {
      setConditions([{ field: 'status', operator: '=', value: 'open' }]);
    }
    setShowModal(true);
  };

  const addCondition = () => {
    setConditions([...conditions, { field: 'status', operator: '=', value: '' }]);
  };

  const removeCondition = (index: number) => {
    setConditions(conditions.filter((_, i) => i !== index));
  };

  const updateCondition = (index: number, field: string, value: string) => {
    setConditions((prev) =>
      prev.map((c, i) => (i === index ? { ...c, [field]: value } : c))
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (targetType === 'team' && !targetTeamId) {
      toast.show('Please select a target team', 'error');
      return;
    }
    if (targetType === 'staff' && !targetStaffId) {
      toast.show('Please select a target staff member', 'error');
      return;
    }

    const payload = {
      rule_priority: Number(rulePriority),
      conditions_json: JSON.stringify(conditions),
      target_team_id: targetType === 'team' ? targetTeamId : '',
      target_staff_id: targetType === 'staff' ? targetStaffId : '',
      routing_algorithm: targetType === 'team' ? routingAlgorithm : '',
    };

    try {
      if (editingId) {
        await ticketingClient.put(`/tickets/rules/${editingId}`, payload);
        toast.show('Assignment Rule updated successfully', 'success');
      } else {
        await ticketingClient.post('/tickets/rules', payload);
        toast.show('Assignment Rule created successfully', 'success');
      }
      setShowModal(false);
      fetchRules();
    } catch (err) {
      console.error('Failed to save Assignment Rule:', err);
      toast.show('Failed to save Assignment Rule', 'error');
    }
  };

  const confirmDelete = async () => {
    if (deleteConfirmId === null) return;
    try {
      await ticketingClient.delete(`/tickets/rules/${deleteConfirmId}`);
      toast.show('Assignment Rule deleted successfully', 'success');
      setDeleteConfirmId(null);
      fetchRules();
    } catch (err) {
      console.error('Failed to delete Assignment Rule:', err);
      toast.show('Failed to delete Assignment Rule', 'error');
    }
  };

  const props: TicketSettingsProps = {
    organisations,
    variants,
    queryTypes,
    supportLevels,
    rules,
    hrTeams,
    staffMembers,
    loading,
    showModal,
    setShowModal,
    deleteConfirmId,
    setDeleteConfirmId,
    editingId,
    rulePriority,
    setRulePriority,
    targetType,
    setTargetType,
    targetTeamId,
    setTargetTeamId,
    targetStaffId,
    setTargetStaffId,
    routingAlgorithm,
    setRoutingAlgorithm,
    activeTab,
    setActiveTab,
    supportedAlgorithms,
    searchVal,
    setSearchVal,
    pageSize,
    setPageSize,
    currentPage,
    setCurrentPage,
    conditions,
    setConditions,
    handleOpenCreate,
    handleOpenEdit,
    handleSubmit,
    confirmDelete,
    addCondition,
    removeCondition,
    updateCondition,
    toast,
    onRefreshHRTeams: fetchHRTeams,
    onRefreshStaff: fetchStaffMembers,
    onRefreshOrganisations: fetchOrganisations,
    onRefreshVariants: fetchVariants,
    onRefreshQueryTypes: fetchQueryTypesList,
  };

  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = searchParams.get('tab');
  const currentTab = rawTab === 'routing' ? 'routing' : rawTab === 'levels' ? 'levels' : rawTab === 'filter-tabs' ? 'filter-tabs' : 'queries';

  const handleTabChange = (tab: 'queries' | 'levels' | 'filter-tabs' | 'routing') => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('tab', tab);
      return next;
    });
  };

  return (
    <div style={{ padding: isDesktop ? '1.25rem 1.75rem' : '0.75rem', width: '100%', boxSizing: 'border-box' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          borderBottom: '2px solid #e2e8f0',
          marginBottom: '1.5rem',
          paddingBottom: '0.25rem',
          overflowX: 'auto',
        }}
      >
        <button
          type="button"
          onClick={() => handleTabChange('queries')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.65rem 1.2rem',
            fontSize: '0.9rem',
            fontWeight: 600,
            color: currentTab === 'queries' ? '#2563eb' : '#64748b',
            border: 'none',
            borderBottom: currentTab === 'queries' ? '3px solid #2563eb' : '3px solid transparent',
            backgroundColor: 'transparent',
            cursor: 'pointer',
            marginBottom: '-4px',
            transition: 'all 0.15s ease',
            whiteSpace: 'nowrap',
          }}
        >
          <Layers size={16} />
          Query &amp; Subquery Types
        </button>

        <button
          type="button"
          onClick={() => handleTabChange('levels')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.65rem 1.2rem',
            fontSize: '0.9rem',
            fontWeight: 600,
            color: currentTab === 'levels' ? '#2563eb' : '#64748b',
            border: 'none',
            borderBottom: currentTab === 'levels' ? '3px solid #2563eb' : '3px solid transparent',
            backgroundColor: 'transparent',
            cursor: 'pointer',
            marginBottom: '-4px',
            transition: 'all 0.15s ease',
            whiteSpace: 'nowrap',
          }}
        >
          <Award size={16} />
          Support Levels
        </button>

        <button
          type="button"
          onClick={() => handleTabChange('filter-tabs')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.65rem 1.2rem',
            fontSize: '0.9rem',
            fontWeight: 600,
            color: currentTab === 'filter-tabs' ? '#2563eb' : '#64748b',
            border: 'none',
            borderBottom: currentTab === 'filter-tabs' ? '3px solid #2563eb' : '3px solid transparent',
            backgroundColor: 'transparent',
            cursor: 'pointer',
            marginBottom: '-4px',
            transition: 'all 0.15s ease',
            whiteSpace: 'nowrap',
          }}
        >
          <SlidersHorizontal size={16} />
          Filter Tabs &amp; Queues
        </button>

        <button
          type="button"
          onClick={() => handleTabChange('routing')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.65rem 1.2rem',
            fontSize: '0.9rem',
            fontWeight: 600,
            color: currentTab === 'routing' ? '#2563eb' : '#64748b',
            border: 'none',
            borderBottom: currentTab === 'routing' ? '3px solid #2563eb' : '3px solid transparent',
            backgroundColor: 'transparent',
            cursor: 'pointer',
            marginBottom: '-4px',
            transition: 'all 0.15s ease',
            whiteSpace: 'nowrap',
          }}
        >
          <GitFork size={16} />
          Routing &amp; Assignment Rules
        </button>
      </div>

      {currentTab === 'queries' ? (
        <QueryTypeManager />
      ) : currentTab === 'levels' ? (
        <SupportLevelManager />
      ) : currentTab === 'filter-tabs' ? (
        <FilterTabManager />
      ) : isDesktop ? (
        <TicketSettingsDesktop {...props} />
      ) : (
        <TicketSettingsMobile {...props} />
      )}
    </div>
  );
};
