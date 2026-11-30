import { ticketingClient } from './ticketingClient';
import type { FilterTab, CreateFilterTabPayload, UpdateFilterTabPayload } from '../types/ticket';

export const fetchFilterTabs = async (): Promise<FilterTab[]> => {
  try {
    const res = await ticketingClient.get('/tickets/filter-tabs');
    const data = res.data?.data;
    if (Array.isArray(data)) {
      return data;
    }
  } catch (err) {
    console.error('Failed to fetch filter tabs from API:', err);
  }
  return [];
};

export const createFilterTab = async (
  payload: CreateFilterTabPayload
): Promise<FilterTab> => {
  const res = await ticketingClient.post('/tickets/filter-tabs', payload);
  return res.data?.data;
};

export const updateFilterTab = async (
  id: string,
  payload: UpdateFilterTabPayload
): Promise<FilterTab> => {
  const res = await ticketingClient.put(`/tickets/filter-tabs/${id}`, payload);
  return res.data?.data;
};

export const deleteFilterTab = async (id: string): Promise<void> => {
  await ticketingClient.delete(`/tickets/filter-tabs/${id}`);
};
