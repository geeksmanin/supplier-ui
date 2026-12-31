import {
  StreamEventRecord,
  ChatMessageRecord,
  OutboxItem,
  ReadStateRecord,
  MetaRecord,
  MessageDeliveryStatus,
} from './types';
import { LocalDB } from '../local-db/LocalDB';
import { LocalDBFactory } from '../local-db/LocalDBFactory';
import { ensureLocalDatabasesBooted } from '../local-db/boot';
import { loadSqlMigrations } from '../local-db/sqlMigrations';
import {
  deleteLegacyIndexedDB,
  readLegacyIndexedDBStores,
  resolveCurrentUserDB,
} from '../local-db/legacyIdbHelper';

export const DB_NAME = 'GeeksmanErpLocalStore';
export const DB_VERSION = 2;

export const STORES = {
  STREAM_EVENTS: 'stream_events',
  CONVERSATIONS: 'conversations',
  CHAT_MESSAGES: 'chat_messages',
  CHAT_DRAFTS: 'chat_drafts',
  OUTBOX: 'outbox',
  READ_STATES: 'read_states',
  META: 'meta',
} as const;

const eventStreamUserSql = import.meta.glob('./migrations/user/*.up.sql', {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>;

const eventStreamAppSql = import.meta.glob('./migrations/app/*.up.sql', {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>;

let eventStreamRegistered = false;
export function registerEventStreamMigrations(): void {
  if (eventStreamRegistered) return;
  eventStreamRegistered = true;
  LocalDBFactory.registerMigrations('user', 'eventstream', loadSqlMigrations(eventStreamUserSql));
  LocalDBFactory.registerMigrations('app', 'eventstream', loadSqlMigrations(eventStreamAppSql));
}
registerEventStreamMigrations();

const migratedDbs = new Set<string>();
const migrationInFlight = new Map<string, Promise<void>>();

function getEventStreamDB(): LocalDB {
  return resolveCurrentUserDB() ?? LocalDBFactory.getAppDB();
}

export function resetEventStreamDBCache(): void {
  migratedDbs.clear();
}

function tableForStore(storeName: string): { table: string; keyCol: string } {
  switch (storeName) {
    case STORES.CONVERSATIONS:
      return { table: 'es_conversations', keyCol: 'id' };
    case STORES.CHAT_MESSAGES:
      return { table: 'es_chat_messages', keyCol: 'id' };
    case STORES.CHAT_DRAFTS:
      return { table: 'es_chat_drafts', keyCol: 'id' };
    case STORES.OUTBOX:
      return { table: 'es_outbox', keyCol: 'id' };
    case STORES.STREAM_EVENTS:
      return { table: 'es_stream_events', keyCol: 'id' };
    case STORES.READ_STATES:
      return { table: 'es_read_states', keyCol: 'id' };
    case STORES.META:
    default:
      return { table: 'es_meta', keyCol: 'key' };
  }
}

/**
 * Backward-compatible IDBDatabase-shaped adapter backed entirely by UserDB SQLite.
 * Ensures legacy consumers (e.g. comments-ui) use SQLite without ever creating IndexedDB.
 */
export async function openEventStreamDB(): Promise<IDBDatabase> {
  const db = await getReadyDB();
  const knownStores = new Set<string>([
    ...Object.values(STORES),
    'channels',
  ]);

  const makeRequest = <T>(work: () => Promise<T>): IDBRequest<T> => {
    const req: any = { result: undefined, error: null, onsuccess: null, onerror: null };
    work()
      .then((res) => {
        req.result = res;
        if (typeof req.onsuccess === 'function') req.onsuccess({ target: req });
      })
      .catch((err) => {
        req.error = err;
        if (typeof req.onerror === 'function') req.onerror({ target: req });
      });
    return req as IDBRequest<T>;
  };

  const makeObjectStore = (storeName: string, pending: Promise<unknown>[]) => {
    const { table, keyCol } = tableForStore(storeName);
    const isChannels = storeName === 'channels';
    const resolveKey = (val: any, explicitKey?: IDBValidKey): string =>
      String(
        explicitKey ??
          val?.id ??
          val?.conversationId ??
          val?.conversation_id ??
          val?.key ??
          ''
      );

    const track = <T>(work: () => Promise<T>): IDBRequest<T> => {
      const p = work();
      pending.push(p.catch(() => undefined));
      return makeRequest(() => p);
    };

    return {
      get: (key: IDBValidKey) =>
        track(async () => {
          if (isChannels) {
            const rows = await db.query<{ payload_json: string }>(
              `SELECT payload_json FROM es_meta WHERE key = ? LIMIT 1`,
              [`channel:${String(key)}`]
            );
            return rows[0] ? JSON.parse(rows[0].payload_json) : undefined;
          }
          const rows = await db.query<{ payload_json: string }>(
            `SELECT payload_json FROM ${table} WHERE ${keyCol} = ? LIMIT 1`,
            [String(key)]
          );
          return rows[0] ? JSON.parse(rows[0].payload_json) : undefined;
        }),
      getAll: () =>
        track(async () => {
          if (isChannels) {
            const rows = await db.query<{ payload_json: string }>(
              `SELECT payload_json FROM es_meta WHERE key LIKE 'channel:%'`
            );
            return rows.map((r) => JSON.parse(r.payload_json));
          }
          const rows = await db.query<{ payload_json: string }>(
            `SELECT payload_json FROM ${table}`
          );
          return rows.map((r) => JSON.parse(r.payload_json));
        }),
      put: (val: any, explicitKey?: IDBValidKey) =>
        track(async () => {
          const k = resolveKey(val, explicitKey);
          if (!k) return k;
          if (isChannels) {
            await db.execute(
              `INSERT OR REPLACE INTO es_meta (key, payload_json) VALUES (?, ?)`,
              [`channel:${k}`, JSON.stringify(val)]
            );
            return k;
          }
          if (storeName === STORES.CONVERSATIONS) {
            await upsertCachedConversation({ ...val, id: k });
          } else if (storeName === STORES.CHAT_MESSAGES) {
            await saveChatMessage({ ...val, id: k });
          } else if (storeName === STORES.OUTBOX) {
            await addOutboxItem({ ...val, id: k });
          } else {
            await db.execute(
              `INSERT OR REPLACE INTO ${table} (${keyCol}, payload_json) VALUES (?, ?)`,
              [k, JSON.stringify(val)]
            );
          }
          return k;
        }),
      delete: (key: IDBValidKey) =>
        track(async () => {
          if (isChannels) {
            await db.execute(`DELETE FROM es_meta WHERE key = ?`, [`channel:${String(key)}`]);
            return;
          }
          await db.execute(`DELETE FROM ${table} WHERE ${keyCol} = ?`, [String(key)]);
        }),
      clear: () =>
        track(async () => {
          if (isChannels) {
            await db.execute(`DELETE FROM es_meta WHERE key LIKE 'channel:%'`);
            return;
          }
          await db.execute(`DELETE FROM ${table}`);
        }),
      index: () => ({
        getAll: (key?: IDBValidKey) =>
          track(async () => {
            if (storeName === STORES.CHAT_MESSAGES && key !== undefined) {
              const rows = await db.query<{ payload_json: string }>(
                `SELECT payload_json FROM es_chat_messages WHERE conversation_id = ?`,
                [String(key)]
              );
              return rows.map((r) => JSON.parse(r.payload_json));
            }
            const rows = await db.query<{ payload_json: string }>(
              `SELECT payload_json FROM ${table}`
            );
            return rows.map((r) => JSON.parse(r.payload_json));
          }),
      }),
    };
  };

  const adapter: any = {
    name: DB_NAME,
    objectStoreNames: {
      contains: (name: string) => knownStores.has(name),
    },
    transaction: (storeNames: string | string[]) => {
      const firstStore = Array.isArray(storeNames) ? storeNames[0] : storeNames;
      const pending: Promise<unknown>[] = [];
      const tx: any = {
        oncomplete: null,
        onerror: null,
        objectStore: (name?: string) => makeObjectStore(name || firstStore, pending),
      };
      setTimeout(() => {
        Promise.all(pending)
          .then(() => {
            if (typeof tx.oncomplete === 'function') tx.oncomplete();
          })
          .catch((err) => {
            if (typeof tx.onerror === 'function') tx.onerror(err);
          });
      }, 0);
      return tx;
    },
    close: () => {},
  };

  return adapter as IDBDatabase;
}

async function ensureMigrated(db: LocalDB): Promise<void> {
  if (migratedDbs.has(db.dbName)) return;
  const existing = migrationInFlight.get(db.dbName);
  if (existing) return existing;

  const task = (async () => {
    try {
      await ensureLocalDatabasesBooted();
      const marker = await db.query<{ payload_json: string }>(
        `SELECT payload_json FROM es_meta WHERE key = '__idb_migrated__' LIMIT 1`
      );
      if (marker.length > 0) {
        migratedDbs.add(db.dbName);
        void deleteLegacyIndexedDB(DB_NAME);
        return;
      }

      const legacy = await readLegacyIndexedDBStores(DB_NAME, [
        STORES.STREAM_EVENTS,
        STORES.CONVERSATIONS,
        STORES.CHAT_MESSAGES,
        STORES.CHAT_DRAFTS,
        STORES.OUTBOX,
        STORES.READ_STATES,
        STORES.META,
      ]);

      await db.transaction(async (tx) => {
        if (legacy) {
          for (const { value: evt } of legacy[STORES.STREAM_EVENTS] || []) {
            if (!evt?.id) continue;
            await tx.execute(
              `INSERT OR IGNORE INTO es_stream_events (id, seq, tenant_code, user_id, type, is_read, created_at, payload_json)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
              [
                String(evt.id),
                Number(evt.seq || 0),
                String(evt.tenant_code || ''),
                String(evt.user_id || ''),
                String(evt.type || ''),
                evt.is_read ? 1 : 0,
                String(evt.created_at || ''),
                JSON.stringify(evt),
              ]
            );
          }

          for (const { value: c } of legacy[STORES.CONVERSATIONS] || []) {
            if (!c?.id) continue;
            await tx.execute(
              `INSERT OR IGNORE INTO es_conversations (id, status, ticket_type, owner_id, reference_id, created_at, payload_json)
               VALUES (?, ?, ?, ?, ?, ?, ?)`,
              [
                String(c.id),
                String(c.status || ''),
                String(c.ticket_type || ''),
                String(c.owner_id || ''),
                String(c.reference_id || ''),
                String(c.created_at || ''),
                JSON.stringify(c),
              ]
            );
          }

          for (const { value: m } of legacy[STORES.CHAT_MESSAGES] || []) {
            if (!m?.id) continue;
            await tx.execute(
              `INSERT OR IGNORE INTO es_chat_messages (id, conversation_id, status, timestamp, created_at, payload_json)
               VALUES (?, ?, ?, ?, ?, ?)`,
              [
                String(m.id),
                String(m.conversation_id || ''),
                String(m.status || ''),
                Number(m.timestamp || 0),
                String((m as any).created_at || ''),
                JSON.stringify(m),
              ]
            );
          }

          for (const entry of legacy[STORES.CHAT_DRAFTS] || []) {
            const draftId = String(entry.value?.id || entry.value?.conversation_id || entry.key || '');
            if (!draftId) continue;
            await tx.execute(
              `INSERT OR IGNORE INTO es_chat_drafts (id, payload_json) VALUES (?, ?)`,
              [draftId, JSON.stringify(entry.value)]
            );
          }

          for (const { value: o } of legacy[STORES.OUTBOX] || []) {
            if (!o?.id) continue;
            await tx.execute(
              `INSERT OR IGNORE INTO es_outbox (id, status, created_at, payload_json) VALUES (?, ?, ?, ?)`,
              [String(o.id), String(o.status || 'queued'), String(o.created_at || ''), JSON.stringify(o)]
            );
          }

          for (const { value: r } of legacy[STORES.READ_STATES] || []) {
            if (!r?.id) continue;
            await tx.execute(
              `INSERT OR IGNORE INTO es_read_states (id, synced, payload_json) VALUES (?, ?, ?)`,
              [String(r.id), r.synced ? 1 : 0, JSON.stringify(r)]
            );
          }

          for (const entry of legacy[STORES.META] || []) {
            const k = String(entry.value?.key || entry.key || '');
            if (!k) continue;
            await tx.execute(
              `INSERT OR IGNORE INTO es_meta (key, payload_json) VALUES (?, ?)`,
              [k, JSON.stringify(entry.value)]
            );
          }
        }

        await tx.execute(
          `INSERT OR REPLACE INTO es_meta (key, payload_json) VALUES ('__idb_migrated__', ?)`,
          [JSON.stringify({ key: '__idb_migrated__', migratedAt: new Date().toISOString() })]
        );
      });

      migratedDbs.add(db.dbName);
      if (legacy !== null) {
        await deleteLegacyIndexedDB(DB_NAME);
      }
    } catch (err) {
      console.warn('[eventstream/db] Legacy IndexedDB migration warning:', err);
    } finally {
      migrationInFlight.delete(db.dbName);
    }
  })();

  migrationInFlight.set(db.dbName, task);
  return task;
}

async function getReadyDB(): Promise<LocalDB> {
  const db = getEventStreamDB();
  await ensureMigrated(db);
  return db;
}

// ─────────────────────────────────────────────────────────────────────────────
// Stream Events Operations
// ─────────────────────────────────────────────────────────────────────────────

export async function saveStreamEvents(events: StreamEventRecord[]): Promise<void> {
  if (!events || events.length === 0) return;
  const db = await getReadyDB();
  await db.transaction(async (tx) => {
    for (const evt of events) {
      await tx.execute(
        `INSERT OR REPLACE INTO es_stream_events (id, seq, tenant_code, user_id, type, is_read, created_at, payload_json)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          String(evt.id),
          Number(evt.seq || 0),
          String(evt.tenant_code || ''),
          String(evt.user_id || ''),
          String(evt.type || ''),
          evt.is_read ? 1 : 0,
          String(evt.created_at || ''),
          JSON.stringify(evt),
        ]
      );
    }
  });
}

export async function getStreamEvents(options: {
  tenant_code?: string;
  user_id?: string;
  limit?: number;
  offset?: number;
  type?: string;
  is_read?: boolean;
}): Promise<StreamEventRecord[]> {
  const db = await getReadyDB();
  const clauses: string[] = [];
  const params: unknown[] = [];

  if (options.tenant_code) {
    clauses.push('tenant_code = ?');
    params.push(options.tenant_code);
  }
  if (options.user_id) {
    clauses.push('user_id = ?');
    params.push(options.user_id);
  }
  if (options.type) {
    clauses.push('type = ?');
    params.push(options.type);
  }
  if (options.is_read !== undefined) {
    clauses.push('is_read = ?');
    params.push(options.is_read ? 1 : 0);
  }

  const where = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
  const limit = options.limit || 100;
  const offset = options.offset || 0;
  params.push(limit, offset);

  const rows = await db.query<{ payload_json: string }>(
    `SELECT payload_json FROM es_stream_events ${where} ORDER BY rowid DESC LIMIT ? OFFSET ?`,
    params
  );

  return rows
    .map((r) => {
      try {
        return JSON.parse(r.payload_json) as StreamEventRecord;
      } catch {
        return null;
      }
    })
    .filter((x): x is StreamEventRecord => Boolean(x));
}

export async function markStreamEventsRead(ids: string[]): Promise<void> {
  if (!ids || ids.length === 0) return;
  const db = await getReadyDB();
  const now = new Date().toISOString();

  await db.transaction(async (tx) => {
    for (const id of ids) {
      const existing = await tx.query<{ payload_json: string }>(
        `SELECT payload_json FROM es_stream_events WHERE id = ? LIMIT 1`,
        [id]
      );
      if (existing.length > 0) {
        try {
          const item = JSON.parse(existing[0].payload_json) as StreamEventRecord;
          item.is_read = true;
          await tx.execute(
            `UPDATE es_stream_events SET is_read = 1, payload_json = ? WHERE id = ?`,
            [JSON.stringify(item), id]
          );
        } catch {
          await tx.execute(`UPDATE es_stream_events SET is_read = 1 WHERE id = ?`, [id]);
        }
      }

      const readRec: ReadStateRecord = {
        id,
        is_read: true,
        read_at: now,
        synced: false,
      };
      await tx.execute(
        `INSERT OR REPLACE INTO es_read_states (id, synced, payload_json) VALUES (?, 0, ?)`,
        [id, JSON.stringify(readRec)]
      );
    }
  });
}

export async function markAllStreamEventsRead(tenant_code?: string, user_id?: string): Promise<void> {
  const db = await getReadyDB();
  const now = new Date().toISOString();
  const clauses: string[] = ['is_read = 0'];
  const params: unknown[] = [];

  if (tenant_code) {
    clauses.push('tenant_code = ?');
    params.push(tenant_code);
  }
  if (user_id) {
    clauses.push('user_id = ?');
    params.push(user_id);
  }

  const rows = await db.query<{ id: string; payload_json: string }>(
    `SELECT id, payload_json FROM es_stream_events WHERE ${clauses.join(' AND ')}`,
    params
  );
  if (rows.length === 0) return;

  await db.transaction(async (tx) => {
    for (const row of rows) {
      try {
        const item = JSON.parse(row.payload_json) as StreamEventRecord;
        item.is_read = true;
        await tx.execute(
          `UPDATE es_stream_events SET is_read = 1, payload_json = ? WHERE id = ?`,
          [JSON.stringify(item), row.id]
        );
      } catch {
        await tx.execute(`UPDATE es_stream_events SET is_read = 1 WHERE id = ?`, [row.id]);
      }

      const readRec: ReadStateRecord = {
        id: row.id,
        is_read: true,
        read_at: now,
        synced: false,
      };
      await tx.execute(
        `INSERT OR REPLACE INTO es_read_states (id, synced, payload_json) VALUES (?, 0, ?)`,
        [row.id, JSON.stringify(readRec)]
      );
    }
  });
}

export async function clearStreamEvents(tenant_code?: string, user_id?: string): Promise<void> {
  const db = await getReadyDB();
  if (!tenant_code && !user_id) {
    await db.execute(`DELETE FROM es_stream_events`);
    return;
  }
  const clauses: string[] = [];
  const params: unknown[] = [];
  if (tenant_code) {
    clauses.push('tenant_code = ?');
    params.push(tenant_code);
  }
  if (user_id) {
    clauses.push('user_id = ?');
    params.push(user_id);
  }
  await db.execute(`DELETE FROM es_stream_events WHERE ${clauses.join(' AND ')}`, params);
}

// ─────────────────────────────────────────────────────────────────────────────
// Chat Messages Operations
// ─────────────────────────────────────────────────────────────────────────────

export async function saveChatMessage(msg: ChatMessageRecord): Promise<void> {
  const db = await getReadyDB();
  await db.execute(
    `INSERT OR REPLACE INTO es_chat_messages (id, conversation_id, status, timestamp, created_at, payload_json)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      String(msg.id),
      String(msg.conversation_id || ''),
      String(msg.status || ''),
      Number(msg.timestamp || 0),
      String((msg as any).created_at || ''),
      JSON.stringify(msg),
    ]
  );
}

export async function saveChatMessages(msgs: ChatMessageRecord[]): Promise<void> {
  if (!msgs || msgs.length === 0) return;
  const db = await getReadyDB();
  await db.transaction(async (tx) => {
    for (const msg of msgs) {
      await tx.execute(
        `INSERT OR REPLACE INTO es_chat_messages (id, conversation_id, status, timestamp, created_at, payload_json)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          String(msg.id),
          String(msg.conversation_id || ''),
          String(msg.status || ''),
          Number(msg.timestamp || 0),
          String((msg as any).created_at || ''),
          JSON.stringify(msg),
        ]
      );
    }
  });
}

export async function getChatMessagesByConversation(
  conversation_id: string,
  limit: number = 200
): Promise<ChatMessageRecord[]> {
  const db = await getReadyDB();
  const rows = await db.query<{ payload_json: string }>(
    `SELECT payload_json FROM es_chat_messages WHERE conversation_id = ? ORDER BY rowid DESC LIMIT ?`,
    [conversation_id, limit]
  );
  return rows
    .reverse()
    .map((r) => {
      try {
        return JSON.parse(r.payload_json) as ChatMessageRecord;
      } catch {
        return null;
      }
    })
    .filter((x): x is ChatMessageRecord => Boolean(x));
}

export async function updateChatMessageStatus(
  id: string,
  status: MessageDeliveryStatus,
  newId?: string
): Promise<void> {
  const db = await getReadyDB();
  const existing = await db.query<{ payload_json: string }>(
    `SELECT payload_json FROM es_chat_messages WHERE id = ? LIMIT 1`,
    [id]
  );
  if (existing.length === 0) return;

  const item = JSON.parse(existing[0].payload_json) as ChatMessageRecord;
  item.status = status;

  if (newId && newId !== id) {
    item.id = newId;
    await db.transaction(async (tx) => {
      await tx.execute(`DELETE FROM es_chat_messages WHERE id = ?`, [id]);
      await tx.execute(
        `INSERT OR REPLACE INTO es_chat_messages (id, conversation_id, status, timestamp, created_at, payload_json)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          newId,
          String(item.conversation_id || ''),
          String(status),
          Number(item.timestamp || 0),
          String((item as any).created_at || ''),
          JSON.stringify(item),
        ]
      );
    });
  } else {
    await db.execute(
      `UPDATE es_chat_messages SET status = ?, payload_json = ? WHERE id = ?`,
      [String(status), JSON.stringify(item), id]
    );
  }
}

export async function deleteChatMessage(id: string): Promise<void> {
  const db = await getReadyDB();
  await db.execute(`DELETE FROM es_chat_messages WHERE id = ?`, [id]);
}

// ─────────────────────────────────────────────────────────────────────────────
// Conversations / Tickets Operations
// ─────────────────────────────────────────────────────────────────────────────

export async function saveCachedConversations(conversations: any[]): Promise<void> {
  if (!conversations || conversations.length === 0) return;
  const db = await getReadyDB();
  await db.transaction(async (tx) => {
    for (const c of conversations) {
      if (!c?.id) continue;
      await tx.execute(
        `INSERT OR REPLACE INTO es_conversations (id, status, ticket_type, owner_id, reference_id, created_at, payload_json)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          String(c.id),
          String(c.status || ''),
          String(c.ticket_type || ''),
          String(c.owner_id || ''),
          String(c.reference_id || ''),
          String(c.created_at || ''),
          JSON.stringify(c),
        ]
      );
    }
  });
}

export async function upsertCachedConversation(conversation: any): Promise<void> {
  if (!conversation || !conversation.id) return;
  await saveCachedConversations([conversation]);
}

export async function getCachedConversations(): Promise<any[]> {
  const db = await getReadyDB();
  const rows = await db.query<{ payload_json: string }>(`SELECT payload_json FROM es_conversations`);
  return rows
    .map((r) => {
      try {
        return JSON.parse(r.payload_json);
      } catch {
        return null;
      }
    })
    .filter(Boolean);
}

// ─────────────────────────────────────────────────────────────────────────────
// Outbox Operations
// ─────────────────────────────────────────────────────────────────────────────

export async function addOutboxItem(item: OutboxItem): Promise<void> {
  const db = await getReadyDB();
  await db.execute(
    `INSERT OR REPLACE INTO es_outbox (id, status, created_at, payload_json) VALUES (?, ?, ?, ?)`,
    [String(item.id), String(item.status || 'queued'), String(item.created_at || ''), JSON.stringify(item)]
  );
}

export async function getPendingOutboxItems(): Promise<OutboxItem[]> {
  const db = await getReadyDB();
  const rows = await db.query<{ payload_json: string }>(
    `SELECT payload_json FROM es_outbox WHERE status IN ('queued', 'failed')`
  );
  return rows
    .map((r) => {
      try {
        return JSON.parse(r.payload_json) as OutboxItem;
      } catch {
        return null;
      }
    })
    .filter((x): x is OutboxItem => Boolean(x));
}

export async function updateOutboxItem(item: OutboxItem): Promise<void> {
  await addOutboxItem(item);
}

export async function removeOutboxItem(id: string): Promise<void> {
  const db = await getReadyDB();
  await db.execute(`DELETE FROM es_outbox WHERE id = ?`, [id]);
}

// ─────────────────────────────────────────────────────────────────────────────
// Read States Operations
// ─────────────────────────────────────────────────────────────────────────────

export async function getUnsyncedReadStates(): Promise<ReadStateRecord[]> {
  const db = await getReadyDB();
  const rows = await db.query<{ payload_json: string }>(
    `SELECT payload_json FROM es_read_states WHERE synced = 0`
  );
  return rows
    .map((r) => {
      try {
        return JSON.parse(r.payload_json) as ReadStateRecord;
      } catch {
        return null;
      }
    })
    .filter((x): x is ReadStateRecord => Boolean(x));
}

export async function markReadStatesSynced(ids: string[]): Promise<void> {
  if (!ids || ids.length === 0) return;
  const db = await getReadyDB();
  await db.transaction(async (tx) => {
    for (const id of ids) {
      const existing = await tx.query<{ payload_json: string }>(
        `SELECT payload_json FROM es_read_states WHERE id = ? LIMIT 1`,
        [id]
      );
      if (existing.length > 0) {
        try {
          const item = JSON.parse(existing[0].payload_json) as ReadStateRecord;
          item.synced = true;
          await tx.execute(
            `UPDATE es_read_states SET synced = 1, payload_json = ? WHERE id = ?`,
            [JSON.stringify(item), id]
          );
        } catch {
          await tx.execute(`UPDATE es_read_states SET synced = 1 WHERE id = ?`, [id]);
        }
      }
    }
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// Watermark / Meta Operations
// ─────────────────────────────────────────────────────────────────────────────

export async function getWatermark(tenant_code: string, user_id: string): Promise<number> {
  const db = await getReadyDB();
  const key = `watermark_${tenant_code || 'default'}_${user_id || 'default'}`;
  const rows = await db.query<{ payload_json: string }>(
    `SELECT payload_json FROM es_meta WHERE key = ? LIMIT 1`,
    [key]
  );
  if (rows.length === 0) return 0;
  try {
    const meta = JSON.parse(rows[0].payload_json) as MetaRecord;
    return meta.last_seq || 0;
  } catch {
    return 0;
  }
}

export async function saveWatermark(
  tenant_code: string,
  user_id: string,
  last_seq: number,
  bootstrapped_at?: string
): Promise<void> {
  const db = await getReadyDB();
  const key = `watermark_${tenant_code || 'default'}_${user_id || 'default'}`;
  const existingRows = await db.query<{ payload_json: string }>(
    `SELECT payload_json FROM es_meta WHERE key = ? LIMIT 1`,
    [key]
  );
  let existing: MetaRecord = { key, last_seq: 0, updated_at: '' };
  if (existingRows.length > 0) {
    try {
      existing = JSON.parse(existingRows[0].payload_json) as MetaRecord;
    } catch {}
  }
  existing.last_seq = last_seq;
  existing.updated_at = new Date().toISOString();
  if (bootstrapped_at) {
    existing.bootstrapped_at = bootstrapped_at;
  }
  await db.execute(
    `INSERT OR REPLACE INTO es_meta (key, payload_json) VALUES (?, ?)`,
    [key, JSON.stringify(existing)]
  );
}

export async function resetWatermark(tenant_code: string, user_id: string): Promise<void> {
  const db = await getReadyDB();
  const key = `watermark_${tenant_code || 'default'}_${user_id || 'default'}`;
  await db.execute(`DELETE FROM es_meta WHERE key = ?`, [key]);
}
