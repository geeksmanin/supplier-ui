import { useCallback } from 'react';
import { apiClient } from '@geeksman/core-ui';

/**
 * Fetches a single customer ticket record by ID for targeted realtime notification updates.
 */
export function useCustomerTicketDetail() {
  const fetchCustomerTicketDetail = useCallback(async (ticketId: string): Promise<any | null> => {
    if (!ticketId) return null;
    try {
      const res = await apiClient.get('/ticketing/customer/tickets/detail', {
        params: { id: ticketId },
      });
      return res.data?.data || res.data || null;
    } catch (err) {
      console.warn('[CustomerTicketDetail] Failed to fetch single ticket detail:', err);
      return null;
    }
  }, []);

  return { fetchCustomerTicketDetail };
}
