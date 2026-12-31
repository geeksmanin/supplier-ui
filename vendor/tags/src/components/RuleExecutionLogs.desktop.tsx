import React from 'react';
import { DataTable, Column, Button } from '@geeksman/core-ui';
import { RuleExecutionLog } from '../types/rule';

interface RuleLogsDesktopProps {
  logs: RuleExecutionLog[];
  loading: boolean;
  onBack: () => void;
  page: number;
  totalCount: number;
  onPageChange: (p: number) => void;
  pageSize: number;
  onPageSizeChange: (s: number) => void;
  search: string;
  onSearchChange: (s: string) => void;
  onExportAll?: () => Promise<any[]>;
}

export const RuleExecutionLogsDesktop: React.FC<RuleLogsDesktopProps> = ({
  logs,
  loading,
  onBack,
  page,
  totalCount,
  onPageChange,
  pageSize,
  onPageSizeChange,
  search,
  onSearchChange,
  onExportAll,
}) => {
  const columns: Column<RuleExecutionLog>[] = [
    {
      key: 'status',
      label: 'Status',
      align: 'center',
      render: (val) => (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            padding: '3px 10px',
            borderRadius: '20px',
            fontSize: '11px',
            fontWeight: 700,
            backgroundColor: val === 'OK' ? '#dcfce7' : '#fee2e2',
            color: val === 'OK' ? '#15803d' : '#b91c1c',
          }}
        >
          {val === 'OK' ? '● OK' : '● FAILED'}
        </span>
      ),
    },
    {
      key: 'event_uuid',
      label: 'Event UUID',
      render: (val) => (
        <span style={{ fontFamily: 'monospace', fontSize: '12px', color: '#334155' }}>
          {val}
        </span>
      ),
    },
    {
      key: 'rule_id',
      label: 'Rule ID',
      render: (val) => (
        <span style={{ fontFamily: 'monospace', fontSize: '12px', color: '#64748b' }}>
          {val}
        </span>
      ),
    },
    {
      key: 'output_topic',
      label: 'Action Dispatched',
      render: (val) => (
        <span
          style={{
            fontSize: '12px',
            fontWeight: 600,
            color: '#0369a1',
            backgroundColor: '#f0f9ff',
            padding: '2px 8px',
            borderRadius: '6px',
            border: '1px solid #bae6fd',
          }}
        >
          {val}
        </span>
      ),
    },
    {
      key: 'error',
      label: 'Error Message',
      render: (val) => (
        <span style={{ fontSize: '12px', color: val ? '#dc2626' : '#94a3b8' }}>
          {val || '—'}
        </span>
      ),
    },
    {
      key: 'executed_at',
      label: 'Execution Time',
      align: 'right',
      sortable: true,
      render: (val) => (
        <span style={{ fontSize: '12px', color: '#64748b' }}>
          {val ? new Date(val).toLocaleString() : '—'}
        </span>
      ),
    },
  ];

  return (
    <div style={{ padding: '24px', maxWidth: '1440px', margin: '0 auto', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div>
          <button
            onClick={onBack}
            style={{
              background: 'none',
              border: 'none',
              color: '#2563eb',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              marginBottom: '6px',
              padding: 0,
            }}
          >
            ← Back to Automation Rules
          </button>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#0f172a', margin: 0 }}>Execution Audit Logs</h1>
          <p style={{ color: '#64748b', fontSize: '14px', marginTop: '4px', marginBottom: 0 }}>
            Live tracking of rule evaluations, action dispatches, and webhook responses.
          </p>
        </div>
        <Button variant="secondary" onClick={onBack}>
          Close Logs
        </Button>
      </div>

      <DataTable
        columns={columns as any}
        data={logs}
        searchVal={search}
        setSearchVal={onSearchChange}
        pageSize={pageSize}
        setPageSize={onPageSizeChange}
        currentPage={page}
        setCurrentPage={onPageChange}
        totalItems={totalCount}
        onExportAll={onExportAll}
        onRowClick={() => {}}
        loading={loading}
      />
    </div>
  );
};
