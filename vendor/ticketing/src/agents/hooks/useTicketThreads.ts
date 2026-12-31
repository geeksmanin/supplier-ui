import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { apiClient, getCurrentUser, registerNotificationConsumer, getThreadTransport } from '@geeksman/core-ui';

const requestSamwadThreads = (params?: Record<string, any>) =>
  getThreadTransport().requestThreads(params);
import { fetchTicketsPage } from './useStaffTicketing';
import {
  resolveTicketPriority,
  resolveTicketCallerPhone,
  resolveTicketSubscriptionName,
  resolveTicketOrgName,
  extractStringField,
} from '../../utils/ticketMetadata';
import {
  saveCachedConversations,
  getCachedConversations,
  upsertCachedConversation,
  deleteCachedConversation,
  subscribeToDB,
} from '@geeksman/comments';
import {
  getCachedTicketThreadsFromSQLite,
  upsertTicketThreadsToSQLite,
  deleteTicketThreadFromSQLite,
  getTicketThreadMetricsFromSQLite,
  getCachedTasksFromSQLite,
} from '../../utils/ticketingLocalDB';

export interface TicketThreadItem {
  id: string;
  type: string;
  entity_type?: string;
  entity_id?: string;
  ticket_number: string;
  title: string;
  description?: string;
  status: 'open' | 'in_progress' | 'resolved' | 'closed' | string;
  priority: 'low' | 'medium' | 'normal' | 'high' | 'urgent' | string;
  visit_required?: boolean;
  channel?: string;
  assignee_id?: string;
  assigned_staff_id?: string;
  assigned_staff_name?: string;
  assigned_team_id?: string;
  caller_id?: string;
  caller_name?: string;
  caller_phone?: string;
  caller_email?: string;
  caller_designation?: string;
  caller_department?: string;
  organisation_id?: string;
  organisation_name?: string;
  parent_organisation_id?: string;
  parent_organisation_name?: string;
  subscription_id?: string;
  subscription_name?: string;
  reference_type?: string;
  reference_id?: string;
  query?: string;
  subquery?: string;
  query_type_id?: string;
  subquery_type_id?: string;
  support_level?: string;
  due_date?: string;
  sla_breached_at?: string;
  last_message_id?: string;
  last_message_snippet?: string;
  last_message_at?: string;
  unread_count?: number;
  business_code?: string;
  created_at?: string;
  updated_at?: string;
  [key: string]: any;
}

export type TicketScopeFilter = 'all' | 'open' | 'unassigned' | 'assigned_to_me' | 'urgent' | 'visit_required' | 'resolved';

const DB_NAME = 'samwad_ticket_threads';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const pickNonUuid = (val?: unknown): string => {
  const s = String(typeof val === 'object' && val !== null && 'String' in val ? (val as any).String : (val ?? '')).trim();
  return s && !UUID_RE.test(s) ? s : '';
};

export const normalizeTicketThread = (raw: any): TicketThreadItem => {
  const entityId =
    (typeof raw.entity_id === 'object' ? raw.entity_id?.String : raw.entity_id) ||
    raw.ticket_id ||
    '';
  const ticketNumber =
    pickNonUuid(raw.ticket_number) ||
    pickNonUuid(raw.number) ||
    pickNonUuid(raw.metadata?.ticket_number) ||
    'Support';

  const callerName =
    pickNonUuid(raw.caller_name) ||
    pickNonUuid(raw.customer_name) ||
    pickNonUuid(raw.owner_name) ||
    'Customer';

  const title =
    raw.title ||
    (ticketNumber !== 'Support' ? `Support #${ticketNumber} • ${callerName}` : `Support • ${callerName}`);

  const snippet =
    (typeof raw.last_message_snippet === 'object' ? raw.last_message_snippet?.String : raw.last_message_snippet) ||
    raw.last_message ||
    raw.description ||
    'Customer support inquiry in progress...';

  const assignedStaff =
    (typeof raw.staff_user_id === 'object' ? raw.staff_user_id?.String : raw.staff_user_id) ||
    raw.assigned_staff_id ||
    raw.assignee_id ||
    '';

  const assignedTeam =
    (typeof raw.staff_team_id === 'object' ? raw.staff_team_id?.String : raw.staff_team_id) ||
    raw.assigned_team_id ||
    '';

  return {
    id: raw.thread_id || raw.id || `thr-ticket-${ticketNumber}`,
    type: raw.type || 'ticket',
    entity_type: raw.entity_type || 'ticket',
    entity_id: entityId || (UUID_RE.test(String(raw.id || '')) ? String(raw.id) : ticketNumber),
    ticket_number: ticketNumber,
    title,
    description: (typeof raw.description === 'object' ? raw.description?.String : raw.description) || '',
    status: (raw.status || 'open').toLowerCase(),
    priority: resolveTicketPriority(raw, 'normal'),
    visit_required: Boolean(raw.visit_required ?? raw.metadata?.visit_required),
    channel: raw.channel || 'in_app',
    assignee_id: raw.assignee_id || assignedStaff,
    assigned_staff_id: assignedStaff,
    assigned_staff_name:
      pickNonUuid(raw.assigned_staff_name) ||
      pickNonUuid(raw.assignee_name) ||
      pickNonUuid(raw.assigned_to?.name) ||
      (assignedStaff ? 'Assigned' : 'Unassigned'),
    assigned_team_id: assignedTeam,
    caller_id: extractStringField(raw.caller_id),
    caller_name: callerName,
    caller_phone: resolveTicketCallerPhone(raw),
    caller_email: extractStringField(raw.caller_email) || extractStringField(raw.metadata?.caller_email),
    caller_designation: extractStringField(raw.caller_designation) || extractStringField(raw.metadata?.caller_designation),
    caller_department: extractStringField(raw.caller_department),
    organisation_id: extractStringField(raw.organisation_id) || raw.owner_id || '',
    organisation_name: resolveTicketOrgName(raw),
    parent_organisation_id: extractStringField(raw.parent_organisation_id) || extractStringField(raw.metadata?.parent_organisation_id),
    parent_organisation_name: extractStringField(raw.parent_organisation_name) || extractStringField(raw.metadata?.parent_organisation_name),
    subscription_id: extractStringField(raw.subscription_id) || extractStringField(raw.metadata?.subscription_id),
    subscription_name: resolveTicketSubscriptionName(raw),
    reference_type: extractStringField(raw.reference_type) || extractStringField(raw.metadata?.reference_type),
    reference_id: extractStringField(raw.reference_id) || extractStringField(raw.metadata?.reference_id),
    query: extractStringField(raw.query) || extractStringField(raw.metadata?.category),
    subquery: (typeof raw.subquery === 'object' ? raw.subquery?.String : raw.subquery) || '',
    query_type_id: (typeof raw.query_type_id === 'object' ? raw.query_type_id?.String : raw.query_type_id) || '',
    subquery_type_id: (typeof raw.subquery_type_id === 'object' ? raw.subquery_type_id?.String : raw.subquery_type_id) || '',
    support_level: (typeof raw.support_level === 'object' ? raw.support_level?.String : raw.support_level) || 'L1',
    due_date: raw.due_date || '',
    sla_breached_at: raw.sla_breached_at || '',
    last_message_id: (typeof raw.last_message_id === 'object' ? raw.last_message_id?.String : raw.last_message_id) || '',
    last_message_snippet: snippet,
    last_message_at: raw.last_message_at || raw.updated_at || raw.created_at || new Date().toISOString(),
    unread_count: Number(raw.unread_count || raw.unreadCount || 0),
    business_code: raw.business_code || 'HQ',
    created_at: raw.created_at || '',
    updated_at: raw.updated_at || '',
  };
};

const isSameTicketThread = (a: TicketThreadItem, b: TicketThreadItem): boolean => {
  if (a.id === b.id) return true;
  const aEntity = a.entity_id && UUID_RE.test(a.entity_id) ? a.entity_id : '';
  const bEntity = b.entity_id && UUID_RE.test(b.entity_id) ? b.entity_id : '';
  if (aEntity && bEntity && aEntity === bEntity) return true;
  if (aEntity && b.id === aEntity) return true;
  if (bEntity && a.id === bEntity) return true;
  return false;
};

const upsertThreadDedup = (prev: TicketThreadItem[], incoming: TicketThreadItem): TicketThreadItem[] => {
  const matchedIdx = prev.findIndex((t) => isSameTicketThread(t, incoming));
  const filtered = prev.filter((t, i) => i === matchedIdx || !isSameTicketThread(t, incoming));
  if (matchedIdx >= 0) {
    const existing = prev[matchedIdx];
    const canonicalId =
      existing.id && existing.id !== existing.entity_id
        ? existing.id
        : incoming.id && incoming.id !== incoming.entity_id
          ? incoming.id
          : existing.id;
    const merged: TicketThreadItem = {
      ...existing,
      ...incoming,
      id: canonicalId,
      entity_id: incoming.entity_id || existing.entity_id,
    };
    const next = filtered.map((t) => (t.id === existing.id ? merged : t));
    return sortThreadsByRecent(next);
  }
  return sortThreadsByRecent([incoming, ...filtered]);
};

const syncTicketThreadCache = async (sorted: TicketThreadItem[], total: number): Promise<void> => {
  try {
    const pruneStale = total <= sorted.length || sorted.length === 0;
    await upsertTicketThreadsToSQLite(sorted, pruneStale);
    const cached = await getCachedConversations(DB_NAME);
    const keepIds = new Set(sorted.map((item) => item.id));
    if (pruneStale) {
      const stale = cached.filter((item) => !keepIds.has(item.id));
      await Promise.all(stale.map((item) => deleteCachedConversation(item.id, DB_NAME, false)));
    }
    if (sorted.length > 0) {
      await saveCachedConversations(sorted as any, DB_NAME, false);
    }
  } catch {
    // Non-fatal local cache sync failure
  }
};

const dedupeThreads = (items: TicketThreadItem[]): TicketThreadItem[] => {
  let acc: TicketThreadItem[] = [];
  for (const item of items) {
    acc = upsertThreadDedup(acc, item);
  }
  return acc;
};

const sortThreadsByRecent = (items: TicketThreadItem[]): TicketThreadItem[] => {
  return [...items].sort((a, b) => {
    const timeA = new Date(a.last_message_at || a.updated_at || a.created_at || 0).getTime();
    const timeB = new Date(b.last_message_at || b.updated_at || b.created_at || 0).getTime();
    return timeB - timeA;
  });
};

export function useTicketThreads(customStaffId?: string) {
  const currentStaffId = customStaffId || getCurrentUser().userId || 'staff_current';
  const [threads, setThreads] = useState<TicketThreadItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [page, setPage] = useState<number>(1);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [activeFilter, setActiveFilter] = useState<TicketScopeFilter>('all');
  const [search, setSearch] = useState<string>('');
  const [activeThread, setActiveThread] = useState<TicketThreadItem | null>(null);

  const isMountedRef = useRef(true);
  const inFlightRef = useRef(false);
  const PAGE_LIMIT = 200;

  // 1. Instant Load from Local SQLite (with legacy IndexedDB fallback)
  useEffect(() => {
    isMountedRef.current = true;
    if (typeof navigator !== 'undefined' && navigator.storage?.persist) {
      navigator.storage.persist().catch(() => { });
    }
    getCachedTicketThreadsFromSQLite(activeFilter, currentStaffId, search)
      .then(async (sqliteCached) => {
        if (!isMountedRef.current) return;
        if (sqliteCached.length > 0) {
          const normalized = dedupeThreads(sqliteCached.map(normalizeTicketThread));
          setThreads(normalized);
          setTotalCount(normalized.length);
          return;
        }
        const idbCached = await getCachedConversations(DB_NAME).catch(() => []);
        if (isMountedRef.current && idbCached && idbCached.length > 0) {
          const normalized = dedupeThreads(idbCached.map(normalizeTicketThread));
          await upsertTicketThreadsToSQLite(normalized, false);
          const filtered = await getCachedTicketThreadsFromSQLite(activeFilter, currentStaffId, search);
          const next = dedupeThreads((filtered.length > 0 ? filtered : normalized).map(normalizeTicketThread));
          setThreads(next);
          setTotalCount(next.length);
        }
      })
      .catch((err) => {
        console.warn('Could not read cached ticket threads:', err);
      });

    // 2. Subscribe to local DB mutations (cross-tab and SSE updates)
    const unsubscribe = subscribeToDB(DB_NAME, (event) => {
      if (!isMountedRef.current) return;
      if (event.type === 'CONVERSATION_UPSERTED' && event.data) {
        const updated = normalizeTicketThread(event.data);
        setThreads((prev) => upsertThreadDedup(prev, updated));
        setActiveThread((current) =>
          current && isSameTicketThread(current, updated)
            ? { ...current, ...updated, id: current.id }
            : current
        );
      } else if (event.type === 'BULK_SYNC') {
        getCachedConversations(DB_NAME).then((cached) => {
          if (isMountedRef.current && cached) {
            setThreads(dedupeThreads(cached.map(normalizeTicketThread)));
          }
        });
      }
    });

    return () => {
      isMountedRef.current = false;
      unsubscribe();
    };
  }, []);

  // 3. Network Fetch
  const fetchThreadsFromNetwork = useCallback(
    async (targetPage = 1, append = false) => {
      if (inFlightRef.current) return;
      inFlightRef.current = true;

      if (targetPage === 1 && !append) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      let networkSettled = false;
      if (!append) {
        getCachedTicketThreadsFromSQLite(activeFilter, currentStaffId, search)
          .then((localMatches) => {
            if (!networkSettled && isMountedRef.current && (localMatches.length > 0 || activeFilter !== 'all' || search.trim().length > 0)) {
              const normalizedLocal = dedupeThreads(localMatches.map(normalizeTicketThread));
              setThreads(normalizedLocal);
              setTotalCount(normalizedLocal.length);
            }
          })
          .catch(() => { });
      }

      try {
        let dataList: any[] = [];
        let total = 0;

        if (activeFilter === 'visit_required') {
          const ticketPage = await fetchTicketsPage(targetPage, PAGE_LIMIT, {
            visit_required: true,
            ...(search.trim() ? { title: search.trim() } : {}),
          });
          dataList = ticketPage.items;
          total = ticketPage.totalResults;
        } else {
          const params: Record<string, any> = {
            type: 'ticket',
            limit: PAGE_LIMIT,
            offset: (targetPage - 1) * PAGE_LIMIT,
          };

          if (activeFilter === 'open') {
            params.status = 'open';
          } else if (activeFilter === 'assigned_to_me') {
            params.status = 'open';
            params.assignee_id = currentStaffId;
          } else if (activeFilter === 'urgent') {
            params.priority = 'urgent';
          } else if (activeFilter === 'resolved') {
            params.status = 'resolved';
          }

          if (search.trim()) {
            params.search = search.trim();
          }

          const res = await requestSamwadThreads(params);
          dataList = res.data?.data || res.data?.items || res.data || [];
          const pagination = res.data?.pagination_data || res.data?.pagination || {};
          total = Number(pagination.total_results || pagination.total || dataList.length);
        }

        if (isMountedRef.current) {
          networkSettled = true;
          const cachedTasks = await getCachedTasksFromSQLite('ALL', '').catch(() => []);
          const taskPage = cachedTasks.length > 0 ? { items: cachedTasks } : await fetchTicketsPage(1, 100, { ticket_type: 'task' }).catch(() => ({ items: [] }));
          const taskEntityIds = new Set((taskPage.items || []).map((t: any) => String(t?.id || '')).filter(Boolean));
          const nonTaskList = dataList.filter((item: any) => {
            const tt = String(item?.ticket_type || item?.metadata?.ticket_type || item?.entity_type || item?.type || '').toLowerCase();
            if (tt === 'task') return false;
            const eid = String((typeof item?.entity_id === 'object' ? item?.entity_id?.String : item?.entity_id) || item?.ticket_id || item?.id || '');
            return !taskEntityIds.has(eid);
          });
          const normalized = nonTaskList.map(normalizeTicketThread);
          setTotalCount(total);
          setPage(targetPage);

          if (append) {
            setThreads((prev) => {
              const map = new Map<string, TicketThreadItem>();
              prev.forEach((t) => map.set(t.id, t));
              normalized.forEach((t) => map.set(t.id, t));
              const combined = Array.from(map.values());
              return sortThreadsByRecent(combined);
            });
          } else {
            const sorted = sortThreadsByRecent(normalized);
            setThreads(sorted);
            if (activeFilter === 'all' && !search.trim()) {
              setActiveThread((curr) => {
                if (!curr) return null;
                const freshMatch = sorted.find((t) => isSameTicketThread(t, curr));
                if (freshMatch) return freshMatch;
                return total <= sorted.length || sorted.length === 0 ? null : curr;
              });
              invalidateTicketThreadMetricsCache();
              syncTicketThreadCache(sorted, total).catch(() => { });
            } else if (sorted.length > 0) {
              upsertTicketThreadsToSQLite(sorted, false).catch(() => { });
            }
          }
        }
      } catch (err) {
        console.warn('Network sync ticket threads warning:', err);
      } finally {
        inFlightRef.current = false;
        if (isMountedRef.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [activeFilter, currentStaffId, search]
  );

  useEffect(() => {
    fetchThreadsFromNetwork(1, false);
  }, [fetchThreadsFromNetwork]);

  const loadMore = useCallback(async () => {
    if (loading || loadingMore || inFlightRef.current) return;
    if (threads.length >= totalCount && totalCount > 0) return;
    await fetchThreadsFromNetwork(page + 1, true);
  }, [fetchThreadsFromNetwork, loading, loadingMore, page, threads.length, totalCount]);

  const refreshThreads = useCallback(async () => {
    await fetchThreadsFromNetwork(1, false);
  }, [fetchThreadsFromNetwork]);

  const patchThreadInPlace = useCallback((threadId: string, patch: Partial<TicketThreadItem>) => {
    setThreads((prev) => {
      const idx = prev.findIndex((t) => t.id === threadId);
      if (idx === -1) return prev;
      const updated = { ...prev[idx], ...patch, updated_at: new Date().toISOString() };
      const next = prev.map((t, i) => (i === idx ? updated : t));
      const sorted = sortThreadsByRecent(next);
      upsertCachedConversation(updated as any, DB_NAME).catch(() => { });
      upsertTicketThreadsToSQLite([updated], false).catch(() => { });
      return sorted;
    });

    setActiveThread((current) => {
      if (!current || current.id !== threadId) return current;
      return { ...current, ...patch, updated_at: new Date().toISOString() };
    });
    invalidateTicketThreadMetricsCache();
  }, []);

  // Real-time Silent Event Listener & Reactive In-Place Patching (AGENTS.md Rule 15 & SILENT-02)
  useEffect(() => {
    const handleNotification = (e: any) => {
      const notif = e?.detail;
      if (!notif) return;

      let meta: any = notif.metadata;
      if (typeof meta === 'string') {
        try {
          meta = JSON.parse(meta);
        } catch (_) { }
      }

      const entityName = notif.entity_name || meta?.entity_name || meta?.module;
      const ticketType = String(notif.ticket_type || meta?.ticket_type || '').toLowerCase();
      const entityType = String(notif.entity_type || meta?.entity_type || '').toLowerCase();
      if (ticketType === 'task' || entityType === 'task') return;

      const isTicketEvent =
        entityName === 'ticket' ||
        entityName === 'samwad' ||
        notif.type === 'silent_sync' ||
        meta?.type === 'ticket_update' ||
        Boolean(notif.ticket_id || meta?.ticket_id);

      if (!isTicketEvent) return;

      const targetTicketId = String(notif.ticket_id || notif.entity_id || meta?.ticket_id || meta?.ticket_number || '');
      const targetThreadId = String(notif.thread_id || meta?.thread_id || '');

      const newStatus = notif.status || meta?.status || notif.new_status || meta?.new_status;
      const newPriority = notif.priority || meta?.priority;
      const newVisitRequired = notif.visit_required ?? meta?.visit_required;
      const newAssigneeId = notif.assignee_id || meta?.assignee_id || notif.staff_id;
      const newSnippet = notif.snippet || notif.message || notif.body || meta?.snippet;

      // Find if we have this thread in state
      const existing = threads.find(
        (t) =>
          (targetThreadId && t.id === targetThreadId) ||
          (targetTicketId && (t.ticket_number === targetTicketId || t.entity_id === targetTicketId || t.id.includes(targetTicketId)))
      );

      if (existing) {
        const patch: Partial<TicketThreadItem> = {};
        if (newStatus) patch.status = newStatus.toLowerCase();
        if (newPriority) patch.priority = newPriority.toLowerCase();
        if (typeof newVisitRequired === 'boolean') patch.visit_required = newVisitRequired;
        if (newAssigneeId) patch.assignee_id = newAssigneeId;
        if (newSnippet) {
          patch.last_message_snippet = newSnippet;
          patch.last_message_at = new Date().toISOString();
        }
        patchThreadInPlace(existing.id, patch);
      } else if (targetTicketId) {
        // Cache miss: fetch ONLY this single ticket detail and upsert into IndexedDB
        apiClient
          .get('/ticketing/tickets/detail', { params: { id: targetTicketId } })
          .then((res) => {
            const single = res?.data?.data || res?.data;
            if (!single || !single.id || !isMountedRef.current) return;
            const item = normalizeTicketThread({
              ...single,
              entity_id: single.id,
              ...(targetThreadId ? { id: targetThreadId, thread_id: targetThreadId } : {}),
            });
            upsertCachedConversation(item as any, DB_NAME, true).catch(() => { });
          })
          .catch(() => { });
      }
    };

    const handleChatRefresh = (e: any) => {
      const ticketId = e?.detail?.ticketId;
      if (!ticketId) return;

      const existing = threads.find(
        (t) => t.ticket_number === ticketId || t.entity_id === ticketId || t.id.includes(ticketId)
      );
      if (existing) {
        patchThreadInPlace(existing.id, {
          last_message_at: new Date().toISOString(),
        });
      }
    };

    const unsubConsumer = registerNotificationConsumer('*', (event: any) => {
      handleNotification({ detail: event });
    });

    const isTaskScopedEvent = (detail: any): boolean => {
      const et = String(detail?.entity_type || '').toLowerCase();
      const tt = String(detail?.ticket_type || '').toLowerCase();
      return et === 'task' || tt === 'task';
    };

    const isTicketScopedEvent = (detail: any): boolean => {
      if (isTaskScopedEvent(detail)) return false;
      const et = String(detail?.entity_type || '').toLowerCase();
      const tt = String(detail?.thread_type || '').toLowerCase();
      return et === 'ticket' || tt === 'ticket' || Boolean(detail?.ticket_type);
    };

    const handleThreadCreatedOrUpdated = (e: Event) => {
      const detail = (e as CustomEvent<any>).detail;
      if (!detail?.threadId || !isTicketScopedEvent(detail)) return;
      const existing = threads.find((t) => t.id === detail.threadId || t.entity_id === detail.threadId);
      if (existing) {
        const patch: Partial<TicketThreadItem> = {};
        if (detail.title) patch.title = detail.title;
        if (detail.description !== undefined) patch.description = detail.description;
        patchThreadInPlace(existing.id, patch);
      } else {
        fetchThreadsFromNetwork(1, false);
      }
    };

    const handleThreadDeleted = (e: Event) => {
      const detail = (e as CustomEvent<any>).detail;
      if (!detail?.threadId || isTaskScopedEvent(detail)) return;
      setThreads((prev) => prev.filter((t) => t.id !== detail.threadId && t.entity_id !== detail.threadId));
      setActiveThread((curr) => (curr && (curr.id === detail.threadId || curr.entity_id === detail.threadId) ? null : curr));
      deleteCachedConversation(detail.threadId, DB_NAME).catch(() => {});
      deleteTicketThreadFromSQLite(detail.threadId).catch(() => {});
    };

    const handleThreadPermissionChanged = (e: Event) => {
      const detail = (e as CustomEvent<any>).detail;
      if (!detail?.threadId || !isTicketScopedEvent(detail)) return;
      fetchThreadsFromNetwork(1, false);
    };

    const handleTicketMessageEvent = (e: Event) => {
      const detail = (e as CustomEvent<any>).detail;
      if (!detail?.threadId || isTaskScopedEvent(detail)) return;
      const existing = threads.find((t) => t.id === detail.threadId || t.entity_id === detail.threadId);
      if (!existing) {
        if (isTicketScopedEvent(detail)) fetchThreadsFromNetwork(1, false);
        return;
      }
      const patch: Partial<TicketThreadItem> = {
        last_message_at: new Date().toISOString(),
      };
      if (e.type === 'samwad_message_deleted') {
        patch.last_message_snippet = 'Message deleted';
      } else if (detail.content) {
        patch.last_message_snippet = String(detail.content);
      }
      patchThreadInPlace(existing.id, patch);
    };

    window.addEventListener('chat_refresh_trigger', handleChatRefresh);
    window.addEventListener('samwad_thread_created', handleThreadCreatedOrUpdated);
    window.addEventListener('samwad_thread_updated', handleThreadCreatedOrUpdated);
    window.addEventListener('samwad_thread_deleted', handleThreadDeleted);
    window.addEventListener('samwad_thread_permission_changed', handleThreadPermissionChanged);
    window.addEventListener('samwad_message_created', handleTicketMessageEvent);
    window.addEventListener('samwad_message_updated', handleTicketMessageEvent);
    window.addEventListener('samwad_message_deleted', handleTicketMessageEvent);

    return () => {
      unsubConsumer();
      window.removeEventListener('chat_refresh_trigger', handleChatRefresh);
      window.removeEventListener('samwad_thread_created', handleThreadCreatedOrUpdated);
      window.removeEventListener('samwad_thread_updated', handleThreadCreatedOrUpdated);
      window.removeEventListener('samwad_thread_deleted', handleThreadDeleted);
      window.removeEventListener('samwad_thread_permission_changed', handleThreadPermissionChanged);
      window.removeEventListener('samwad_message_created', handleTicketMessageEvent);
      window.removeEventListener('samwad_message_updated', handleTicketMessageEvent);
      window.removeEventListener('samwad_message_deleted', handleTicketMessageEvent);
    };
  }, [threads, patchThreadInPlace, fetchThreadsFromNetwork]);

  // Filtered threads in-memory for immediate instant search & tab switching
  const filteredThreads = useMemo(() => {
    return threads.filter((t) => {
      if (String(t.ticket_type || '').toLowerCase() === 'task' || String(t.entity_type || '').toLowerCase() === 'task') {
        return false;
      }
      if (activeFilter === 'open' && t.status !== 'open' && t.status !== 'in_progress') return false;
      if (activeFilter === 'unassigned' && (Boolean(t.assigned_staff_id) || Boolean(t.assignee_id) || t.status === 'resolved' || t.status === 'closed')) return false;
      if (activeFilter === 'assigned_to_me' && t.assignee_id !== currentStaffId && t.assigned_staff_id !== currentStaffId) return false;
      if (activeFilter === 'urgent' && t.priority !== 'urgent') return false;
      if (activeFilter === 'visit_required' && !t.visit_required) return false;
      if (activeFilter === 'resolved' && t.status !== 'resolved' && t.status !== 'closed') return false;

      if (search.trim()) {
        const q = search.toLowerCase();
        const match =
          t.ticket_number.toLowerCase().includes(q) ||
          t.title.toLowerCase().includes(q) ||
          (t.caller_name && t.caller_name.toLowerCase().includes(q)) ||
          (t.caller_phone && t.caller_phone.toLowerCase().includes(q)) ||
          (t.organisation_name && t.organisation_name.toLowerCase().includes(q)) ||
          (t.last_message_snippet && t.last_message_snippet.toLowerCase().includes(q));
        if (!match) return false;
      }
      return true;
    });
  }, [threads, activeFilter, currentStaffId, search]);

  const hasMore = threads.length < totalCount;

  return {
    threads: filteredThreads,
    allThreads: threads,
    loading,
    loadingMore,
    hasMore,
    totalCount,
    activeFilter,
    setActiveFilter,
    search,
    setSearch,
    loadMore,
    refreshThreads,
    activeThread,
    setActiveThread,
    patchThreadInPlace,
  };
}

interface CachedMetricsEntry {
  staffId?: string;
  timestamp: number;
  data: { totalOpen: number; myOpen: number; unreadCount: number };
}

let metricsCache: CachedMetricsEntry | null = null;
let inFlightMetricsPromise: Promise<{ totalOpen: number; myOpen: number; unreadCount: number }> | null = null;
const METRICS_CACHE_TTL_MS = 15 * 1000; // 15-second in-memory cache

export function invalidateTicketThreadMetricsCache(): void {
  metricsCache = null;
}

export async function fetchTicketThreadMetrics(staffId?: string): Promise<{ totalOpen: number; myOpen: number; unreadCount: number }> {
  const now = Date.now();

  // 1. Fast in-memory cache return (< 15 seconds old)
  if (metricsCache && now - metricsCache.timestamp < METRICS_CACHE_TTL_MS && metricsCache.staffId === staffId) {
    return metricsCache.data;
  }

  // 2. In-flight request deduplication
  if (inFlightMetricsPromise) {
    return inFlightMetricsPromise;
  }

  // 3. Authoritative Network Fetch with IndexedDB Offline Fallback
  inFlightMetricsPromise = (async () => {
    try {
      const [resAll, resMine] = await Promise.all([
        requestSamwadThreads({ type: 'ticket', status: 'open', limit: 1 }).catch(() => null),
        staffId ? requestSamwadThreads({ type: 'ticket', status: 'open', assignee_id: staffId, limit: 1 }).catch(() => null) : Promise.resolve(null),
      ]);

      if (!resAll) {
        throw new Error('Metrics network request unavailable');
      }

      const paginationAll = resAll?.data?.pagination_data || resAll?.data?.pagination || {};
      const totalOpen = Number(paginationAll.total_results || paginationAll.total || (resAll?.data?.data?.length ?? 0));

      const paginationMine = resMine?.data?.pagination_data || resMine?.data?.pagination || {};
      const myOpen = Number(paginationMine.total_results || paginationMine.total || (resMine?.data?.data?.length ?? 0));

      const result = { totalOpen, myOpen, unreadCount: 0 };
      metricsCache = { staffId, timestamp: Date.now(), data: result };
      return result;
    } catch (err) {
      try {
        const sqliteMetrics = await getTicketThreadMetricsFromSQLite(staffId);
        if (sqliteMetrics) return sqliteMetrics;
        const cached = await getCachedConversations(DB_NAME);
        if (cached && cached.length > 0) {
          const openTickets = cached.filter((t: any) => (t.status || 'open').toLowerCase() === 'open');
          const myOpen = staffId
            ? openTickets.filter((t: any) => (t.assignee_id === staffId || t.staff_user_id === staffId || t.assigned_staff_id === staffId)).length
            : 0;
          return { totalOpen: openTickets.length, myOpen, unreadCount: 0 };
        }
      } catch {
        // Ignore IndexedDB error
      }
      console.warn('Failed to fetch ticket thread metrics:', err);
      return { totalOpen: 0, myOpen: 0, unreadCount: 0 };
    } finally {
      inFlightMetricsPromise = null;
    }
  })();

  return inFlightMetricsPromise;
}

