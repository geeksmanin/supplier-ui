import { useState, useCallback } from 'react';
import { apiClient, useToast } from '@geeksman/core-ui';
import { QueryTypeItem } from '../types/customerSupport';

export interface CustomerTicket {
  id: string;
  ticket_number?: string;
  title: string;
  description?: string;
  status: string;
  priority?: string;
  created_at?: string;
  [key: string]: any;
}

export interface FetchCustomerTicketsParams {
  page?: number;
  limit?: number;
  query?: string;
  status?: string;
}

export interface CustomerTicketsResult {
  items: CustomerTicket[];
  total: number;
  page: number;
  hasMore: boolean;
}

export const findTicketByReference = (params: { reference_type: string; reference_id: string }) =>
  apiClient.get('/ticketing/tickets', { params });

export const fetchTicketActivities = (id: string) =>
  apiClient.get('/ticketing/tickets/detail/activities', { params: { id } });

export function useCustomerTickets() {
  const [loading, setLoading] = useState(false);
  const [tickets, setTickets] = useState<CustomerTicket[]>([]);
  const { showToast } = useToast();

  const fetchCustomerTickets = useCallback(
    async (params?: FetchCustomerTicketsParams): Promise<CustomerTicketsResult> => {
      setLoading(true);
      try {
        const queryParams: Record<string, any> = {};
        if (params?.page) queryParams.page = params.page;
        if (params?.limit) queryParams.limit = params.limit;
        if (params?.query) queryParams.query = params.query;
        if (params?.status && params.status !== 'ALL') queryParams.status = params.status;

        const res = await apiClient.get('/ticketing/customer/tickets', { params: queryParams });
        const list: CustomerTicket[] = res.data?.data || (Array.isArray(res.data) ? res.data : []);
        const pagination = res.data?.pagination_data || res.data?.pagination;
        const total = Number(
          pagination?.total_results ??
          pagination?.TotalResults ??
          pagination?.total ??
          list.length
        );
        const page = Number(
          pagination?.current_page ??
          pagination?.CurrentPage ??
          params?.page ??
          1
        );
        const limit = Number(
          pagination?.per_page ??
          pagination?.PerPage ??
          params?.limit ??
          20
        );
        const totalPages = Number(
          pagination?.total_pages ??
          pagination?.TotalPages ??
          (limit > 0 ? Math.ceil(total / limit) : 1)
        );
        const hasMore =
          pagination?.next_page !== undefined && pagination?.next_page !== null
            ? Number(pagination.next_page) > 0
            : page < totalPages;

        setTickets(list);
        return {
          items: list,
          total,
          page,
          hasMore,
        };
      } catch (err) {
        console.error('[CustomerTickets] Failed to fetch tickets:', err);
        return { items: [], total: 0, page: 1, hasMore: false };
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const fetchCustomerQueryTypes = useCallback(async (): Promise<QueryTypeItem[]> => {
    try {
      const res = await apiClient.get('/ticketing/customer/tickets/query-types');
      const list = res.data?.data || res.data || [];
      return Array.isArray(list) ? list : [];
    } catch (err) {
      console.warn('[CustomerTickets] Failed to fetch query types:', err);
      return [];
    }
  }, []);

  const createCustomerTicket = useCallback(async (payload: any): Promise<CustomerTicket | null> => {
    setLoading(true);
    try {
      const res = await apiClient.post('/ticketing/customer/tickets', payload);
      const created = res.data?.data || res.data;
      showToast('Support ticket created successfully', 'success');
      await fetchCustomerTickets();
      return created;
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to create ticket';
      showToast(msg, 'error');
      console.error('[CustomerTickets] Failed to create ticket:', err);
      return null;
    } finally {
      setLoading(false);
    }
  }, [fetchCustomerTickets, showToast]);

  const updateCustomerTicket = useCallback(
    async (ticketId: string, payload: any): Promise<CustomerTicket | null> => {
      setLoading(true);
      try {
        const res = await apiClient.put(`/ticketing/customer/tickets/${ticketId}`, payload);
        const updated = res.data?.data || res.data;
        showToast('Ticket updated successfully', 'success');
        await fetchCustomerTickets();
        return updated;
      } catch (err: any) {
        const msg = err.response?.data?.message || 'Failed to update ticket';
        showToast(msg, 'error');
        console.error('[CustomerTickets] Failed to update ticket:', err);
        return null;
      } finally {
        setLoading(false);
      }
    },
    [fetchCustomerTickets, showToast]
  );

  return {
    loading,
    tickets,
    fetchCustomerTickets,
    fetchCustomerQueryTypes,
    createCustomerTicket,
    updateCustomerTicket,
  };
}
