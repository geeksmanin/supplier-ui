import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useToast, fetchAllPaginated } from '@geeksman/core-ui';
import { RuleExecutionLog } from '../types/rule';
import { ruleService } from '../services/ruleService';
import { RuleExecutionLogsDesktop } from './RuleExecutionLogs.desktop';
import { RuleExecutionLogsMobile } from './RuleExecutionLogs.mobile';

export const RuleExecutionLogs: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();

  const ruleID = searchParams.get('rule_id') || '';
  const page = parseInt(searchParams.get('page') || '1', 10);
  const [logs, setLogs] = useState<RuleExecutionLog[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [pageSize, setPageSize] = useState<number>(20);
  const [search, setSearch] = useState<string>('');

  const [isMobile, setIsMobile] = useState<boolean>(window.innerWidth < 768);
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      if (ruleID) {
        const res = await ruleService.getRuleLogs(ruleID, { page, limit: pageSize });
        setLogs(res.items);
        setTotalCount(res.total);
      } else {
        const res = await ruleService.getAllLogs({ page, limit: pageSize });
        setLogs(res.items);
        setTotalCount(res.total);
      }
    } catch (err: any) {
      showToast(err?.message || 'Failed to fetch execution logs', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [ruleID, page, pageSize]);

  const handleExportAll = async () => {
    return fetchAllPaginated(async (p, limit) => {
      const res = ruleID
        ? await ruleService.getRuleLogs(ruleID, { page: p, limit })
        : await ruleService.getAllLogs({ page: p, limit });
      return { items: res.items || [], total: res.total };
    });
  };

  const handlePageChange = (p: number) => {
    const next = new URLSearchParams(searchParams);
    next.set('page', p.toString());
    setSearchParams(next);
  };

  return isMobile ? (
    <RuleExecutionLogsMobile logs={logs} loading={loading} onBack={() => navigate('/rules')} />
  ) : (
    <RuleExecutionLogsDesktop
      logs={logs}
      loading={loading}
      onBack={() => navigate('/rules')}
      page={page}
      totalCount={totalCount}
      onPageChange={handlePageChange}
      pageSize={pageSize}
      onPageSizeChange={setPageSize}
      onExportAll={handleExportAll}
      search={search}
      onSearchChange={setSearch}
    />
  );
};
