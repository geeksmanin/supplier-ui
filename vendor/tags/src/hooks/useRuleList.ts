import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useToast, fetchAllPaginated } from '@geeksman/core-ui';
import { RuleDefinition } from '../types/rule';
import { ruleService } from '../services/ruleService';

export function useRuleList() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();

  const [rules, setRules] = useState<RuleDefinition[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [deleteTarget, setDeleteTarget] = useState<RuleDefinition | null>(null);
  const [isMobile, setIsMobile] = useState<boolean>(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const search = searchParams.get('search') || '';
  const statusFilter = searchParams.get('status') || 'ALL';
  const page = parseInt(searchParams.get('page') || '1', 10);
  const highlightedId = searchParams.get('highlightedId');
  const [totalCount, setTotalCount] = useState<number>(0);
  const [pageSize, setPageSize] = useState<number>(15);

  const fetchRules = async () => {
    setLoading(true);
    try {
      let isActiveParam: boolean | undefined = undefined;
      if (statusFilter === 'ACTIVE') isActiveParam = true;
      if (statusFilter === 'INACTIVE') isActiveParam = false;

      const res = await ruleService.getAllRules({
        page,
        limit: pageSize,
        search,
        is_active: isActiveParam,
      });
      setRules(res.items);
      setTotalCount(res.total);
    } catch (err: any) {
      showToast(err?.message || 'Failed to fetch rules', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRules();
  }, [search, statusFilter, page, pageSize]);

  useEffect(() => {
    if (highlightedId && !loading && rules.length > 0) {
      const el = document.getElementById(`row-${highlightedId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.style.animation = 'rowFlash 2s ease-out';
      }
    }
  }, [highlightedId, loading, rules]);

  const handleSearchChange = (val: string) => {
    const next = new URLSearchParams(searchParams);
    if (val) next.set('search', val);
    else next.delete('search');
    next.set('page', '1');
    setSearchParams(next);
  };

  const handleStatusFilterChange = (val: string) => {
    const next = new URLSearchParams(searchParams);
    next.set('status', val);
    next.set('page', '1');
    setSearchParams(next);
  };

  const handlePageChange = (p: number) => {
    const next = new URLSearchParams(searchParams);
    next.set('page', p.toString());
    setSearchParams(next);
  };

  const handleToggleActive = async (rule: RuleDefinition) => {
    if (!rule.id) return;
    try {
      await ruleService.toggleRule(rule.id, !rule.is_active);
      showToast(`Rule "${rule.name}" is now ${!rule.is_active ? 'Active' : 'Disabled'}`, 'success');
      fetchRules();
    } catch (err: any) {
      showToast(err?.message || 'Failed to update status', 'error');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget?.id) return;
    try {
      await ruleService.deleteRule(deleteTarget.id);
      showToast(`Rule "${deleteTarget.name}" deleted successfully`, 'success');
      setDeleteTarget(null);
      fetchRules();
    } catch (err: any) {
      showToast(err?.message || 'Failed to delete rule', 'error');
    }
  };

  const handleExportAll = async () => {
    return fetchAllPaginated(async (p, limit) => {
      let isActiveParam: boolean | undefined = undefined;
      if (statusFilter === 'ACTIVE') isActiveParam = true;
      if (statusFilter === 'INACTIVE') isActiveParam = false;
      const res = await ruleService.getAllRules({ page: p, limit, search, is_active: isActiveParam });
      return { items: res.items || [], total: res.total };
    });
  };

  return {
    rules,
    loading,
    isMobile,
    search,
    statusFilter,
    page,
    totalCount,
    pageSize,
    setPageSize,
    deleteTarget,
    setDeleteTarget,
    handleSearchChange,
    handleStatusFilterChange,
    handlePageChange,
    handleToggleActive,
    handleDeleteConfirm,
    handleExportAll,
    onCreateClick: () => navigate(`/rules/create?${searchParams.toString()}`),
    onEditClick: (id: string) => navigate(`/rules/${id}/edit?${searchParams.toString()}`),
    onViewLogs: (id?: string) => navigate(id ? `/rules/logs?rule_id=${id}` : '/rules/logs'),
  };
}
