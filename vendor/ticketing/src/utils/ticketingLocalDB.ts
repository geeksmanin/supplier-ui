import { LocalDBFactory, getCurrentUser } from '@geeksman/core-ui';

const UNRESOLVED = new Set(['', 'anon', 'default', 'null', 'undefined', 'business']);
const FALLBACK_IDB_NAME = 'geeksman_ticketing_offline_fallback';
const SQLITE_TIMEOUT_MS = 800;

function withTimeout<T>(promise: Promise<T>, fallback: T): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((resolve) => setTimeout(() => resolve(fallback), SQLITE_TIMEOUT_MS)),
  ]);
}

function openFallbackIDB(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !window.indexedDB) return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(FALLBACK_IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('threads')) db.createObjectStore('threads', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('tasks')) db.createObjectStore('tasks', { keyPath: 'id' });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function readFallbackStore(storeName: 'threads' | 'tasks'): Promise<any[]> {
  const db = await openFallbackIDB();
  if (!db) return [];
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).getAll();
      req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
      req.onerror = () => resolve([]);
    } catch {
      resolve([]);
    }
  });
}

async function writeFallbackStore(storeName: 'threads' | 'tasks', items: any[], pruneStale: boolean): Promise<void> {
  const db = await openFallbackIDB();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      if (pruneStale) store.clear();
      for (const item of items) {
        if (item && item.id) store.put(item);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

async function deleteFromFallbackStore(storeName: 'threads' | 'tasks', id: string): Promise<void> {
  const db = await openFallbackIDB();
  if (!db || !id) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      store.delete(id);
      const cursorReq = store.openCursor();
      cursorReq.onsuccess = () => {
        const cursor = cursorReq.result;
        if (!cursor) return;
        const val = cursor.value;
        if (val && (String(val.id) === id || String(val.entity_id || '') === id)) {
          cursor.delete();
        }
        cursor.continue();
      };
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

function getUserSQLiteDB() {
  if (typeof window === 'undefined') return null;
  try {
    const user = getCurrentUser();
    const tenant = user?.tenantCode || localStorage.getItem('tenant_code') || localStorage.getItem('workspace_code') || '';
    const userId = user?.userId || localStorage.getItem('user_id') || localStorage.getItem('erp_user_id') || '';
    if (!tenant || UNRESOLVED.has(tenant.trim().toLowerCase()) || !userId || UNRESOLVED.has(userId.trim().toLowerCase())) {
      return null;
    }
    return LocalDBFactory.getUserDB(tenant, userId);
  } catch {
    return null;
  }
}

function toTimestampMs(val: unknown): number {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string' && val.trim()) {
    const parsed = Date.parse(val);
    if (!Number.isNaN(parsed)) return parsed;
  }
  return Date.now();
}

function filterTicketThreadsInMemory(items: any[], filter: string, staffId: string, search: string): any[] {
  const q = search.trim().toLowerCase();
  return items.filter((t) => {
    const tType = String(t?.ticket_type || t?.entity_type || t?.thread_type || '').toLowerCase();
    if (tType === 'task') return false;
    const status = String(t?.status || 'open').toLowerCase();
    const assignee = String(t?.assigned_staff_id || t?.assignee_id || '');
    const priority = String(t?.priority || '').toLowerCase();
    if (filter === 'open' && status !== 'open') return false;
    if (filter === 'assigned_to_me' && (status !== 'open' || !staffId || assignee !== staffId)) return false;
    if (filter === 'unassigned' && (status !== 'open' || assignee !== '')) return false;
    if (filter === 'urgent' && priority !== 'urgent') return false;
    if (filter === 'visit_required' && !t?.visit_required) return false;
    if (filter === 'resolved' && status !== 'resolved' && status !== 'closed') return false;
    if (q) {
      const hay = `${t?.title || ''} ${t?.ticket_number || ''} ${t?.caller_name || ''} ${t?.organisation_name || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export async function getCachedTicketThreadsFromSQLite(
  filter: string = 'all',
  staffId: string = '',
  search: string = ''
): Promise<any[]> {
  const db = getUserSQLiteDB();
  if (db && db.platform !== 'indexeddb') {
    try {
      const clauses: string[] = [`thread_type = 'ticket'`];
      const params: any[] = [];
      if (filter === 'open') clauses.push(`LOWER(COALESCE(status, 'open')) = 'open'`);
      else if (filter === 'assigned_to_me' && staffId) { clauses.push(`LOWER(COALESCE(status, 'open')) = 'open' AND assigned_staff_id = ?`); params.push(staffId); }
      else if (filter === 'unassigned') clauses.push(`LOWER(COALESCE(status, 'open')) = 'open' AND COALESCE(assigned_staff_id, '') = ''`);
      else if (filter === 'urgent') clauses.push(`LOWER(COALESCE(priority, '')) = 'urgent'`);
      else if (filter === 'visit_required') clauses.push(`visit_required = 1`);
      else if (filter === 'resolved') clauses.push(`LOWER(COALESCE(status, '')) IN ('resolved', 'closed')`);

      const q = search.trim().toLowerCase();
      if (q) {
        const like = `%${q}%`;
        clauses.push(`(LOWER(title) LIKE ? OR LOWER(COALESCE(ticket_number, '')) LIKE ? OR LOWER(payload_json) LIKE ?)`);
        params.push(like, like, like);
      }

      const rows = await withTimeout(
        db.query<{ payload_json: string }>(
          `SELECT payload_json FROM samwad_threads WHERE ${clauses.join(' AND ')} ORDER BY COALESCE(last_activity_time, 0) DESC`,
          params
        ),
        null as any
      );
      if (Array.isArray(rows) && rows.length > 0) {
        return rows.map((r) => { try { return JSON.parse(r.payload_json); } catch { return null; } }).filter(Boolean);
      }
    } catch (err) {
      console.warn('[ticketingLocalDB] Failed to query samwad_threads (ticket):', err);
    }
  }
  const idb = await readFallbackStore('threads');
  return filterTicketThreadsInMemory(idb, filter, staffId, search);
}

export async function upsertTicketThreadsToSQLite(threads: any[], pruneStale = false): Promise<void> {
  await writeFallbackStore('threads', threads, pruneStale);
  const db = getUserSQLiteDB();
  if (!db || db.platform === 'indexeddb') return;
  try {
    await withTimeout(
      db.transaction(async (tx) => {
        if (pruneStale) {
          const keepIds = threads.map((t) => String(t?.id || '')).filter(Boolean);
          if (keepIds.length === 0) await tx.execute(`DELETE FROM samwad_threads WHERE thread_type = 'ticket'`);
          else await tx.execute(`DELETE FROM samwad_threads WHERE thread_type = 'ticket' AND id NOT IN (${keepIds.map(() => '?').join(', ')})`, keepIds);
        }
        const CHUNK_SIZE = 50;
        for (let i = 0; i < threads.length; i += CHUNK_SIZE) {
          const chunk = threads.slice(i, i + CHUNK_SIZE).filter((t) => t && t.id);
          if (chunk.length === 0) continue;
          const params: any[] = [];
          for (const t of chunk) {
            params.push(
              String(t.id), String(t.title || 'Support Ticket'), String(t.description || t.last_message_snippet || ''),
              toTimestampMs(t.last_message_at || t.updated_at || t.created_at), Number(t.unread_count || 0), JSON.stringify(t),
              'ticket', t.entity_id ? String(t.entity_id) : '', t.ticket_number ? String(t.ticket_number) : '',
              String(t.status || 'open').toLowerCase(), String(t.priority || 'normal').toLowerCase(),
              String(t.assigned_staff_id || t.assignee_id || ''), t.visit_required ? 1 : 0, String(t.business_code || '')
            );
          }
          await tx.execute(
            `INSERT INTO samwad_threads (id, title, subtitle, last_activity_time, unread_count, payload_json, thread_type, entity_id, ticket_number, status, priority, assigned_staff_id, visit_required, business_code)
             VALUES ${chunk.map(() => '(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').join(', ')}
             ON CONFLICT(id) DO UPDATE SET title=excluded.title, subtitle=excluded.subtitle, last_activity_time=excluded.last_activity_time, unread_count=excluded.unread_count, payload_json=excluded.payload_json, thread_type=excluded.thread_type, entity_id=excluded.entity_id, ticket_number=excluded.ticket_number, status=excluded.status, priority=excluded.priority, assigned_staff_id=excluded.assigned_staff_id, visit_required=excluded.visit_required, business_code=excluded.business_code`,
            params
          );
        }
      }),
      undefined
    );
  } catch (err) {
    console.warn('[ticketingLocalDB] Failed to upsert samwad_threads (ticket):', err);
  }
}

export async function deleteTicketThreadFromSQLite(threadId: string): Promise<void> {
  if (!threadId) return;
  await Promise.all([
    deleteFromFallbackStore('threads', threadId),
    deleteFromFallbackStore('tasks', threadId),
  ]).catch(() => {});
  const db = getUserSQLiteDB();
  if (!db || db.platform === 'indexeddb') return;
  try {
    await withTimeout(db.execute(`DELETE FROM samwad_threads WHERE id = ? OR entity_id = ?`, [threadId, threadId]), undefined);
  } catch (err) {
    console.warn('[ticketingLocalDB] Failed to delete samwad_threads row:', err);
  }
}

export async function getTicketThreadMetricsFromSQLite(staffId?: string): Promise<{
  totalOpen: number;
  myOpen: number;
  unreadCount: number;
} | null> {
  const threads = await getCachedTicketThreadsFromSQLite('all', staffId || '', '');
  if (threads.length === 0) return null;
  const openTickets = threads.filter((t: any) => String(t?.status || 'open').toLowerCase() === 'open');
  const myOpen = staffId ? openTickets.filter((t: any) => (t.assigned_staff_id || t.assignee_id) === staffId).length : 0;
  return { totalOpen: openTickets.length, myOpen, unreadCount: 0 };
}

export async function getCachedTasksFromSQLite(
  selectedLocation: string = 'ALL',
  search: string = ''
): Promise<any[]> {
  const db = getUserSQLiteDB();
  if (db && db.platform !== 'indexeddb') {
    try {
      const clauses: string[] = [`thread_type = 'task'`];
      const params: any[] = [];
      if (selectedLocation && selectedLocation !== 'ALL') { clauses.push(`business_code = ?`); params.push(selectedLocation); }
      const q = search.trim().toLowerCase();
      if (q) { const like = `%${q}%`; clauses.push(`(LOWER(title) LIKE ? OR LOWER(payload_json) LIKE ?)`); params.push(like, like); }
      const rows = await withTimeout(
        db.query<{ payload_json: string }>(
          `SELECT payload_json FROM samwad_threads WHERE ${clauses.join(' AND ')} ORDER BY COALESCE(last_activity_time, 0) DESC`,
          params
        ),
        null as any
      );
      if (Array.isArray(rows) && rows.length > 0) {
        return rows.map((r) => { try { return JSON.parse(r.payload_json); } catch { return null; } }).filter(Boolean);
      }
    } catch (err) {
      console.warn('[ticketingLocalDB] Failed to query samwad_threads (task):', err);
    }
  }
  const idb = await readFallbackStore('tasks');
  const q = search.trim().toLowerCase();
  return idb.filter((t: any) => {
    if (selectedLocation && selectedLocation !== 'ALL' && t?.business_code !== selectedLocation) return false;
    if (q && !String(t?.title || '').toLowerCase().includes(q)) return false;
    return true;
  });
}

export async function upsertTasksToSQLite(tasks: any[], pruneStale = false): Promise<void> {
  await writeFallbackStore('tasks', tasks, pruneStale);
  const db = getUserSQLiteDB();
  if (!db || db.platform === 'indexeddb') return;
  try {
    await withTimeout(
      db.transaction(async (tx) => {
        if (pruneStale) {
          const keepIds = tasks.map((t) => String(t?.id || '')).filter(Boolean);
          if (keepIds.length === 0) await tx.execute(`DELETE FROM samwad_threads WHERE thread_type = 'task'`);
          else await tx.execute(`DELETE FROM samwad_threads WHERE thread_type = 'task' AND id NOT IN (${keepIds.map(() => '?').join(', ')})`, keepIds);
        }
        const CHUNK_SIZE = 50;
        for (let i = 0; i < tasks.length; i += CHUNK_SIZE) {
          const chunk = tasks.slice(i, i + CHUNK_SIZE).filter((t) => t && t.id);
          if (chunk.length === 0) continue;
          const params: any[] = [];
          for (const t of chunk) {
            params.push(
              String(t.id), String(t.title || 'Task'), String(t.description || ''),
              toTimestampMs(t.updated_at || t.created_at), 0, JSON.stringify(t),
              'task', String(t.id), '', String(t.status || 'open').toLowerCase(),
              String(t.priority || 'normal').toLowerCase(), String(t.assigned_staff_id || t.assigned_to?.id || ''),
              0, String(t.business_code || '')
            );
          }
          await tx.execute(
            `INSERT INTO samwad_threads (id, title, subtitle, last_activity_time, unread_count, payload_json, thread_type, entity_id, ticket_number, status, priority, assigned_staff_id, visit_required, business_code)
             VALUES ${chunk.map(() => '(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').join(', ')}
             ON CONFLICT(id) DO UPDATE SET title=excluded.title, subtitle=excluded.subtitle, last_activity_time=excluded.last_activity_time, payload_json=excluded.payload_json, thread_type=excluded.thread_type, status=excluded.status, priority=excluded.priority, assigned_staff_id=excluded.assigned_staff_id, business_code=excluded.business_code`,
            params
          );
        }
      }),
      undefined
    );
  } catch (err) {
    console.warn('[ticketingLocalDB] Failed to upsert samwad_threads (task):', err);
  }
}
