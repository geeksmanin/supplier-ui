import React from 'react';
import { DataTable, Column, Button, FileTextIcon, EditIcon, DeleteIcon } from '@geeksman/core-ui';
import { RuleDefinition } from '../types/rule';

interface RuleListDesktopProps {
  rules: RuleDefinition[];
  loading: boolean;
  search: string;
  onSearchChange: (v: string) => void;
  statusFilter: string;
  onStatusFilterChange: (v: string) => void;
  onCreateClick: () => void;
  onEditClick: (id: string) => void;
  onDeleteClick: (rule: RuleDefinition) => void;
  onToggleActive: (rule: RuleDefinition) => void;
  onViewLogs: (id?: string) => void;
  page: number;
  totalCount: number;
  onPageChange: (p: number) => void;
  pageSize: number;
  onPageSizeChange: (s: number) => void;
  onExportAll?: () => Promise<any[]>;
}

export const RuleListDesktop: React.FC<RuleListDesktopProps> = ({
  rules,
  loading,
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  onCreateClick,
  onEditClick,
  onDeleteClick,
  onToggleActive,
  onViewLogs,
  page,
  totalCount,
  onPageChange,
  pageSize,
  onPageSizeChange,
  onExportAll,
}) => {
  const columns: Column<RuleDefinition>[] = [
    {
      key: 'name',
      label: 'Rule Name & Trigger',
      sortable: true,
      render: (_, rule) => (
        <div id={rule.id ? `row-${rule.id}` : undefined}>
          <div style={{ fontWeight: 600, color: '#0f172a', fontSize: '14px' }}>{rule.name}</div>
          {rule.description && (
            <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>{rule.description}</div>
          )}
          <div style={{ marginTop: '6px' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                padding: '2px 8px',
                borderRadius: '6px',
                fontSize: '11px',
                fontWeight: 600,
                backgroundColor: '#eff6ff',
                color: '#1d4ed8',
                border: '1px solid #bfdbfe',
              }}
            >
              ⚡ {rule.trigger_topic}
            </span>
          </div>
        </div>
      ),
    },
    {
      key: 'condition_groups',
      label: 'Evaluation Conditions',
      render: (_, rule) => {
        if (!rule.condition_groups || rule.condition_groups.length === 0) {
          return <span style={{ color: '#94a3b8', fontStyle: 'italic', fontSize: '12px' }}>Always fires</span>;
        }
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {rule.condition_groups.map((grp, gIdx) => (
              <div key={gIdx} style={{ fontSize: '12px', color: '#334155' }}>
                {grp.conditions.map((c, cIdx) => (
                  <span
                    key={cIdx}
                    style={{
                      backgroundColor: '#f1f5f9',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      marginRight: '4px',
                      fontFamily: 'monospace',
                      fontSize: '11px',
                    }}
                  >
                    {c.field} {c.operator} <strong>{c.value}</strong>
                  </span>
                ))}
                {gIdx < rule.condition_groups.length - 1 && (
                  <span style={{ fontSize: '10px', color: '#94a3b8', fontWeight: 600 }}> OR </span>
                )}
              </div>
            ))}
          </div>
        );
      },
    },
    {
      key: 'rule_actions',
      label: 'Actions & Resolvers',
      render: (_, rule) => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {rule.actions?.map((act, aIdx) => (
            <div key={aIdx} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 600,
                  color: '#047857',
                  backgroundColor: '#ecfdf5',
                  padding: '2px 8px',
                  borderRadius: '6px',
                  border: '1px solid #a7f3d0',
                }}
              >
                {act.output_topic}
              </span>
              {act.config?.resolver && (
                <span style={{ fontSize: '11px', color: '#64748b' }}>
                  via <em>{act.config.resolver}</em>
                </span>
              )}
            </div>
          ))}
        </div>
      ),
    },
    {
      key: 'tags',
      label: 'Tags',
      render: (_, rule) => (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
          {rule.tags?.map((tag, tIdx) => (
            <span
              key={tIdx}
              style={{
                fontSize: '11px',
                backgroundColor: '#f8fafc',
                border: '1px solid #e2e8f0',
                color: '#475569',
                padding: '2px 6px',
                borderRadius: '4px',
              }}
            >
              #{tag}
            </span>
          ))}
        </div>
      ),
    },
    {
      key: 'priority',
      label: 'Priority',
      sortable: true,
      align: 'center',
      render: (val) => <span style={{ fontWeight: 600, fontSize: '13px' }}>{val || 0}</span>,
    },
    {
      key: 'is_active',
      label: 'Status',
      align: 'center',
      render: (val, rule) => (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleActive(rule);
          }}
          style={{
            padding: '4px 10px',
            borderRadius: '20px',
            border: 'none',
            fontSize: '12px',
            fontWeight: 600,
            cursor: 'pointer',
            backgroundColor: val ? '#dcfce7' : '#f1f5f9',
            color: val ? '#15803d' : '#64748b',
            transition: 'all 0.2s ease',
          }}
        >
          {val ? 'Active' : 'Disabled'}
        </button>
      ),
    },
    {
      key: 'action',
      label: 'Operations',
      align: 'right',
      render: (_, rule) => (
        <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end', alignItems: 'center' }} onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => onViewLogs(rule.id)}
            title="View Execution Logs"
            style={{
              padding: '6px',
              backgroundColor: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '6px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#475569',
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#475569';
              e.currentTarget.style.color = '#ffffff';
              e.currentTarget.style.borderColor = '#475569';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#f8fafc';
              e.currentTarget.style.color = '#475569';
              e.currentTarget.style.borderColor = '#e2e8f0';
            }}
          >
            <FileTextIcon size={14} />
          </button>
          <button
            type="button"
            onClick={() => rule.id && onEditClick(rule.id)}
            title="Edit Rule"
            style={{
              padding: '6px',
              backgroundColor: '#eff6ff',
              border: '1px solid #bfdbfe',
              borderRadius: '6px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#2563eb',
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#2563eb';
              e.currentTarget.style.color = '#ffffff';
              e.currentTarget.style.borderColor = '#2563eb';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#eff6ff';
              e.currentTarget.style.color = '#2563eb';
              e.currentTarget.style.borderColor = '#bfdbfe';
            }}
          >
            <EditIcon size={14} />
          </button>
          <button
            type="button"
            onClick={() => onDeleteClick(rule)}
            title="Delete Rule"
            style={{
              padding: '6px',
              backgroundColor: '#fef2f2',
              border: '1px solid #fecaca',
              borderRadius: '6px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#dc2626',
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#dc2626';
              e.currentTarget.style.color = '#ffffff';
              e.currentTarget.style.borderColor = '#dc2626';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#fef2f2';
              e.currentTarget.style.color = '#dc2626';
              e.currentTarget.style.borderColor = '#fecaca';
            }}
          >
            <DeleteIcon size={14} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div style={{ padding: '24px', maxWidth: '1440px', margin: '0 auto', fontFamily: 'Inter, system-ui, sans-serif' }}>
      {/* Header */}
      <div style={{ marginBottom: '20px', textAlign: 'left' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#0f172a', margin: 0 }}>Automations & Rule Engine</h1>
        <p style={{ color: '#64748b', fontSize: '14px', marginTop: '4px', marginBottom: 0 }}>
          Configure event-driven business rules, dynamic resolvers, webhooks, and auto-join actions.
        </p>
      </div>

      {/* DataList / DataTable from Core UI */}
      <DataTable
        columns={columns as any}
        data={rules}
        searchVal={search}
        setSearchVal={onSearchChange}
        searchPlaceholder="Search rules, triggers, tags..."
        pageSize={pageSize}
        setPageSize={onPageSizeChange}
        currentPage={page}
        setCurrentPage={onPageChange}
        totalItems={totalCount}
        onExportAll={onExportAll}
        loading={loading}
        onRowClick={(row: RuleDefinition) => row.id && onEditClick(row.id)}
        filterDropdowns={
          <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
            {['ALL', 'ACTIVE', 'INACTIVE'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => onStatusFilterChange(st)}
                style={{
                  padding: '6px 14px',
                  borderRadius: '8px',
                  border: '1px solid #e2e8f0',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  backgroundColor: statusFilter === st ? '#2563eb' : '#ffffff',
                  color: statusFilter === st ? '#ffffff' : '#64748b',
                  transition: 'all 0.15s ease',
                  boxShadow: statusFilter === st ? '0 1px 2px rgba(37,99,235,0.2)' : 'none'
                }}
              >
                {st.charAt(0) + st.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
        }
        actionButton={
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <Button
              variant="secondary"
              onClick={() => onViewLogs()}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            >
              <FileTextIcon size={14} />
              Audit Logs
            </Button>
            <Button
              variant="primary"
              onClick={onCreateClick}
            >
              + Create Rule
            </Button>
          </div>
        }
      />
    </div>
  );
};
