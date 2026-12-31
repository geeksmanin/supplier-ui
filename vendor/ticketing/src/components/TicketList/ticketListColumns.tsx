import React from 'react';
import { ViewIcon, EditIcon, DeleteIcon } from '@geeksman/core-ui';
import type { Column } from '@geeksman/core-ui';
import type { Ticket, TicketStatus } from '../../types/ticket';

const statusBadge = (status: TicketStatus): React.CSSProperties => {
  const colors: Record<TicketStatus, { bg: string; text: string }> = {
    open: { bg: '#eff6ff', text: '#1d4ed8' },
    in_progress: { bg: '#fffbeb', text: '#b45309' },
    resolved: { bg: '#f0fdf4', text: '#15803d' },
    closed: { bg: '#f1f5f9', text: '#475569' },
    archived: { bg: '#f1f5f9', text: '#64748b' },
  };
  const c = colors[status] || colors.open;
  return {
    display: 'inline-block',
    padding: '0.2rem 0.5rem',
    borderRadius: '100px',
    fontSize: '0.75rem',
    fontWeight: 600,
    backgroundColor: c.bg,
    color: c.text,
  };
};

export function createTicketListColumns(opts: {
  currentPage: number;
  pageSize: number;
  onView: (ticket: Ticket) => void;
  onEdit: (ticket: Ticket) => void;
  onDelete: (id: string) => void;
}): Column<Ticket>[] {
  const { currentPage, pageSize, onView, onEdit, onDelete } = opts;

  return [
    {
      key: 'index',
      label: '#',
      width: '60px',
      render: (_, __, idx) => (currentPage - 1) * pageSize + idx + 1,
    },
    {
      key: 'title',
      label: 'Title',
      sortable: true,
      filterType: 'text',
      filterPlaceholder: 'Search title...',
      render: (val, row) => (
        <div>
          <div style={{ fontWeight: 650, color: 'var(--text-primary)' }}>{val}</div>
          <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.35rem', marginTop: '0.2rem' }}>
            {(row.subscription_name || row.subscription_id) && (
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.78rem' }}>
                {row.subscription_name || row.subscription_id}
              </span>
            )}
            {row.brand_ids && row.brand_ids.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem' }}>
                {row.brand_ids.map((bId) => (
                  <span
                    key={bId}
                    style={{
                      padding: '0.1rem 0.4rem',
                      backgroundColor: '#eff6ff',
                      color: '#1d4ed8',
                      border: '1px solid #bfdbfe',
                      borderRadius: '4px',
                      fontSize: '0.72rem',
                      fontWeight: 600,
                    }}
                  >
                    🏷️ {bId}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      ),
    },
    {
      key: 'description',
      label: 'Description',
      sortable: true,
      filterType: 'text',
      filterPlaceholder: 'Search desc...',
      render: (val) => val || '—',
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      filterType: 'select',
      filterOptions: [
        { label: 'Open', value: 'open' },
        { label: 'In Progress', value: 'in_progress' },
        { label: 'Resolved', value: 'resolved' },
        { label: 'Closed', value: 'closed' },
      ],
      render: (val: TicketStatus) => <span style={statusBadge(val)}>{val.replace('_', ' ')}</span>,
    },
    {
      key: 'payment_status',
      label: 'Payment Status',
      sortable: true,
      filterType: 'select',
      filterOptions: [
        { label: 'Paid', value: 'paid' },
        { label: 'Unpaid', value: 'unpaid' },
      ],
      render: (val: string) => {
        if (!val) {
          return <span style={{ color: '#94a3b8' }}>—</span>;
        }
        const isPaid = val.toLowerCase() === 'paid' || val.toLowerCase() === 'success';
        return (
          <span
            style={{
              display: 'inline-block',
              padding: '0.2rem 0.55rem',
              borderRadius: '100px',
              fontSize: '0.75rem',
              fontWeight: 700,
              backgroundColor: isPaid ? '#dcfce7' : '#fee2e2',
              color: isPaid ? '#15803d' : '#b91c1c',
              border: isPaid ? '1px solid #bbf7d0' : '1px solid #fecaca',
            }}
          >
            {isPaid ? 'Paid' : 'Unpaid'}
          </span>
        );
      },
    },
    {
      key: 'created_by',
      label: 'Ticket Raiser',
      sortable: true,
      filterType: 'text',
      filterPlaceholder: 'Search raiser...',
      render: (val) => val?.name || '—',
    },
    {
      key: 'assigned_team_name',
      label: 'Assigned Team',
      sortable: true,
      filterType: 'text',
      filterPlaceholder: 'Search team...',
      render: (_, row) => row.assigned_team_name || '—',
    },
    {
      key: 'assigned_to',
      label: 'Assigned',
      sortable: true,
      filterType: 'text',
      filterPlaceholder: 'Search assignee...',
      render: (val) => val?.name || '—',
    },
    {
      key: 'updated_at',
      label: 'Updated',
      sortable: true,
      render: (val) => (val ? new Date(val).toLocaleDateString() : '—'),
    },
    {
      key: 'action',
      label: 'Actions',
      align: 'center',
      width: '120px',
      render: (_, row) => (
        <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', justifyContent: 'center' }}>
          <button
            type="button"
            onClick={() => onView(row)}
            style={{
              backgroundColor: 'var(--bg-secondary)',
              border: '1px solid var(--border-color)',
              cursor: 'pointer',
              color: 'var(--text-secondary)',
              padding: '0.35rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '8px',
              transition: 'all 0.15s ease',
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
            }}
            title="View Details"
          >
            <ViewIcon width="14" height="14" />
          </button>
          <button
            type="button"
            onClick={() => onEdit(row)}
            style={{
              backgroundColor: '#f5f3ff',
              border: '1px solid #ddd6fe',
              cursor: 'pointer',
              color: '#7c3aed',
              padding: '0.35rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '8px',
              transition: 'all 0.15s ease',
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
            }}
            title="Edit"
          >
            <EditIcon width="14" height="14" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(row.id)}
            style={{
              backgroundColor: '#fef2f2',
              border: '1px solid #fecaca',
              cursor: 'pointer',
              color: '#ef4444',
              padding: '0.35rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '8px',
              transition: 'all 0.15s ease',
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
            }}
            title="Delete"
          >
            <DeleteIcon width="14" height="14" />
          </button>
        </div>
      ),
    },
  ];
}
