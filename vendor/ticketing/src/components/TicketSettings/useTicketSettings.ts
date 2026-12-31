import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useMediaQuery, useToast, useRefreshOnVisible, UIRegistry } from '@geeksman/core-ui';
import { organisationService } from '@geeksman/contacts';
import { fetchCatalogueVariants } from '@geeksman/catalogue';
import { fetchTenantUsersList } from '@geeksman/tenant';
import { ticketingClient } from '../../api/ticketingClient';
import { fetchSupportLevels } from '../../api/supportLevels';
import type { QueryType, SupportLevel } from '../../types/ticket';
import type {
  AssignmentRuleCondition,
  HRTeam,
  RoutingAlgorithm,
  StaffMember,
  TicketingAssignmentRule,
  TicketSettingsProps,
} from './TicketSettings.types';

export function useTicketSettings() {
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

  const [activeTab, setActiveTab] = useState<'list' | 'tree'>('list');
  const [searchVal, setSearchVal] = useState<string>('');
  const [pageSize, setPageSize] = useState<number>(10);
  const [currentPage, setCurrentPage] = useState<number>(1);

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
      const list = await organisationService.fetchOrganisations({ limit: 100 });
      if (Array.isArray(list)) setOrganisations(list);
    } catch (e) {
      console.error('Failed to fetch organisations:', e);
    }
  };

  const fetchVariants = async () => {
    try {
      const res = await fetchCatalogueVariants({ limit: 100 });
      if (res?.data) {
        setVariants(res.data);
      } else if (Array.isArray(res)) {
        setVariants(res);
      }
    } catch (e) {
      console.error('Failed to fetch variants:', e);
    }
  };

  const fetchHRTeams = async () => {
    try {
      const fetchTeamsFn = UIRegistry.getCoreDataBridge().fetchTeams;
      if (!fetchTeamsFn) return;
      const list = await fetchTeamsFn();
      if (Array.isArray(list)) setHrTeams(list);
    } catch (e) {
      console.error('Failed to fetch HR teams:', e);
    }
  };

  const fetchStaffMembers = async () => {
    try {
      const list = await fetchTenantUsersList({ limit: 100 });
      if (Array.isArray(list)) setStaffMembers(list);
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
    } catch {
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
    setConditions((prev) => prev.map((c, i) => (i === index ? { ...c, [field]: value } : c)));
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

  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = searchParams.get('tab');
  const currentTab: 'queries' | 'levels' | 'filter-tabs' | 'routing' =
    rawTab === 'routing'
      ? 'routing'
      : rawTab === 'levels'
      ? 'levels'
      : rawTab === 'filter-tabs'
      ? 'filter-tabs'
      : 'queries';

  const handleTabChange = (tab: 'queries' | 'levels' | 'filter-tabs' | 'routing') => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('tab', tab);
      return next;
    });
  };

  const settingsProps: TicketSettingsProps = {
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

  return { isDesktop, currentTab, handleTabChange, settingsProps };
}
