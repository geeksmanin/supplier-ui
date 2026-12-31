/**
 * Samwad SQLite Local-First Store (UserDB)
 *
 * Self-contained local-first storage backed by @geeksman/core-ui LocalDB (SQLite
 * via OPFS on Web, Tauri SQL on Desktop, Capacitor SQLite on Android) with
 * automatic one-time migration from legacy IndexedDB (SamwadThreadsStore) and
 * cross-tab reactive synchronization.
 */

import { LocalDBFactory, getCurrentUser, emitResourceEvent } from '@geeksman/core-ui';
import type { LocalDB, Transaction } from '@geeksman/core-ui';
import { registerSamwadMigrations } from '../migrations';
import {
  SamwadThreadRepository,
  SamwadMessageRepository,
  SamwadSyncStateRepository,
  type SamwadThreadRow,
  type SamwadMessageRow,
} from '../repositories/SamwadRepository';
import { requestSamwadThreads, requestActiveThreadIDs } from '../hooks/useSamwadApi';

registerSamwadMigrations();

export const SAMWAD_DB_NAME = 'SamwadThreadsStore';

export interface SamwadThreadItem {
  id: string;
  type?: string;
  iconType?: string;
  ticketType?: string;
  referenceType?: string;
  queryTypeId?: string;
  title: string;
  subtitle: string;
  timestamp?: string;
  lastActivityTime?: number;
  unreadCount?: number;
  avatarText?: string;
  avatarBg?: string;
  query?: any;
  subquery?: any;
  status?: string;
  isRead?: boolean;
  businessCode?: string;
  assignedStaffId?: string;
  assignedTeamId?: string;
  callerName?: string;
  callerPhone?: string;
  callerEmail?: string;
  callerDesignation?: string;
  callerDepartment?: string;
  [key: string]: any;
}

export interface SamwadMessageItem {
  id: string;
  conversation_id: string;
  sender_id?: string;
  sender_name?: string;
  content: string;
  created_at: string;
  status?: 'sent' | 'pending' | 'delivered' | 'read' | 'sending' | 'failed';
  parent_comment_id?: string;
  reply_to_id?: string;
  [key: string]: any;
}

export type SamwadMutationType =
  | 'THREAD_UPSERTED'
  | 'THREAD_DELETED'
  | 'MESSAGE_INSERTED'
  | 'MESSAGE_UPDATED'
  | 'MESSAGE_DELETED'
  | 'MESSAGES_CLEARED'
  | 'OUTBOX_CHANGED'
  | 'OUTBOX_DELIVERED'
  | 'BULK_SYNC'
  | 'CLEAR';

export interface SamwadMutationEvent {
  type: SamwadMutationType;
  entityId?: string;
  data?: any;
}

const subscribers = new Set<(event: SamwadMutationEvent) => void>();

let broadcastChannel: BroadcastChannel | null = null;
if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
  try {
    broadcastChannel = new BroadcastChannel('samwad_idb_sync');
    broadcastChannel.onmessage = (e) => {
      if (e.data && e.data.type) {
        subscribers.forEach((cb) => {
          try {
            cb(e.data);
          } catch (err) {
            console.warn('Error in Samwad store subscriber:', err);
          }
        });
      }
    };
  } catch (err) {
    console.warn('Failed to initialize BroadcastChannel for Samwad:', err);
  }
}

export function emitSamwadMutation(event: SamwadMutationEvent): void {
  subscribers.forEach((cb) => {
    try {
      cb(event);
    } catch (err) {
      console.warn('Error in Samwad store subscriber:', err);
    }
  });

  if (broadcastChannel) {
    try {
      broadcastChannel.postMessage(event);
    } catch (err) {
      console.warn('Failed to broadcast Samwad mutation:', err);
    }
  }

  if (typeof window !== 'undefined') {
    const typeMap: Record<string, 'ResourceCreated' | 'ResourceUpdated' | 'ResourceDeleted'> = {
      THREAD_UPSERTED: 'ResourceUpdated',
      THREAD_DELETED: 'ResourceDeleted',
      MESSAGE_INSERTED: 'ResourceCreated',
      MESSAGE_UPDATED: 'ResourceUpdated',
      MESSAGE_DELETED: 'ResourceDeleted',
    };
    const resType = typeMap[event.type];
    if (resType) {
      emitResourceEvent({
        resource: event.type.startsWith('THREAD') ? 'samwad_thread' : 'samwad_message',
        type: resType,
        id: event.entityId,
        data: event.data,
      });
    }
  }
}

export function subscribeToSamwadDB(callback: (event: SamwadMutationEvent) => void): () => void {
  subscribers.add(callback);
  return () => {
    subscribers.delete(callback);
  };
}

interface SamwadUserDbContext {
  tenantCode: string;
  userId: string;
  db: LocalDB;
  threads: SamwadThreadRepository;
  messages: SamwadMessageRepository;
  syncState: SamwadSyncStateRepository;
}

const migrationPromises = new Map<string, Promise<void>>();
const failedUserDbContexts = new Set<string>();

function cleanConversationId(id: string): string {
  return String(id || '').replace(/^(tkt|ord|po|room|ticket|thr)-/, '');
}

function toScalarString(val: unknown): string | null {
  if (val === null || val === undefined) return null;
  if (typeof val === 'string') return val;
  if (typeof val === 'number' || typeof val === 'boolean') return String(val);
  if (typeof val === 'object' && 'String' in (val as Record<string, unknown>)) {
    const obj = val as { String?: unknown; Valid?: boolean };
    if (obj.Valid === false) return null;
    return obj.String != null ? String(obj.String) : null;
  }
  return JSON.stringify(val);
}

function toThreadRow(t: SamwadThreadItem): SamwadThreadRow {
  const anyT = t as any;
  return {
    id: String(t.id),
    title: toScalarString(t.title) || 'Untitled',
    subtitle: toScalarString(t.subtitle) ?? '',
    last_activity_time: sanitizeTimestamp(t.lastActivityTime ?? t.timestamp),
    unread_count: Number(t.unreadCount || 0),
    payload_json: JSON.stringify(t),
    thread_type: toScalarString(anyT.thread_type || anyT.type || anyT.ticket_type) || 'direct',
    entity_id: toScalarString(anyT.entity_id) || '',
    ticket_number: toScalarString(anyT.ticket_number) || '',
    status: (toScalarString(anyT.status) || 'open').toLowerCase(),
    priority: (toScalarString(anyT.priority) || 'normal').toLowerCase(),
    assigned_staff_id: toScalarString(anyT.assigned_staff_id || anyT.assignee_id) || '',
    visit_required: anyT.visit_required ? 1 : 0,
    business_code: toScalarString(anyT.business_code) || '',
  };
}

function fromThreadRow(row: SamwadThreadRow): SamwadThreadItem {
  try {
    const parsed = JSON.parse(row.payload_json) as SamwadThreadItem;
    if (parsed && parsed.id) return parsed;
  } catch {
    // fall through
  }
  return {
    id: row.id,
    title: row.title || 'Untitled',
    subtitle: row.subtitle || '',
    lastActivityTime: row.last_activity_time ?? Date.now(),
    unreadCount: row.unread_count ?? 0,
  };
}

function toMessageRow(msg: SamwadMessageItem, convId: string): SamwadMessageRow {
  const safeContent = toScalarString(msg.content) ?? '';
  const safeSenderId = toScalarString(msg.sender_id ?? (msg as any).senderId);
  const safeCreatedAt = toScalarString(msg.created_at) || new Date().toISOString();
  return {
    id: String(msg.id),
    thread_id: convId,
    sender_id: safeSenderId,
    content: safeContent,
    created_at: safeCreatedAt,
    payload_json: JSON.stringify({ ...msg, conversation_id: convId }),
  };
}

function fromMessageRow(row: SamwadMessageRow): SamwadMessageItem {
  try {
    const parsed = JSON.parse(row.payload_json) as SamwadMessageItem;
    if (parsed && parsed.id) return parsed;
  } catch {
    // fall through
  }
  return {
    id: row.id,
    conversation_id: row.thread_id,
    sender_id: row.sender_id ?? undefined,
    content: row.content ?? '',
    created_at: row.created_at || new Date().toISOString(),
  };
}

async function readLegacyIndexedDB(): Promise<{
  threads: SamwadThreadItem[];
  messages: SamwadMessageItem[];
  outbox: OutboxMessage[];
  meta: Array<{ key: string; value: string }>;
} | null> {
  if (typeof window === 'undefined' || !window.indexedDB) return null;

  if (typeof window.indexedDB.databases === 'function') {
    try {
      const dbs = await window.indexedDB.databases();
      if (!dbs.some((d) => d.name === SAMWAD_DB_NAME)) {
        return null;
      }
    } catch {
      // Proceed with cautious open below
    }
  }

  return new Promise((resolve) => {
    let settled = false;
    const finish = (val: {
      threads: SamwadThreadItem[];
      messages: SamwadMessageItem[];
      outbox: OutboxMessage[];
      meta: Array<{ key: string; value: string }>;
    } | null) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(val);
    };
    const timer = setTimeout(() => finish(null), 3000);
    let abortedNewDb = false;
    try {
      const req = window.indexedDB.open(SAMWAD_DB_NAME);
      req.onupgradeneeded = (ev) => {
        if (ev.oldVersion === 0) {
          abortedNewDb = true;
          req.transaction?.abort();
        }
      };
      req.onblocked = () => finish(null);
      req.onerror = () => finish(null);
      req.onsuccess = () => {
        const idb = req.result;
        if (abortedNewDb || idb.objectStoreNames.length === 0) {
          idb.close();
          finish(null);
          return;
        }

        const readAll = <T>(storeName: string): Promise<T[]> => {
          if (!idb.objectStoreNames.contains(storeName)) return Promise.resolve([]);
          return new Promise((res) => {
            try {
              const tx = idb.transaction(storeName, 'readonly');
              const getReq = tx.objectStore(storeName).getAll();
              getReq.onsuccess = () => res((getReq.result as T[]) || []);
              getReq.onerror = () => res([]);
            } catch {
              res([]);
            }
          });
        };

        Promise.all([
          readAll<SamwadThreadItem>('threads'),
          readAll<SamwadMessageItem>('messages'),
          readAll<OutboxMessage>('outbox'),
          readAll<{ key: string; value: string }>('meta'),
        ])
          .then(([threads, messages, outbox, meta]) => {
            idb.close();
            finish({ threads, messages, outbox, meta });
          })
          .catch(() => {
            idb.close();
            finish(null);
          });
      };
    } catch {
      finish(null);
    }
  });
}

async function runIndexedDBMigration(ctx: SamwadUserDbContext): Promise<{ threads: number; messages: number; outbox: number }> {
  const legacy = await readLegacyIndexedDB();
  let threadCount = 0;
  let messageCount = 0;
  let outboxCount = 0;

  await ctx.db.transaction(async (tx: Transaction) => {
    const threadRepo = ctx.threads.withTx(tx);
    const msgRepo = ctx.messages.withTx(tx);
    const syncRepo = ctx.syncState.withTx(tx);

    if (legacy) {
      for (const t of legacy.threads) {
        if (t && t.id) {
          await threadRepo.upsert(toThreadRow(t));
          threadCount++;
        }
      }
      for (const m of legacy.messages) {
        if (m && m.id && !String(m.id).startsWith('temp-')) {
          const rawConv = m.conversation_id || (m as any).thread_id || (m as any).channel_id || '';
          const convId = cleanConversationId(rawConv);
          if (convId) {
            await msgRepo.upsertWithFTS(toMessageRow(m, convId));
            messageCount++;
          }
        }
      }
      for (const o of legacy.outbox) {
        if (o && o.tempId) {
          const convId = cleanConversationId(o.conversationId || '');
          await tx.execute(
            `INSERT OR REPLACE INTO core_outbox (id, outbox_type, status, payload_json, created_at, group_id, visible_after, attempts, max_attempts, last_error)
             VALUES (?, 'samwad_message', ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              o.tempId,
              o.status || 'pending',
              JSON.stringify({ ...o, conversationId: convId }),
              new Date(o.createdAt || Date.now()).toISOString(),
              convId || 'default',
              o.nextRetryAt ? new Date(o.nextRetryAt).toISOString() : '',
              o.attempts ?? 0,
              MAX_OUTBOX_ATTEMPTS,
              o.lastError || '',
            ]
          );
          outboxCount++;
        }
      }
      for (const entry of legacy.meta) {
        if (entry?.key && entry.value !== undefined) {
          await syncRepo.setCursor(entry.key, String(entry.value));
        }
      }
    }
    await syncRepo.setCursor('idb_migrated', '2');
  });

  return { threads: threadCount, messages: messageCount, outbox: outboxCount };
}

async function deleteLegacySamwadIndexedDB(): Promise<void> {
  if (typeof window === 'undefined' || !window.indexedDB) return;
  try {
    if (typeof window.indexedDB.databases === 'function') {
      const dbs = await window.indexedDB.databases();
      if (!dbs.some((d) => d.name === SAMWAD_DB_NAME)) {
        return;
      }
    }
    await new Promise<void>((resolve) => {
      const req = window.indexedDB.deleteDatabase(SAMWAD_DB_NAME);
      req.onsuccess = () => resolve();
      req.onerror = () => resolve();
      req.onblocked = () => resolve();
    });
  } catch {
    // Non-fatal: best-effort cleanup after SQLite migration
  }
}

async function ensureMigratedFromIndexedDB(ctx: SamwadUserDbContext): Promise<void> {
  const cacheKey = `${ctx.tenantCode}::${ctx.userId}`;
  const existing = migrationPromises.get(cacheKey);
  if (existing) return existing;

  const p = (async () => {
    try {
      const done = await ctx.syncState.getCursor('idb_migrated');
      if (done === '2') {
        void deleteLegacySamwadIndexedDB();
        return;
      }
      await runIndexedDBMigration(ctx);
      void deleteLegacySamwadIndexedDB();
    } catch (err) {
      console.warn('[samwadStore] Legacy IndexedDB migration warning:', err);
    }
  })();

  migrationPromises.set(cacheKey, p);
  return p;
}

async function getUserCtx(): Promise<SamwadUserDbContext | null> {
  const user = getCurrentUser();
  const tenantCode = user.tenantCode || '';
  const userId = user.userId || '';
  if (!tenantCode || !userId) return null;

  const ctxKey = `${tenantCode}:${userId}`;
  if (failedUserDbContexts.has(ctxKey)) {
    return null;
  }

  try {
    const db = LocalDBFactory.getUserDB(tenantCode, userId);
    const ctx: SamwadUserDbContext = {
      tenantCode,
      userId,
      db,
      threads: new SamwadThreadRepository(tenantCode, userId),
      messages: new SamwadMessageRepository(tenantCode, userId),
      syncState: new SamwadSyncStateRepository(tenantCode, userId),
    };
    await ensureMigratedFromIndexedDB(ctx);
    return ctx;
  } catch (err) {
    failedUserDbContexts.add(ctxKey);
    console.warn('[samwadStore] SQLite unavailable, disabling local DB retries for session:', err);
    return null;
  }
}

/**
 * Legacy compat stub retained for internal callers; returns null on SQLite.
 */
export async function openSamwadDB(): Promise<any> {
  return getUserCtx();
}

export async function getSyncMetadata(key: string = 'threads_last_sync'): Promise<string | null> {
  try {
    const ctx = await getUserCtx();
    if (!ctx) return null;
    return await ctx.syncState.getCursor(key);
  } catch {
    return null;
  }
}

export async function setSyncMetadata(key: string, value: string): Promise<void> {
  try {
    const ctx = await getUserCtx();
    if (!ctx) return;
    await ctx.syncState.setCursor(key, value);
  } catch (err) {
    console.warn('Failed to save sync metadata:', err);
  }
}

export function sanitizeTimestamp(ts?: string | number | null): number {
  if (!ts) return Date.now();
  if (typeof ts === 'number') {
    return Number.isNaN(ts) || ts <= 0 ? Date.now() : ts;
  }
  const str = String(ts).trim();
  const normalized = str.includes(' ') && !str.includes('T') ? str.replace(' ', 'T') : str;
  const parsed = new Date(normalized).getTime();
  return Number.isNaN(parsed) || parsed <= 0 ? Date.now() : parsed;
}

export function getSessionSyncKey(type: string = 'all'): string {
  try {
    const user = getCurrentUser();
    const tenant = user.tenantCode || 'default';
    const userId = user.userId || 'anon';
    const branch = (typeof localStorage !== 'undefined' ? localStorage.getItem('active_branch') : null) || 'HQ';
    return `threads_sync_${tenant}_${userId}_${branch}_${type}`;
  } catch {
    return `threads_sync_all_${type}`;
  }
}

export async function getCachedThreads(limit: number = 0, threadTypes?: string[]): Promise<SamwadThreadItem[]> {
  try {
    const ctx = await getUserCtx();
    if (!ctx) return [];
    const params: unknown[] = [];
    const whereSql =
      Array.isArray(threadTypes) && threadTypes.length > 0
        ? `WHERE thread_type IN (${threadTypes.map(() => '?').join(', ')})`
        : `WHERE COALESCE(thread_type, '') NOT IN ('ticket', 'task')`;
    if (Array.isArray(threadTypes) && threadTypes.length > 0) {
      params.push(...threadTypes);
    }
    const limitSql = limit > 0 ? ' LIMIT ?' : '';
    if (limit > 0) params.push(limit);
    const rows = await ctx.db.query<SamwadThreadRow>(
      `SELECT * FROM samwad_threads ${whereSql} ORDER BY COALESCE(last_activity_time, 0) DESC${limitSql}`,
      params
    );
    const results: SamwadThreadItem[] = [];
    for (const row of rows) {
      if (!threadTypes && (row.thread_type === 'task' || row.thread_type === 'ticket')) continue;
      const t = fromThreadRow(row);
      const anyT = t as any;
      if (
        !threadTypes &&
        (anyT?.entity_type === 'task' ||
          anyT?.entity_type === 'ticket' ||
          anyT?.ticket_type === 'task' ||
          anyT?.ticket_type === 'support_chat' ||
          anyT?.ticket_type === 'support_ticket')
      ) {
        continue;
      }
      if (t && t.id) {
        const title = String(t.title || '').toLowerCase();
        const subtitle = String(t.subtitle || '').toLowerCase();
        if (!title.includes('ticket payment status') && !(title === 'new chat' && subtitle.includes('new message received'))) {
          results.push(t);
        }
      }
    }
    return results;
  } catch (err) {
    console.warn('Failed to load threads from Samwad SQLite:', err);
    return [];
  }
}

export interface SyncThreadsDeltaOptions {
  type?: string;
  types?: string;
  exclude_types?: string;
  onInitialSyncStart?: () => void;
  onInitialSyncEnd?: () => void;
  onDeltaSyncStart?: () => void;
  onDeltaSyncEnd?: () => void;
}

export async function syncThreadsDelta(options: SyncThreadsDeltaOptions = {}): Promise<{
  updatedCount: number;
  isInitialSync: boolean;
}> {
  const syncScope = options.types
    ? `v4:${options.type || 'all'}:incl:${options.types}`
    : options.exclude_types
      ? `v4:${options.type || 'all'}:excl:${options.exclude_types}`
      : `v4:${options.type || 'all'}`;
  const syncKey = getSessionSyncKey(syncScope);
  const lastSync = await getSyncMetadata(syncKey);

  if (!lastSync) {
    if (options.onInitialSyncStart) options.onInitialSyncStart();
    try {
      const pageLimit = 500;
      let offset = 0;
      let totalSynced = 0;
      let serverTime = new Date().toISOString();

      while (offset < 10000) {
        const params: Record<string, any> = { limit: pageLimit, offset };
        if (options.type) params.type = options.type;
        if (options.types) params.types = options.types;
        if (options.exclude_types) params.exclude_types = options.exclude_types;

        const res = await requestSamwadThreads(params);
        if (offset === 0) {
          serverTime = res.headers?.['x-server-time'] || serverTime;
        }
        const rawList = res.data?.data || res.data?.items || res.data || [];
        if (!Array.isArray(rawList) || rawList.length === 0) break;

        const mapped: SamwadThreadItem[] = rawList.map((t: any) => ({
          id: t.id,
          type: t.type,
          title: t.title || 'Untitled',
          subtitle: t.last_message_snippet || t.description || '',
          timestamp: t.last_message_at || t.updated_at || t.created_at,
          lastActivityTime: sanitizeTimestamp(t.last_message_at || t.updated_at || t.created_at),
          unreadCount: t.unread_count || 0,
          status: t.status,
          query: t.query,
          subquery: t.subquery,
          businessCode: t.business_code,
          assignedStaffId: t.staff_user_id || t.assignee_id,
          assignedTeamId: t.staff_team_id,
          callerName: t.caller_name,
          callerPhone: t.caller_phone,
          callerEmail: t.caller_email,
          callerDesignation: t.caller_designation,
          callerDepartment: t.caller_department,
          raw: t,
        }));

        await saveCachedThreads(mapped, false, true);
        totalSynced += mapped.length;
        if (rawList.length < pageLimit) break;
        offset += pageLimit;
      }

      await setSyncMetadata(syncKey, serverTime);

      fetchActiveThreadIDs()
        .then((activeIds) => reconcileActiveThreads(activeIds))
        .catch(() => {});

      return { updatedCount: totalSynced, isInitialSync: true };
    } catch (err) {
      console.warn('[samwadStore] Initial sync failed:', err);
      return { updatedCount: 0, isInitialSync: true };
    } finally {
      if (options.onInitialSyncEnd) options.onInitialSyncEnd();
    }
  }

  if (options.onDeltaSyncStart) options.onDeltaSyncStart();
  const safetyWindow = new Date(new Date(lastSync).getTime() - 60000).toISOString();
  try {
    const params: Record<string, any> = {
      updated_after: safetyWindow,
      limit: 500,
    };
    if (options.type) params.type = options.type;
    if (options.types) params.types = options.types;
    if (options.exclude_types) params.exclude_types = options.exclude_types;

    const res = await requestSamwadThreads(params);
    const rawList = res.data?.data || res.data?.items || res.data || [];
    if (Array.isArray(rawList) && rawList.length > 0) {
      for (const t of rawList) {
        const item: SamwadThreadItem = {
          id: t.id,
          type: t.type,
          title: t.title || 'Untitled',
          subtitle: t.last_message_snippet || t.description || '',
          timestamp: t.last_message_at || t.updated_at || t.created_at,
          lastActivityTime: sanitizeTimestamp(t.last_message_at || t.updated_at || t.created_at),
          unreadCount: t.unread_count || 0,
          status: t.status,
          query: t.query,
          subquery: t.subquery,
          businessCode: t.business_code,
          assignedStaffId: t.staff_user_id || t.assignee_id,
          assignedTeamId: t.staff_team_id,
          callerName: t.caller_name,
          callerPhone: t.caller_phone,
          callerEmail: t.caller_email,
          callerDesignation: t.caller_designation,
          callerDepartment: t.caller_department,
          raw: t,
        };
        await upsertCachedThread(item, true);
      }
      emitSamwadMutation({
        type: 'BULK_SYNC',
        data: rawList,
      });
    }

    const serverTime = res.headers?.['x-server-time'] || new Date().toISOString();
    await setSyncMetadata(syncKey, serverTime);

    fetchActiveThreadIDs()
      .then((activeIds) => reconcileActiveThreads(activeIds))
      .catch(() => {});

    return { updatedCount: rawList.length, isInitialSync: false };
  } catch (err) {
    console.warn('[samwadStore] Delta sync failed:', err);
    return { updatedCount: 0, isInitialSync: false };
  } finally {
    if (options.onDeltaSyncEnd) options.onDeltaSyncEnd();
  }
}

export async function saveCachedThreads(
  threads: SamwadThreadItem[],
  clearOld = false,
  notify = true
): Promise<void> {
  try {
    const ctx = await getUserCtx();
    if (!ctx) return;
    await ctx.db.transaction(async (tx) => {
      if (clearOld) {
        await tx.execute(`DELETE FROM samwad_threads WHERE COALESCE(thread_type, '') NOT IN ('ticket', 'task')`);
      }
      const rows = [];
      for (const thread of threads) {
        if (thread && thread.id) {
          const title = String(thread.title || '').toLowerCase();
          const subtitle = String(thread.subtitle || '').toLowerCase();
          if (!title.includes('ticket payment status') && !(title === 'new chat' && subtitle.includes('new message received'))) {
            rows.push(toThreadRow({
              ...thread,
              lastActivityTime: sanitizeTimestamp(thread.lastActivityTime ?? thread.timestamp),
            }));
          }
        }
      }
      // Batch upserts in chunks of 50 so Tauri/Capacitor IPC isn't flooded with 500+ individual executes.
      const CHUNK_SIZE = 50;
      for (let i = 0; i < rows.length; i += CHUNK_SIZE) {
        const chunk = rows.slice(i, i + CHUNK_SIZE);
        const placeholders = chunk.map(() => '(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').join(', ');
        const params: unknown[] = [];
        for (const r of chunk) {
          params.push(
            r.id, r.title, r.subtitle, r.last_activity_time, r.unread_count, r.payload_json,
            r.thread_type ?? 'direct', r.entity_id ?? '', r.ticket_number ?? '',
            r.status ?? 'open', r.priority ?? 'normal', r.assigned_staff_id ?? '',
            r.visit_required ?? 0, r.business_code ?? ''
          );
        }
        await tx.execute(
          `INSERT INTO samwad_threads (
             id, title, subtitle, last_activity_time, unread_count, payload_json,
             thread_type, entity_id, ticket_number, status, priority, assigned_staff_id, visit_required, business_code
           )
           VALUES ${placeholders}
           ON CONFLICT(id) DO UPDATE SET
             title = excluded.title,
             subtitle = excluded.subtitle,
             last_activity_time = excluded.last_activity_time,
             unread_count = excluded.unread_count,
             payload_json = excluded.payload_json,
             thread_type = COALESCE(NULLIF(excluded.thread_type, ''), samwad_threads.thread_type),
             entity_id = COALESCE(NULLIF(excluded.entity_id, ''), samwad_threads.entity_id),
             ticket_number = COALESCE(NULLIF(excluded.ticket_number, ''), samwad_threads.ticket_number),
             status = COALESCE(NULLIF(excluded.status, ''), samwad_threads.status),
             priority = COALESCE(NULLIF(excluded.priority, ''), samwad_threads.priority),
             assigned_staff_id = COALESCE(NULLIF(excluded.assigned_staff_id, ''), samwad_threads.assigned_staff_id),
             visit_required = excluded.visit_required,
             business_code = COALESCE(NULLIF(excluded.business_code, ''), samwad_threads.business_code)`,
          params
        );
      }
    });
    if (notify) {
      emitSamwadMutation({ type: 'BULK_SYNC', data: threads });
    }
  } catch (err) {
    console.warn('Failed to save threads to Samwad SQLite:', err);
  }
}

export async function upsertCachedThread(thread: SamwadThreadItem, notify = true): Promise<void> {
  if (!thread || !thread.id) return;
  const title = String(thread.title || '').toLowerCase();
  const subtitle = String(thread.subtitle || '').toLowerCase();
  if (title.includes('ticket payment status') || (title === 'new chat' && subtitle.includes('new message received'))) {
    return;
  }
  try {
    const ctx = await getUserCtx();
    if (!ctx) return;
    const sanitized = {
      ...thread,
      lastActivityTime: sanitizeTimestamp(thread.lastActivityTime ?? thread.timestamp),
    };
    await ctx.threads.upsert(toThreadRow(sanitized));
    if (notify) {
      emitSamwadMutation({
        type: 'THREAD_UPSERTED',
        entityId: thread.id,
        data: sanitized,
      });
    }
  } catch (err) {
    console.warn('Failed to upsert thread to Samwad SQLite:', err);
  }
}

export async function getCachedThreadById(id: string): Promise<SamwadThreadItem | null> {
  try {
    const ctx = await getUserCtx();
    if (!ctx) return null;
    const row = await ctx.threads.findById(String(id));
    return row ? fromThreadRow(row) : null;
  } catch (err) {
    console.warn('Failed to get thread by ID from Samwad SQLite:', err);
    return null;
  }
}

export async function deleteCachedMessagesForThread(threadId: string, notify = true): Promise<void> {
  try {
    const ctx = await getUserCtx();
    if (!ctx) return;
    const cleanId = cleanConversationId(threadId);
    await ctx.db.transaction(async (tx) => {
      await tx.execute('DELETE FROM samwad_messages WHERE thread_id = ? OR thread_id = ?', [cleanId, threadId]);
      await tx.execute('DELETE FROM samwad_messages_fts WHERE thread_id = ? OR thread_id = ?', [cleanId, threadId]);
    });
    if (notify) {
      emitSamwadMutation({ type: 'MESSAGES_CLEARED', entityId: cleanId });
    }
  } catch (err) {
    console.warn('Failed to delete messages for thread from Samwad SQLite:', err);
  }
}

export async function deleteCachedThread(id: string, notify = true): Promise<void> {
  try {
    const ctx = await getUserCtx();
    if (!ctx) return;
    await ctx.threads.deleteById(String(id));
    await deleteCachedMessagesForThread(id, false);
    if (notify) {
      emitSamwadMutation({ type: 'THREAD_DELETED', entityId: id });
    }
  } catch (err) {
    console.warn('Failed to delete thread from Samwad SQLite:', err);
  }
}

export async function fetchActiveThreadIDs(): Promise<string[] | null> {
  try {
    const ids = await requestActiveThreadIDs();
    return Array.isArray(ids) ? ids : null;
  } catch {
    return null;
  }
}

export async function reconcileActiveThreads(serverActiveIds: string[] | null): Promise<number> {
  if (!Array.isArray(serverActiveIds)) return 0;
  try {
    const ctx = await getUserCtx();
    if (!ctx) return 0;
    const serverSet = new Set(serverActiveIds);
    const allRows = await ctx.threads.findAll(5000, 0);
    let evictedCount = 0;

    for (const row of allRows) {
      const threadId = row.id;
      if (threadId && !threadId.startsWith('agent-') && !serverSet.has(threadId)) {
        await ctx.threads.deleteById(threadId);
        evictedCount++;
        deleteCachedMessagesForThread(threadId).catch(() => {});
        emitSamwadMutation({ type: 'THREAD_DELETED', entityId: threadId });
      }
    }
    return evictedCount;
  } catch (err) {
    console.warn('Failed to reconcile active threads in Samwad SQLite:', err);
    return 0;
  }
}

export async function deleteCachedMessage(id: string, notify = true): Promise<void> {
  try {
    const ctx = await getUserCtx();
    if (!ctx) return;
    const strId = String(id);
    await ctx.db.transaction(async (tx) => {
      await tx.execute('DELETE FROM samwad_messages WHERE id = ?', [strId]);
      await tx.execute('DELETE FROM samwad_messages_fts WHERE id = ?', [strId]);
    });
    if (notify) {
      emitSamwadMutation({ type: 'MESSAGE_DELETED', entityId: strId });
    }
  } catch (err) {
    console.warn('Failed to delete message from Samwad SQLite:', err);
  }
}

export async function toggleCachedMessageDiscard(
  id: string,
  isDiscarded: boolean,
  discardedBy?: string,
  notify = true
): Promise<void> {
  try {
    const ctx = await getUserCtx();
    if (!ctx) return;
    const row = await ctx.messages.findById(String(id));
    if (row) {
      const msg = fromMessageRow(row);
      msg.is_discarded = isDiscarded;
      msg.metadata = {
        ...(msg.metadata || {}),
        is_discarded: isDiscarded,
        discarded_at: isDiscarded ? new Date().toISOString() : undefined,
        discarded_by: isDiscarded ? (discardedBy || 'You') : undefined,
      };
      await ctx.messages.upsertWithFTS(toMessageRow(msg, row.thread_id));
    }
    if (notify) {
      emitSamwadMutation({
        type: 'MESSAGE_UPDATED',
        entityId: id,
        data: { id, is_discarded: isDiscarded, discarded_by: discardedBy },
      });
    }
  } catch (err) {
    console.warn('Failed to toggle message discard status in Samwad SQLite:', err);
  }
}

export async function upsertCachedMessage(
  message: Partial<SamwadMessageItem> & { id: string; conversation_id?: string },
  notify = true
): Promise<void> {
  if (!message || !message.id) return;
  try {
    const ctx = await getUserCtx();
    if (!ctx) return;
    const strId = String(message.id);
    const existingRow = await ctx.messages.findById(strId);
    const existing = existingRow ? fromMessageRow(existingRow) : ({} as Partial<SamwadMessageItem>);
    const convId = cleanConversationId(message.conversation_id || existing.conversation_id || '');
    const merged: SamwadMessageItem = {
      ...existing,
      ...message,
      id: strId,
      conversation_id: convId,
      content: message.content ?? existing.content ?? '',
      created_at: message.created_at || existing.created_at || new Date().toISOString(),
    };
    await ctx.messages.upsertWithFTS(toMessageRow(merged, convId));
    if (notify) {
      emitSamwadMutation({
        type: 'MESSAGE_UPDATED',
        entityId: strId,
        data: merged,
      });
    }
  } catch (err) {
    console.warn('Failed to upsert message in Samwad SQLite:', err);
  }
}

export async function getCachedMessages(threadId: string): Promise<SamwadMessageItem[]> {
  try {
    const ctx = await getUserCtx();
    if (!ctx) return [];
    const cleanId = cleanConversationId(threadId);
    const rows = await ctx.messages.findWhere(
      { thread_id: cleanId },
      { orderBy: 'created_at', orderDir: 'ASC', limit: 2000 }
    );
    const results: SamwadMessageItem[] = [];
    for (const row of rows) {
      const m = fromMessageRow(row);
      const content = String(m.content || '').toLowerCase();
      if (!content.includes('payment status for ticket') && !content.includes('updated to paid')) {
        results.push(m);
      }
    }
    return results;
  } catch (err) {
    console.warn('Failed to load messages from Samwad SQLite:', err);
    return [];
  }
}

export async function searchCachedThreadMessages(
  threadId: string,
  query: string,
  limit = 50
): Promise<SamwadMessageItem[]> {
  try {
    const trimmed = query.trim();
    if (!trimmed) return [];
    const ctx = await getUserCtx();
    if (!ctx) return [];
    const cleanId = cleanConversationId(threadId);
    const rows = await ctx.messages.searchFTS(cleanId, trimmed, limit);
    const results: SamwadMessageItem[] = [];
    for (const row of rows) {
      const m = fromMessageRow(row);
      const content = String(m.content || '').toLowerCase();
      if (!content.includes('payment status for ticket') && !content.includes('updated to paid')) {
        results.push(m);
      }
    }
    return results;
  } catch (err) {
    console.warn('Failed to search messages in Samwad SQLite:', err);
    return [];
  }
}

export async function saveCachedMessages(
  threadId: string,
  messages: SamwadMessageItem[],
  notify = true,
  reconcile = false
): Promise<void> {
  try {
    const ctx = await getUserCtx();
    if (!ctx) return;
    const cleanId = cleanConversationId(threadId);

    await ctx.db.transaction(async (tx) => {
      const repo = ctx.messages.withTx(tx);
      if (reconcile) {
        const cached = await repo.findWhere({ thread_id: cleanId }, { limit: 5000 });
        const incomingIds = new Set(messages.map((m) => String(m.id)).filter(Boolean));
        for (const item of cached) {
          const itemId = String(item.id);
          if (!itemId.startsWith('temp-') && !incomingIds.has(itemId)) {
            await tx.execute('DELETE FROM samwad_messages WHERE id = ?', [itemId]);
            await tx.execute('DELETE FROM samwad_messages_fts WHERE id = ?', [itemId]);
            if (notify) {
              emitSamwadMutation({ type: 'MESSAGE_DELETED', entityId: itemId });
            }
          }
        }
      }

      const rowsToSave: SamwadMessageRow[] = [];
      for (const msg of messages) {
        if (msg && msg.id) {
          const scalarContent = (toScalarString(msg.content) ?? '').toLowerCase();
          if (!scalarContent.includes('payment status for ticket') && !scalarContent.includes('updated to paid')) {
            rowsToSave.push(toMessageRow(msg, cleanId));
          }
        }
      }
      await repo.upsertManyWithFTS(rowsToSave);
    });

    if (notify) {
      emitSamwadMutation({
        type: 'MESSAGE_UPDATED',
        entityId: cleanId,
        data: messages,
      });
    }
  } catch (err) {
    console.warn('Failed to save messages to Samwad SQLite:', err);
  }
}

export async function insertCachedMessage(
  message: SamwadMessageItem,
  notify = true
): Promise<void> {
  if (!message || !message.id) return;
  const content = String(message.content || '').toLowerCase();
  if (content.includes('payment status for ticket') || content.includes('updated to paid')) {
    return;
  }
  if (String(message.id).startsWith('temp-')) {
    if (notify) {
      emitSamwadMutation({
        type: 'MESSAGE_INSERTED',
        entityId: cleanConversationId(message.conversation_id),
        data: message,
      });
    }
    return;
  }
  try {
    const ctx = await getUserCtx();
    if (!ctx) return;
    const cleanId = cleanConversationId(message.conversation_id);
    const normalized = { ...message, conversation_id: cleanId };
    await ctx.messages.upsertWithFTS(toMessageRow(normalized, cleanId));
    if (notify) {
      emitSamwadMutation({
        type: 'MESSAGE_INSERTED',
        entityId: cleanId,
        data: normalized,
      });
    }
  } catch (err) {
    console.warn('Failed to insert message to Samwad SQLite:', err);
  }
}

export interface OutboxMessage {
  tempId: string;
  conversationId: string;
  endpoint: string;
  payload: any;
  messageProps: {
    id: string;
    senderId: string;
    senderName: string;
    content: string;
    mediaUrl?: string;
    mediaType?: string;
    timestamp: string;
    isSelf: boolean;
    status?: 'sent' | 'pending' | 'delivered' | 'read' | 'sending' | 'failed' | string;
    replyTo?: any;
    [key: string]: any;
  };
  createdAt: number;
  status?: 'pending' | 'sending' | 'failed';
  attempts?: number;
  lastError?: string;
  lastAttemptAt?: number;
  nextRetryAt?: number;
  clientMsgId?: string;
}

export interface OutboxSummary {
  total: number;
  pending: number;
  failed: number;
}

export interface FlushOutboxOptions {
  forceAll?: boolean;
  conversationId?: string;
}

const MAX_OUTBOX_ATTEMPTS = 8;
const STALE_SENDING_MS = 15000;

function isActiveInFlightSending(item: OutboxMessage, now = Date.now()): boolean {
  return (
    item.status === 'sending' &&
    Boolean(item.lastAttemptAt) &&
    now - (item.lastAttemptAt as number) < STALE_SENDING_MS
  );
}

function classifyOutboxError(err: any): {
  isPermanent: boolean;
  isUnauthorized: boolean;
  message: string;
} {
  const status = err?.response?.status;
  const serverMsg =
    err?.response?.data?.error?.message ||
    err?.response?.data?.message ||
    err?.message ||
    'Network error';

  if (status === 401) {
    return { isPermanent: false, isUnauthorized: true, message: serverMsg };
  }
  if (typeof status === 'number' && status >= 400 && status < 500 && status !== 408 && status !== 429) {
    return { isPermanent: true, isUnauthorized: false, message: serverMsg };
  }
  return { isPermanent: false, isUnauthorized: false, message: serverMsg };
}

async function putOutboxRow(ctx: SamwadUserDbContext, record: OutboxMessage): Promise<void> {
  const convId = cleanConversationId(record.conversationId);
  await ctx.db.execute(
    `INSERT OR REPLACE INTO core_outbox (id, outbox_type, status, payload_json, created_at, group_id, visible_after, attempts, max_attempts, last_error)
     VALUES (?, 'samwad_message', ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      record.tempId,
      record.status || 'pending',
      JSON.stringify({ ...record, conversationId: convId }),
      new Date(record.createdAt || Date.now()).toISOString(),
      convId || 'default',
      record.nextRetryAt ? new Date(record.nextRetryAt).toISOString() : '',
      record.attempts ?? 0,
      MAX_OUTBOX_ATTEMPTS,
      record.lastError || '',
    ]
  );
}

export async function queueOutboxMessage(msg: OutboxMessage, notify = true): Promise<void> {
  try {
    const ctx = await getUserCtx();
    if (!ctx) return;
    const cleanId = cleanConversationId(msg.conversationId);
    const record: OutboxMessage = {
      ...msg,
      conversationId: cleanId,
      status: msg.status || 'pending',
      attempts: msg.attempts ?? 0,
      clientMsgId: msg.clientMsgId || msg.payload?.client_msg_id || msg.tempId,
    };
    await putOutboxRow(ctx, record);

    emitSamwadMutation({
      type: 'OUTBOX_CHANGED',
      entityId: cleanId,
      data: record,
    });

    if (notify) {
      emitSamwadMutation({
        type: 'MESSAGE_INSERTED',
        entityId: cleanId,
        data: msg.messageProps,
      });
    }
  } catch (err) {
    console.warn('[samwadStore] Failed to queue outbox message:', err);
  }
}

export async function updateOutboxMessage(msg: OutboxMessage, notify = true): Promise<void> {
  try {
    const ctx = await getUserCtx();
    if (!ctx) return;
    await putOutboxRow(ctx, msg);
    if (notify) {
      emitSamwadMutation({
        type: 'OUTBOX_CHANGED',
        entityId: msg.conversationId,
        data: msg,
      });
    }
  } catch (err) {
    console.warn('[samwadStore] Failed to update outbox message:', err);
  }
}

export async function getPendingOutboxMessages(conversationId?: string): Promise<OutboxMessage[]> {
  try {
    const ctx = await getUserCtx();
    if (!ctx) return [];
    const cleanConvId = conversationId ? cleanConversationId(conversationId) : undefined;
    const rows = cleanConvId
      ? await ctx.db.query<{ payload_json: string }>(
          `SELECT payload_json FROM core_outbox WHERE outbox_type = 'samwad_message' AND group_id = ? ORDER BY created_at ASC`,
          [cleanConvId]
        )
      : await ctx.db.query<{ payload_json: string }>(
          `SELECT payload_json FROM core_outbox WHERE outbox_type = 'samwad_message' ORDER BY created_at ASC`
        );
    const items: OutboxMessage[] = [];
    for (const r of rows) {
      try {
        const parsed = JSON.parse(r.payload_json) as OutboxMessage;
        if (parsed && parsed.tempId) items.push(parsed);
      } catch {
        // skip corrupt row
      }
    }
    return items.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
  } catch (err) {
    console.warn('[samwadStore] Failed to load outbox messages:', err);
    return [];
  }
}

export async function recordOutboxSendFailure(
  msg: OutboxMessage,
  err: any
): Promise<{
  updated: OutboxMessage;
  isPermanentFailure: boolean;
  isUnauthorized: boolean;
}> {
  const classified = classifyOutboxError(err);
  const nextAttempts = (msg.attempts ?? 0) + 1;
  const now = Date.now();
  const isPermanentFailure = classified.isPermanent || nextAttempts >= MAX_OUTBOX_ATTEMPTS;

  const updated: OutboxMessage = {
    ...msg,
    attempts: nextAttempts,
    lastAttemptAt: now,
    lastError: classified.message,
    status: isPermanentFailure ? 'failed' : 'pending',
    nextRetryAt: isPermanentFailure
      ? undefined
      : now + Math.min(30000, 1000 * Math.pow(2, Math.min(nextAttempts, 5))),
    messageProps: {
      ...msg.messageProps,
      status: isPermanentFailure ? 'failed' : 'pending',
    },
  };

  await updateOutboxMessage(updated, true);
  return {
    updated,
    isPermanentFailure,
    isUnauthorized: classified.isUnauthorized,
  };
}

export async function getOutboxSummary(conversationId?: string): Promise<OutboxSummary> {
  const items = await getPendingOutboxMessages(conversationId);
  let failed = 0;
  let pending = 0;
  const now = Date.now();
  for (const item of items) {
    if (isActiveInFlightSending(item, now)) continue;
    if (item.status === 'failed') failed++;
    else pending++;
  }
  return { total: pending + failed, pending, failed };
}

export async function retryFailedOutboxMessages(
  conversationId?: string,
  tempIds?: string | string[]
): Promise<number> {
  const items = await getPendingOutboxMessages(conversationId);
  const idList = typeof tempIds === 'string' ? [tempIds] : tempIds;
  const targetSet = idList && idList.length > 0 ? new Set(idList) : null;
  let resetCount = 0;

  for (const item of items) {
    if (targetSet && !targetSet.has(item.tempId)) continue;
    if (item.status === 'failed' || (item.nextRetryAt && item.nextRetryAt > Date.now())) {
      await updateOutboxMessage(
        {
          ...item,
          status: 'pending',
          attempts: 0,
          nextRetryAt: undefined,
          lastError: undefined,
          messageProps: {
            ...item.messageProps,
            status: 'pending',
          },
        },
        true
      );
      resetCount++;
    }
  }
  return resetCount;
}

export async function removeOutboxMessage(tempId: string, notify = true): Promise<void> {
  try {
    const ctx = await getUserCtx();
    if (!ctx) return;
    await ctx.db.execute(`DELETE FROM core_outbox WHERE id = ? AND outbox_type = 'samwad_message'`, [tempId]);
    if (notify) {
      emitSamwadMutation({ type: 'OUTBOX_CHANGED', entityId: tempId });
    }
  } catch (err) {
    console.warn('[samwadStore] Failed to remove outbox message:', err);
  }
}

let flushOutboxPromise: Promise<{ sent: number; failed: number; skipped: number }> | null = null;

export async function flushOutbox(
  postFn: (endpoint: string, payload: any) => Promise<any>,
  options: FlushOutboxOptions = {}
): Promise<{ sent: number; failed: number; skipped: number }> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return { sent: 0, failed: 0, skipped: 0 };
  }

  if (flushOutboxPromise) {
    if (!options.forceAll) {
      return { sent: 0, failed: 0, skipped: 0 };
    }
    await flushOutboxPromise;
  }

  const runFlush = async (): Promise<{ sent: number; failed: number; skipped: number }> => {
    let sent = 0;
    let failed = 0;
    let skipped = 0;
    const blockedConversations = new Set<string>();
    const now = Date.now();

    const pending = await getPendingOutboxMessages(options.conversationId);
    for (const msg of pending) {
      if (!options.forceAll && isActiveInFlightSending(msg, now)) {
        blockedConversations.add(msg.conversationId);
        skipped++;
        continue;
      }
      if (msg.status === 'failed' && !options.forceAll) {
        skipped++;
        continue;
      }
      if (!options.forceAll && msg.nextRetryAt && msg.nextRetryAt > now) {
        blockedConversations.add(msg.conversationId);
        skipped++;
        continue;
      }
      if (blockedConversations.has(msg.conversationId)) {
        skipped++;
        continue;
      }

      try {
        const clientMsgId = msg.payload?.client_msg_id || msg.clientMsgId || msg.tempId;
        const originalCreatedAt =
          msg.payload?.created_at ||
          msg.messageProps?.created_at ||
          (msg.createdAt ? new Date(msg.createdAt).toISOString() : undefined);
        const sendPayload = {
          ...(msg.payload || {}),
          client_msg_id: clientMsgId,
          ...(originalCreatedAt ? { created_at: originalCreatedAt } : {}),
        };
        const res = await postFn(msg.endpoint, sendPayload);
        const created = res?.data?.data || res?.data || res;
        await removeOutboxMessage(msg.tempId, false);

        const realId = created?.id || created?.ID;
        const cachedRecord: SamwadMessageItem = {
          id: realId || msg.tempId,
          conversation_id: msg.conversationId,
          sender_id: created?.sender_id || msg.messageProps?.senderId || 'usr-self',
          sender_name: created?.sender_name || msg.messageProps?.senderName || 'You',
          content:
            (typeof created?.text === 'object' ? created?.text?.String : created?.text) ||
            created?.content ||
            msg.messageProps?.content ||
            '',
          media_url:
            (typeof created?.media_url === 'object' ? created?.media_url?.String : created?.media_url) ||
            msg.messageProps?.mediaUrl,
          media_type:
            (typeof created?.media_type === 'object' ? created?.media_type?.String : created?.media_type) ||
            msg.messageProps?.mediaType,
          photos: msg.messageProps?.photos || created?.metadata?.photos,
          metadata: created?.metadata || msg.messageProps?.metadata,
          created_at: created?.created_at || msg.messageProps?.created_at || new Date().toISOString(),
          status: 'sent',
          client_msg_id: clientMsgId,
          reply_to_id: created?.reply_to_id || msg.messageProps?.replyToId || msg.payload?.reply_to_id,
          reply_to: created?.reply_to || msg.messageProps?.replyTo,
        };

        if (realId) {
          await insertCachedMessage(cachedRecord, true);
        }

        try {
          const cachedThread =
            (await getCachedThreadById(msg.conversationId)) ||
            (await getCachedThreadById(`thr-${msg.conversationId}`));
          if (cachedThread) {
            const snippet = cachedRecord.content
              ? cachedRecord.media_url && !String(cachedRecord.content).startsWith('📷')
                ? `📷 ${cachedRecord.content}`
                : cachedRecord.content
              : cachedRecord.media_url
                ? '📷 Photo'
                : cachedThread.subtitle;
            await upsertCachedThread(
              {
                ...cachedThread,
                subtitle: snippet,
                lastActivityTime: sanitizeTimestamp(cachedRecord.created_at),
              },
              true
            );
          }
        } catch {
          // Non-blocking thread preview update
        }

        emitSamwadMutation({
          type: 'OUTBOX_DELIVERED',
          entityId: msg.conversationId,
          data: {
            tempId: msg.tempId,
            realId: realId || msg.tempId,
            message: cachedRecord,
          },
        });
        emitSamwadMutation({
          type: 'OUTBOX_CHANGED',
          entityId: msg.conversationId,
        });
        sent++;
      } catch (postErr) {
        console.warn(`[samwadStore] Failed to flush outbox message ${msg.tempId}:`, postErr);
        const outcome = await recordOutboxSendFailure(msg, postErr);
        if (outcome.isUnauthorized) {
          failed++;
          break;
        }
        if (!outcome.isPermanentFailure) {
          blockedConversations.add(msg.conversationId);
        }
        failed++;
      }
    }

    return { sent, failed, skipped };
  };

  flushOutboxPromise = runFlush().finally(() => {
    flushOutboxPromise = null;
  });

  return flushOutboxPromise;
}

export async function clearSamwadDBStore(): Promise<void> {
  try {
    const ctx = await getUserCtx();
    if (!ctx) return;
    await ctx.db.transaction(async (tx) => {
      await tx.execute('DELETE FROM samwad_threads');
      await tx.execute('DELETE FROM samwad_messages');
      await tx.execute('DELETE FROM samwad_messages_fts');
      await tx.execute(`DELETE FROM core_outbox WHERE outbox_type = 'samwad_message'`);
    });
    emitSamwadMutation({ type: 'CLEAR' });
  } catch (err) {
    console.warn('Failed to clear Samwad SQLite store:', err);
  }
}
