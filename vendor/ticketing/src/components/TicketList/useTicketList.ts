import { useEffect, useState, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useListKeyboardShortcuts } from '@geeksman/core-ui';
import { ticketingClient } from '../../api/ticketingClient';
import type { Ticket } from '../../types/ticket';

export function useTicketList() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  useListKeyboardShortcuts({
    onCreateNew: () => navigate(`/tickets/new${window.location.search}`),
  });

  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [ticketToDelete, setTicketToDelete] = useState<string | null>(null);

  const currentPage = Number(searchParams.get('page')) || 1;
  const pageSize = Number(searchParams.get('limit')) || 10;
  const searchQuery = searchParams.get('search') || '';
  const assignmentStatus = searchParams.get('assignment_status') || 'all';
  const highlightedId = searchParams.get('highlightedId');

  const setAssignmentStatus = (val: string) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (val && val !== 'all') next.set('assignment_status', val);
        else next.delete('assignment_status');
        next.set('page', '1');
        return next;
      },
      { replace: true },
    );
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
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set('page', String(val));
        return next;
      },
      { replace: true },
    );
  };

  const setPageSize = (val: number) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set('limit', String(val));
        next.set('page', '1');
        return next;
      },
      { replace: true },
    );
  };

  const setSearchQuery = (val: string) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (val) next.set('search', val);
        else next.delete('search');
        next.set('page', '1');
        return next;
      },
      { replace: true },
    );
  };

  const setColumnFilters = (filters: any) => {
    setSearchParams(
      (prev) => {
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
      },
      { replace: true },
    );
  };

  useEffect(() => {
    if (highlightedId && tickets.length > 0) {
      const element = document.getElementById(`row-${highlightedId}`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        element.classList.add('row-flash-highlight');
        const timer = setTimeout(() => {
          element.classList.remove('row-flash-highlight');
          setSearchParams(
            (prev) => {
              const next = new URLSearchParams(prev);
              next.delete('highlightedId');
              return next;
            },
            { replace: true },
          );
        }, 2000);
        return () => clearTimeout(timer);
      }
    }
  }, [highlightedId, tickets, setSearchParams]);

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

  const handleOpenCreate = () => navigate(`/tickets/new${window.location.search}`);
  const handleOpenEdit = (ticket: Ticket) => navigate(`/tickets/${ticket.id}/edit${window.location.search}`);
  const handleOpenView = (ticket: Ticket) => navigate(`/tickets/${ticket.id}`);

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

  const handleCancelDelete = () => {
    setIsConfirmOpen(false);
    setTicketToDelete(null);
  };

  return {
    tickets,
    loading,
    error,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    searchQuery,
    setSearchQuery,
    assignmentStatus,
    setAssignmentStatus,
    columnFilters,
    setColumnFilters,
    isConfirmOpen,
    fetchTickets,
    handleOpenCreate,
    handleOpenEdit,
    handleOpenView,
    handleDeleteClick,
    handleConfirmDelete,
    handleCancelDelete,
  };
}
