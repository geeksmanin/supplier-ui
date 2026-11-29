import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button, DataTable, useMediaQuery, ViewIcon, EditIcon, DeleteIcon, ConfirmModal, useListKeyboardShortcuts, Select } from '@geeksman/core-ui';
import type { Column } from '@geeksman/core-ui';
import { ticketingClient } from '../../api/ticketingClient';
import type { Ticket, TicketStatus } from '../../types/ticket';
import { TicketForm } from '../TicketForm/TicketForm';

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

export const TicketList: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  useListKeyboardShortcuts({
    onCreateNew: () => navigate(`/tickets/new${window.location.search}`)
  });

  const isDesktop = useMediaQuery('(min-width: 768px)');
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // DataTable States
  const currentPage = Number(searchParams.get('page')) || 1;
  const pageSize = Number(searchParams.get('limit')) || 10;
  const searchQuery = searchParams.get('search') || '';
  const assignmentStatus = searchParams.get('assignment_status') || 'all';

  const setAssignmentStatus = (val: string) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      if (val && val !== 'all') next.set('assignment_status', val);
      else next.delete('assignment_status');
      next.set('page', '1');
      return next;
    }, { replace: true });
  };

  const columnFilters = useMemo(() => {
    const filters: Record<string, string> = {};
    for (const [key, value] of searchParams.entries()) {
      if (key.startsWith('col_')) {
        filters[key.substring(4)] = value;
      }
    }
    return filters;
  }, [searchParams]);

  const setCurrentPage = (val: number) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      next.set('page', String(val));
      return next;
    }, { replace: true });
  };

  const setPageSize = (val: number) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      next.set('limit', String(val));
      next.set('page', '1');
      return next;
    }, { replace: true });
  };

  const setSearchQuery = (val: string) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      if (val) next.set('search', val);
      else next.delete('search');
      next.set('page', '1');
      return next;
    }, { replace: true });
  };

  const setColumnFilters = (filters: any) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      for (const key of Array.from(next.keys())) {
        if (key.startsWith('col_')) {
          next.delete(key);
        }
      }
      const resolved = typeof filters === 'function' ? filters(columnFilters) : filters;
      for (const [key, value] of Object.entries(resolved)) {
        if (value) {
          next.set(`col_${key}`, String(value));
        }
      }
      next.set('page', '1');
      return next;
    }, { replace: true });
  };

  const highlightedId = searchParams.get('highlightedId');

  useEffect(() => {
    if (highlightedId && tickets.length > 0) {
      const element = document.getElementById(`row-${highlightedId}`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        element.classList.add('row-flash-highlight');
        const timer = setTimeout(() => {
          element.classList.remove('row-flash-highlight');
          setSearchParams(prev => {
            const next = new URLSearchParams(prev);
            next.delete('highlightedId');
            return next;
          }, { replace: true });
        }, 2000);
        return () => clearTimeout(timer);
      }
    }
  }, [highlightedId, tickets, setSearchParams]);

  // Sidebar Drawer State
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState<'create' | 'edit'>('create');
  const [activeTicketId, setActiveTicketId] = useState<string | undefined>(undefined);

  // Delete Confirm Modal State
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [ticketToDelete, setTicketToDelete] = useState<string | null>(null);

  const fetchTickets = async () => {
    setLoading(true);
    setError('');
    try {
      const params: Record<string, string> = {};
      if (searchQuery) params.title = searchQuery;
      if (columnFilters.status) params.status = columnFilters.status;
      if (columnFilters.title) params.title = columnFilters.title;
      if (columnFilters.description) params.description = columnFilters.description;
      if (columnFilters.assigned_to) params.assigned_to = columnFilters.assigned_to;
      if (columnFilters.created_by) params.created_by = columnFilters.created_by;
      if (assignmentStatus && assignmentStatus !== 'all') {
        params.assignment_status = assignmentStatus;
      }

      const res = await ticketingClient.get('/tickets', { params });
      setTickets(res.data?.data || []);
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to load tickets');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, [searchQuery, columnFilters, assignmentStatus]);

  const handleOpenCreate = () => {
    navigate(`/tickets/new${window.location.search}`);
  };

  const handleOpenEdit = (ticket: Ticket) => {
    navigate(`/tickets/${ticket.id}/edit${window.location.search}`);
  };

  const handleOpenView = (ticket: Ticket) => {
    navigate(`/tickets/${ticket.id}`);
  };

  const handleDeleteClick = (id: string) => {
    setTicketToDelete(id);
    setIsConfirmOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!ticketToDelete) return;
    try {
      await ticketingClient.delete(`/tickets/${ticketToDelete}`);
      fetchTickets();
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to delete ticket');
    } finally {
      setIsConfirmOpen(false);
      setTicketToDelete(null);
    }
  };

  const headerStyle: React.CSSProperties = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1.5rem',
    flexWrap: 'wrap',
    gap: '1rem',
  };

  const columns: Column<Ticket>[] = [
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
            onClick={() => handleOpenView(row)}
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
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
            }}
            onMouseEnter={e => {
              e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)';
              e.currentTarget.style.color = 'var(--text-primary)';
              e.currentTarget.style.borderColor = 'var(--border-color-hover)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.backgroundColor = 'var(--bg-secondary)';
              e.currentTarget.style.color = 'var(--text-secondary)';
              e.currentTarget.style.borderColor = 'var(--border-color)';
            }}
            title="View Details"
          >
            <ViewIcon width="14" height="14" />
          </button>
          <button
            type="button"
            onClick={() => handleOpenEdit(row)}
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
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
            }}
            onMouseEnter={e => {
              e.currentTarget.style.backgroundColor = '#7c3aed';
              e.currentTarget.style.color = '#ffffff';
              e.currentTarget.style.borderColor = '#7c3aed';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.backgroundColor = '#f5f3ff';
              e.currentTarget.style.color = '#7c3aed';
              e.currentTarget.style.borderColor = '#ddd6fe';
            }}
            title="Edit"
          >
            <EditIcon width="14" height="14" />
          </button>
          <button
            type="button"
            onClick={() => handleDeleteClick(row.id)}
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
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
            }}
            onMouseEnter={e => {
              e.currentTarget.style.backgroundColor = '#ef4444';
              e.currentTarget.style.color = '#ffffff';
              e.currentTarget.style.borderColor = '#ef4444';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.backgroundColor = '#fef2f2';
              e.currentTarget.style.color = '#ef4444';
              e.currentTarget.style.borderColor = '#fecaca';
            }}
            title="Delete"
          >
            <DeleteIcon width="14" height="14" />
          </button>
        </div>
      ),
    },
  ];

  const sidebarStyles: React.CSSProperties = isDesktop ? {
    position: 'fixed',
    top: 0,
    right: 0,
    width: '460px',
    height: '100vh',
    backgroundColor: 'var(--bg-secondary)',
    boxShadow: '-4px 0 15px rgba(0, 0, 0, 0.1)',
    zIndex: 1000,
    display: 'flex',
    flexDirection: 'column',
    borderLeft: '1px solid var(--border-color)',
    animation: 'slideInRight-ticket 0.25s ease-out'
  } : {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'var(--bg-secondary)',
    zIndex: 1000,
    display: 'flex',
    flexDirection: 'column',
    overflowY: 'auto'
  };

  const backdropStyles: React.CSSProperties = isDesktop ? {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    backdropFilter: 'blur(4px)',
    zIndex: 999
  } : {};

  return (
    <div>
      <div style={headerStyle}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0, fontFamily: 'Outfit, sans-serif' }}>Tickets</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', margin: '0.25rem 0 0' }}>
            Tenant: {localStorage.getItem('tenant_code') || '—'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <Select
            value={assignmentStatus}
            onChange={(v) => setAssignmentStatus(v as string)}
            options={[
              { value: 'all', label: 'All Assignments' },
              { value: 'unassigned_admin', label: 'Unassigned (Admin)' },
              { value: 'unassigned_manager', label: 'Unassigned (Team Manager)' },
              { value: 'assigned_to_me', label: 'Assigned to Me' },
              { value: 'assigned_to_my_team', label: 'Assigned to My Team(s)' }
            ]}
          />
          <Button onClick={handleOpenCreate}>+ New ticket</Button>
        </div>
      </div>

      {error && (
        <div style={{ padding: '1rem', marginBottom: '1rem', backgroundColor: '#fef2f2', color: 'var(--danger)', borderRadius: 'var(--radius-md)' }}>
          {error}
        </div>
      )}

      <DataTable
        columns={columns}
        data={tickets}
        searchVal={searchQuery}
        setSearchVal={setSearchQuery}
        searchPlaceholder="Search tickets..."
        pageSize={pageSize}
        setPageSize={setPageSize}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        totalItems={tickets.length}
        onRefresh={fetchTickets}
        loading={loading}
        columnFilters={columnFilters}
        setColumnFilters={setColumnFilters}
        onRowClick={handleOpenView}
      />

      <style>{`
        @keyframes slideInRight-ticket {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
      `}</style>

      {isDrawerOpen && (
        <>
          {isDesktop && <div style={backdropStyles} onClick={() => setIsDrawerOpen(false)} />}
          <div style={sidebarStyles}>
            <div style={{
              padding: '1.25rem 1.5rem',
              borderBottom: '1px solid var(--border-color)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              backgroundColor: 'var(--bg-tertiary)'
            }}>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, fontFamily: 'Outfit, sans-serif' }}>
                {drawerMode === 'create' ? 'New Ticket' : 'Edit Ticket'}
              </h3>
              <button
                onClick={() => setIsDrawerOpen(false)}
                style={{ border: 'none', background: 'none', fontSize: '1.5rem', cursor: 'pointer', color: 'var(--text-secondary)' }}
              >
                &times;
              </button>
            </div>
            <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem' }}>
              <TicketForm
                mode={drawerMode}
                ticketId={activeTicketId}
                hideHeader
                onSuccess={() => {
                  setIsDrawerOpen(false);
                  fetchTickets();
                }}
                onCancel={() => setIsDrawerOpen(false)}
              />
            </div>
          </div>
        </>
      )}

      <ConfirmModal
        isOpen={isConfirmOpen}
        title="Delete Ticket"
        message="Are you sure you want to delete this ticket? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          setIsConfirmOpen(false);
          setTicketToDelete(null);
        }}
      />
    </div>
  );
};
