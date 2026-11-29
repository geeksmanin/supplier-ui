import { ticketingClient } from './ticketingClient';
import type { SupportLevel } from '../types/ticket';

export const fetchSupportLevels = async (): Promise<SupportLevel[]> => {
  try {
    const res = await ticketingClient.get('/tickets/support-levels');
    const data = res.data?.data;
    if (Array.isArray(data)) {
      return data;
    }
  } catch (err) {
    console.error('Failed to fetch support levels from API:', err);
  }
  return [];
};

export const createSupportLevel = async (
  payload: Omit<SupportLevel, 'id' | 'created_at'>
): Promise<SupportLevel> => {
  const res = await ticketingClient.post('/tickets/support-levels', payload);
  return res.data?.data;
};

export const updateSupportLevel = async (
  id: string,
  payload: Partial<SupportLevel>
): Promise<SupportLevel> => {
  const res = await ticketingClient.put(`/tickets/support-levels/${id}`, payload);
  return res.data?.data;
};

export const deleteSupportLevel = async (id: string): Promise<void> => {
  await ticketingClient.delete(`/tickets/support-levels/${id}`);
};
