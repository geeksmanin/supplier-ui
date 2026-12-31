import { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { apiClient } from '@geeksman/core-ui';
import { ticketingClient } from '../../api/ticketingClient';
import {
  resolveTicketPriority,
  resolveTicketCallerPhone,
  resolveTicketSubscriptionName,
  resolveTicketOrgName,
  extractStringField,
} from '../../utils/ticketMetadata';

export interface StaffTicketItem {
  id: string;
  ticket_number: string;
  title: string;
  description?: string;
  category: string;
  status: 'open' | 'in_progress' | 'transferred' | 'resolved' | 'closed' | string;
  priority: 'low' | 'medium' | 'high' | 'urgent' | string;
  visit_required?: boolean;
  created_at: string;
  updated_at?: string;
  customer_id?: string;
  customer_name?: string;
  organisation_name?: string;
  parent_organisation_id?: string;
  parent_organisation_name?: string;
  subscription_id?: string;
  subscription_name?: string;
  reference_type?: string;
  reference_id?: string;
  caller_phone?: string;
  caller_email?: string;
  caller_designation?: string;
  assigned_to_id?: string;
  assigned_to_name?: string;
  team_id?: string;
  team_name?: string;
  thread_id?: string;
  last_reply?: string;
  channel?: string;
}

export interface TicketMetrics {
  totalOpen: number;
  assignedToMe: number;
  inProgress: number;
  urgent: number;
  unreadCount: number;
}

export interface TransferPayload {
  newStaffId?: string;
  newStaffName?: string;
  newTeamId?: string;
  newTeamName?: string;
  reason?: string;
}

export interface PaginatedTicketsResult {
  items: any[];
  page: number;
  perPage: number;
  totalPages: number;
  totalResults: number;
  hasMore: boolean;
}

// Global cross-bundle / cross-module cache to strictly prevent duplicate network calls
interface GlobalMetricsCache {
  timestamp: number;
  data: TicketMetrics;
  staffId?: string;
  inFlight?: Promise<TicketMetrics> | null;
}

const pageCacheMap = new Map<string, { timestamp: number; data: PaginatedTicketsResult }>();
const inFlightRequests = new Map<string, Promise<PaginatedTicketsResult>>();
let lastGlobalTicketFetchTime = 0;

const getGlobalMetricsCache = (): GlobalMetricsCache => {
  const g = globalThis as any;
  if (!g.__GEEKSMAN_TICKETING_METRICS_CACHE__) {
    g.__GEEKSMAN_TICKETING_METRICS_CACHE__ = {
      timestamp: 0,
      data: { totalOpen: 0, assignedToMe: 0, inProgress: 0, urgent: 0, unreadCount: 0 },
      staffId: undefined,
      inFlight: null,
    };
  }
  return g.__GEEKSMAN_TICKETING_METRICS_CACHE__;
};

export function invalidateTicketsCache() {
  pageCacheMap.clear();
  inFlightRequests.clear();
  lastGlobalTicketFetchTime = 0;
  const g = globalThis as any;
  if (g.__GEEKSMAN_TICKETING_METRICS_CACHE__) {
    g.__GEEKSMAN_TICKETING_METRICS_CACHE__.timestamp = 0;
    g.__GEEKSMAN_TICKETING_METRICS_CACHE__.inFlight = null;
  }
}

export async function requestStaffTicketsRaw(params: Record<string, any>) {
  return ticketingClient.get('/tickets', { params });
}

/**
 * Fetches a single page of tickets with proper page & limit parameters,
 * strict 10s cooldown throttling, and in-flight request deduplication.
 * Complies with 1:1 Domain API Route Ownership Standard (Rule 15).
 */
export async function createStaffSupportTicket(payload: Record<string, any>) {
  const res = await ticketingClient.post('/tickets', payload);
  return res.data?.data || res.data;
}

export async function fetchTicketsPage(
  page = 1,
  limit = 100,
  filters?: { ticket_type?: string; visit_required?: boolean; title?: string }
): Promise<PaginatedTicketsResult> {
  const filterKey = filters ? `_tt_${filters.ticket_type || ''}_vr_${filters.visit_required ?? ''}_t_${filters.title || ''}` : '';
  const cacheKey = `page_${page}_limit_${limit}${filterKey}`;
  const now = Date.now();

  // 1. In-memory cache hit for 30s
  const cached = pageCacheMap.get(cacheKey);
  if (cached && now - cached.timestamp < 30000) {
    return cached.data;
  }

  // 2. Strict minimum throttle cooldown: never fire duplicate calls within 10s
  if (now - lastGlobalTicketFetchTime < 10000 && cached) {
    return cached.data;
  }

  // 3. In-flight promise deduplication
  if (inFlightRequests.has(cacheKey)) {
    return inFlightRequests.get(cacheKey)!;
  }

  lastGlobalTicketFetchTime = now;
  const requestPromise = (async () => {
    try {
      const res = await requestStaffTicketsRaw({
        page,
        limit,
        ...(filters?.ticket_type ? { ticket_type: filters.ticket_type } : {}),
        ...(typeof filters?.visit_required === 'boolean' ? { visit_required: String(filters.visit_required) } : {}),
        ...(filters?.title ? { title: filters.title } : {}),
      });
      const list = res?.data?.data || res?.data?.items || res?.data || [];
      const resultItems = Array.isArray(list) ? list : [];
      const pag = res?.data?.pagination_data;
      const totalPages = pag?.total_pages || (resultItems.length === limit ? page + 1 : page);
      const totalResults = typeof pag?.total_results === 'number' ? pag.total_results : resultItems.length;

      const pageResult: PaginatedTicketsResult = {
        items: resultItems,
        page,
        perPage: limit,
        totalPages,
        totalResults,
        hasMore: page < totalPages,
      };

      pageCacheMap.set(cacheKey, { timestamp: Date.now(), data: pageResult });
      return pageResult;
    } catch (err) {
      console.warn('[useStaffTicketing] Fetch tickets warning:', err);
      if (cached) return cached.data;
      return {
        items: [],
        page,
        perPage: limit,
        totalPages: 1,
        totalResults: 0,
        hasMore: false,
      };
    } finally {
      inFlightRequests.delete(cacheKey);
    }
  })();

  inFlightRequests.set(cacheKey, requestPromise);
  return requestPromise;
}

/**
 * Backwards-compatible batch fetcher that delegates to fetchTicketsPage(1, limit).
 */
export async function fetchTicketsInBatches(limit = 100, _deprecatedMax = 2000): Promise<any[]> {
  const res = await fetchTicketsPage(1, limit);
  return res.items;
}

/**
 * Dedicated domain service function to compute live metrics (totalOpen, assignedToMe, urgent, inProgress, unreadCount)
 * across ticket queues using lightweight targeted pagination metadata queries (?limit=1) with 60s deduplication.
 */
export async function fetchTicketMetrics(currentStaffId?: string): Promise<TicketMetrics> {
  const mCache = getGlobalMetricsCache();
  const now = Date.now();

  // Cache metrics for 60 seconds
  if (mCache.timestamp && now - mCache.timestamp < 60000 && (mCache.staffId === currentStaffId || !currentStaffId)) {
    return mCache.data;
  }

  if (mCache.inFlight) {
    return mCache.inFlight;
  }

  mCache.inFlight = (async () => {
    try {
      // 1. Lightweight queries fetching ONLY 1 item each to read backend pagination_data.total_results
      const [openRes, inProgressRes, urgentRes, assignedRes] = await Promise.all([
        requestStaffTicketsRaw({ status: 'open', limit: 1 }).catch(() => null),
        requestStaffTicketsRaw({ status: 'in_progress', limit: 1 }).catch(() => null),
        requestStaffTicketsRaw({ status: 'open', query: 'urgent', limit: 1 }).catch(() => null),
        currentStaffId
          ? requestStaffTicketsRaw({ status: 'open', assigned_to: currentStaffId, limit: 1 }).catch(() => null)
          : Promise.resolve(null),
      ]);

      const totalOpen = Number(openRes?.data?.pagination_data?.total_results ?? 0);
      const inProgress = Number(inProgressRes?.data?.pagination_data?.total_results ?? 0);
      const urgent = Number(urgentRes?.data?.pagination_data?.total_results ?? 0);
      const assignedToMe = Number(assignedRes?.data?.pagination_data?.total_results ?? 0);

      const result: TicketMetrics = {
        totalOpen,
        assignedToMe,
        inProgress,
        urgent,
        unreadCount: 0,
      };

      mCache.data = result;
      mCache.timestamp = Date.now();
      mCache.staffId = currentStaffId;
      return result;
    } catch (err) {
      console.warn('[useStaffTicketing] Failed to fetch ticket metrics:', err);
      return mCache.data;
    } finally {
      mCache.inFlight = null;
    }
  })();

  return mCache.inFlight;
}

export function useStaffTicketing(currentStaffId?: string, autoFetch = true) {
  const [tickets, setTickets] = useState<StaffTicketItem[]>([]);
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalResults, setTotalResults] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [activeTicket, setActiveTicket] = useState<StaffTicketItem | null>(null);

  const fetchTickets = useCallback(
    async (opts?: { page?: number; limit?: number; reset?: boolean }): Promise<StaffTicketItem[]> => {
      const targetPage = opts?.page || 1;
      const targetLimit = opts?.limit || 100;
      const isReset = opts?.reset || targetPage === 1;

      if (isReset) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      try {
        const paginated = await fetchTicketsPage(targetPage, targetLimit);
        const list = paginated.items || [];
        const formatted: StaffTicketItem[] = list.map((item: any, idx: number) => ({
          id: String(item.id || `tck-${idx}`),
          ticket_number: item.ticket_number || item.number || (item.id ? `TCK-${item.id.slice(-6)}` : `TCK-${1000 + idx}`),
          title: item.title || item.subject || 'Support Ticket',
          description: item.description || item.last_message_snippet || '',
          category: item.category || item.metadata?.category || item.ticket_type || item.type || 'General Support',
          status: (item.status || 'open').toLowerCase(),
          priority: resolveTicketPriority(item, 'medium'),
          visit_required: Boolean(item.visit_required ?? item.metadata?.visit_required),
          created_at: item.created_at || new Date().toISOString(),
          updated_at: item.updated_at || item.last_message_at,
          customer_id: item.customer_id || item.owner_id || item.caller_id,
          customer_name: item.customer_name || item.caller_name || item.contact_name || 'Customer',
          organisation_name: resolveTicketOrgName(item),
          subscription_id: extractStringField(item.subscription_id) || extractStringField(item.metadata?.subscription_id),
          subscription_name: resolveTicketSubscriptionName(item),
          reference_type: extractStringField(item.reference_type) || extractStringField(item.metadata?.reference_type),
          reference_id: extractStringField(item.reference_id) || extractStringField(item.metadata?.reference_id),
          caller_phone: resolveTicketCallerPhone(item),
          caller_email: extractStringField(item.caller_email) || extractStringField(item.metadata?.caller_email),
          caller_designation: extractStringField(item.caller_designation) || extractStringField(item.metadata?.caller_designation),
          assigned_to_id: item.assigned_to_id || item.staff_user_id || item.assignee_id,
          assigned_to_name: item.assigned_to_name || item.assignee_name || (item.assigned_to_id ? 'Assigned Staff' : undefined),
          team_id: item.team_id || item.staff_team_id,
          team_name: item.team_name,
          thread_id: item.thread_id || item.id,
          last_reply: item.last_message_snippet || item.last_reply,
          channel: item.channel || 'in_app',
        }));

        setPage(paginated.page);
        setTotalPages(paginated.totalPages);
        setTotalResults(paginated.totalResults);

        if (isReset) {
          setTickets(formatted);
          if (formatted.length > 0) {
            setActiveTicket((prev) => prev || formatted[0]);
          }
          return formatted;
        } else {
          setTickets((prev) => {
            const existingIds = new Set(prev.map((t) => t.id));
            const newItems = formatted.filter((t) => !existingIds.has(t.id));
            return [...prev, ...newItems];
          });
          return formatted;
        }
      } catch (e) {
        console.error('[useStaffTicketing] Failed to fetch tickets:', e);
        return [];
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    []
  );

  const hasMore = useMemo(() => page < totalPages, [page, totalPages]);

  const loadMoreTickets = useCallback(async () => {
    if (loading || loadingMore || !hasMore) return;
    await fetchTickets({ page: page + 1 });
  }, [fetchTickets, page, hasMore, loading, loadingMore]);

  const updateTicketStatus = useCallback(
    async (ticketId: string, newStatus: string): Promise<boolean> => {
      setUpdating(true);
      try {
        await apiClient.put(`/ticketing/tickets/${ticketId}`, { status: newStatus });

        setTickets((prev) =>
          prev.map((t) => (t.id === ticketId ? { ...t, status: newStatus } : t))
        );
        if (activeTicket && activeTicket.id === ticketId) {
          setActiveTicket((prev) => (prev ? { ...prev, status: newStatus } : null));
        }
        return true;
      } catch (err) {
        console.error('[useStaffTicketing] Update status error:', err);
        throw err;
      } finally {
        setUpdating(false);
      }
    },
    [activeTicket]
  );

  const transferTicket = useCallback(
    async (ticketId: string, payload: TransferPayload): Promise<boolean> => {
      setUpdating(true);
      try {
        const body: Record<string, any> = {
          reason: payload.reason || '',
        };
        if (payload.newTeamId !== undefined) {
          body.assigned_team_id = payload.newTeamId;
        }
        if (payload.newStaffId !== undefined) {
          body.assigned_staff_id = payload.newStaffId;
        }

        await apiClient.put(`/ticketing/tickets/${ticketId}`, body);

        setTickets((prev) =>
          prev.map((t) =>
            t.id === ticketId
              ? {
                  ...t,
                  assigned_to_id: payload.newStaffId ?? t.assigned_to_id,
                  assigned_to_name: payload.newStaffName ?? t.assigned_to_name,
                  team_id: payload.newTeamId ?? t.team_id,
                  team_name: payload.newTeamName ?? t.team_name,
                }
              : t
          )
        );

        if (activeTicket && activeTicket.id === ticketId) {
          setActiveTicket((prev) =>
            prev
              ? {
                  ...prev,
                  assigned_to_id: payload.newStaffId ?? prev.assigned_to_id,
                  assigned_to_name: payload.newStaffName ?? prev.assigned_to_name,
                  team_id: payload.newTeamId ?? prev.team_id,
                  team_name: payload.newTeamName ?? prev.team_name,
                }
              : null
          );
        }
        return true;
      } catch (err) {
        console.error('[useStaffTicketing] Transfer error:', err);
        throw err;
      } finally {
        setUpdating(false);
      }
    },
    [activeTicket]
  );

  const metrics: TicketMetrics = useMemo(() => {
    let totalOpen = 0;
    let assignedToMe = 0;
    let inProgress = 0;
    let urgent = 0;
    let unreadCount = 0;

    for (const t of tickets) {
      const s = (t.status || '').toLowerCase();
      const p = (t.priority || '').toLowerCase();

      if (s === 'open' || s === 'transferred') totalOpen++;
      if (s === 'in_progress') inProgress++;
      if (p === 'urgent' || p === 'high') urgent++;

      const itemUnread = Number((t as any).unread_count || (t as any).unreadCount || (t as any).unreads || 0);
      if (itemUnread > 0) {
        unreadCount += itemUnread;
      }

      if (currentStaffId && (t.assigned_to_id === currentStaffId || t.assigned_to_name === currentStaffId)) {
        assignedToMe++;
      }
    }

    return { totalOpen, assignedToMe, inProgress, urgent, unreadCount };
  }, [tickets, currentStaffId]);

  const hasFetchedRef = useRef(false);
  useEffect(() => {
    if (autoFetch && !hasFetchedRef.current) {
      hasFetchedRef.current = true;
      fetchTickets();
    }
  }, [autoFetch, fetchTickets]);

  const fetchTicketDetail = useCallback(async (ticketId: string): Promise<any> => {
    try {
      const res = await apiClient.get('/ticketing/tickets/detail', { params: { id: ticketId } });
      return res?.data?.data || res?.data || null;
    } catch (e) {
      console.warn(`Failed to fetch ticket detail ${ticketId}:`, e);
      return null;
    }
  }, []);

  const updateTicket = useCallback(async (ticketId: string, payload: any): Promise<any> => {
    try {
      const res = await apiClient.put(`/ticketing/tickets/${ticketId}`, payload);
      return res?.data?.data || res?.data || null;
    } catch (e) {
      console.warn(`Failed to update ticket ${ticketId}:`, e);
      throw e;
    }
  }, []);

  const deleteTicket = useCallback(async (ticketId: string): Promise<boolean> => {
    setUpdating(true);
    try {
      await apiClient.delete(`/ticketing/tickets/${ticketId}`);
      invalidateTicketsCache();
      setTickets((prev) => prev.filter((t) => t.id !== ticketId));
      if (activeTicket && activeTicket.id === ticketId) {
        setActiveTicket(null);
      }
      return true;
    } catch (e) {
      console.warn(`Failed to delete ticket ${ticketId}:`, e);
      throw e;
    } finally {
      setUpdating(false);
    }
  }, [activeTicket]);

  return {
    tickets,
    page,
    totalPages,
    totalResults,
    hasMore,
    loading,
    loadingMore,
    updating,
    metrics,
    activeTicket,
    setActiveTicket,
    fetchTickets,
    loadMoreTickets,
    fetchTicketDetail,
    updateTicket,
    deleteTicket,
    updateTicketStatus,
    transferTicket,
  };
}
