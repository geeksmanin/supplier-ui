import { useState, useCallback, useEffect } from 'react';
import { apiClient } from '@geeksman/core-ui';
import { requestStaffTicketsRaw } from '../../hooks/useStaffTicketing';

export interface CustomerTicketItem {
  id: string;
  ticket_number: string;
  title: string;
  description?: string;
  category: string;
  status: string;
  priority: string;
  created_at: string;
  updated_at?: string;
  last_reply?: string;
}

export interface CreateTicketPayload {
  title: string;
  description: string;
  category?: string;
  priority?: string;
}

export function useTicketingAgent(customerId?: string) {
  const [tickets, setTickets] = useState<CustomerTicketItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState<boolean>(false);

  const fetchTickets = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let res: any;
      try {
        res = await requestStaffTicketsRaw({ limit: 50 });
      } catch (e) {
        res = await apiClient.get('/tickets', {
          params: { limit: 50 },
        });
      }
      const data = res?.data?.data || res?.data || [];
      const list = Array.isArray(data) ? data : data?.items || [];
      const mapped: CustomerTicketItem[] = list.map((t: any) => ({
        id: String(t.id),
        ticket_number: t.ticket_number || t.number || `TCK-${t.id}`,
        title: t.title || t.subject || 'Support Ticket',
        description: t.description || '',
        category: t.category || t.query_type || 'Support',
        status: t.status || 'open',
        priority: t.priority || 'medium',
        created_at: t.created_at || new Date().toISOString(),
        updated_at: t.updated_at,
      }));
      setTickets(mapped);
      return mapped;
    } catch (err: any) {
      console.warn('Failed to load tickets:', err);
      setError(err?.message || 'Failed to load tickets');
      setTickets([]);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const createTicket = useCallback(
    async (payload: CreateTicketPayload): Promise<CustomerTicketItem> => {
      setCreating(true);
      try {
        const body = {
          title: payload.title,
          description: payload.description || payload.title,
          category: payload.category || 'General Support',
          priority: payload.priority || 'medium',
          source: 'customer_portal_ticket_agent',
        };

        let res: any;
        try {
          res = await apiClient.post('/ticketing/tickets', body);
        } catch (e) {
          res = await apiClient.post('/tickets', body);
        }
        const created = res?.data?.data || res?.data || {};

        const newTicket: CustomerTicketItem = {
          id: String(created.id || Date.now()),
          ticket_number: created.ticket_number || created.number || `TCK-${Math.floor(1000 + Math.random() * 9000)}`,
          title: created.title || payload.title,
          description: created.description || payload.description,
          category: created.category || payload.category || 'General Support',
          status: created.status || 'open',
          priority: created.priority || payload.priority || 'medium',
          created_at: created.created_at || new Date().toISOString(),
        };

        setTickets((prev) => [newTicket, ...prev]);
        return newTicket;
      } finally {
        setCreating(false);
      }
    },
    []
  );

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  return {
    tickets,
    loading,
    error,
    creating,
    fetchTickets,
    createTicket,
  };
}
