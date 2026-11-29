import { ticketingClient } from './ticketingClient';
import type { QueryType, SubqueryType } from '../types/ticket';

export async function fetchQueryTypes(): Promise<QueryType[]> {
  try {
    const res = await ticketingClient.get('/tickets/query-types');
    return res.data?.data || [];
  } catch (err) {
    console.error('Failed to fetch query types', err);
    return [];
  }
}

export async function createQueryType(payload: Partial<QueryType>): Promise<QueryType> {
  const res = await ticketingClient.post('/tickets/query-types', payload);
  return res.data?.data;
}

export async function updateQueryType(id: string, payload: Partial<QueryType>): Promise<QueryType> {
  const res = await ticketingClient.put(`/tickets/query-types/${id}`, payload);
  return res.data?.data;
}

export async function deleteQueryType(id: string): Promise<void> {
  await ticketingClient.delete(`/tickets/query-types/${id}`);
}

export async function createSubqueryType(payload: Partial<SubqueryType>): Promise<SubqueryType> {
  const res = await ticketingClient.post('/tickets/subqueries', payload);
  return res.data?.data;
}

export async function updateSubqueryType(id: string, payload: Partial<SubqueryType>): Promise<SubqueryType> {
  const res = await ticketingClient.put(`/tickets/subqueries/${id}`, payload);
  return res.data?.data;
}

export async function deleteSubqueryType(id: string): Promise<void> {
  await ticketingClient.delete(`/tickets/subqueries/${id}`);
}
