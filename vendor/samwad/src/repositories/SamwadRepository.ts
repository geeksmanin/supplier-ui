import { BaseRepository, LocalDBFactory, emitResourceEvent } from '@geeksman/core-ui';
import type { Transaction } from '@geeksman/core-ui';

export interface SamwadThreadRow extends Record<string, unknown> {
  id: string;
  title: string;
  subtitle: string | null;
  last_activity_time: number | null;
  unread_count: number;
  payload_json: string;
  thread_type?: string | null;
  entity_id?: string | null;
  ticket_number?: string | null;
  status?: string | null;
  priority?: string | null;
  assigned_staff_id?: string | null;
  visit_required?: number | null;
  business_code?: string | null;
}

export interface SamwadMessageRow extends Record<string, unknown> {
  id: string;
  thread_id: string;
  sender_id: string | null;
  content: string | null;
  created_at: string | null;
  payload_json: string;
}

export class SamwadThreadRepository extends BaseRepository<SamwadThreadRow> {
  constructor(tenantCode: string, userId: string, tx?: Transaction) {
    super(
      () => LocalDBFactory.getUserDB(tenantCode, userId),
      'samwad_threads',
      'id',
      tx
    );
  }

  async listRecent(limit = 50): Promise<SamwadThreadRow[]> {
    return this.findWhere({}, { orderBy: 'last_activity_time', orderDir: 'DESC', limit });
  }

  /**
   * Non-blocking background sync: upserts server threads into SQLite in one
   * transaction, removes threads no longer returned by the server, and emits
   * resource events so open views can react (e.g. "no longer a participant").
   */
  async syncFromServer(
    threads: SamwadThreadRow[],
    onSynced?: (threads: SamwadThreadRow[]) => void
  ): Promise<void> {
    const db = this.getDB();
    const activeIds = new Set(threads.map((t) => t.id));
    const removedIds: string[] = [];

    await db.transaction(async (tx) => {
      const txRepo = this.withTx(tx);
      const existing = await txRepo.findAll(1000, 0);
      for (const row of existing) {
        if (!activeIds.has(row.id)) {
          await txRepo.deleteById(row.id);
          removedIds.push(row.id);
        }
      }
      for (const t of threads) {
        await txRepo.upsert(t);
      }
    });

    if (typeof window !== 'undefined') {
      emitResourceEvent({
        resource: 'samwad_thread',
        type: 'ResourceUpdated',
        data: threads,
      });
      for (const id of removedIds) {
        emitResourceEvent({
          resource: 'samwad_thread',
          type: 'ResourceDeleted',
          id,
          reason: 'You are no longer a participant',
        });
      }
    }
    onSynced?.(threads);
  }
}

export class SamwadMessageRepository extends BaseRepository<SamwadMessageRow> {
  constructor(tenantCode: string, userId: string, tx?: Transaction) {
    super(
      () => LocalDBFactory.getUserDB(tenantCode, userId),
      'samwad_messages',
      'id',
      tx
    );
  }

  async listByThread(threadId: string, limit = 50): Promise<SamwadMessageRow[]> {
    return this.findWhere(
      { thread_id: threadId },
      { orderBy: 'created_at', orderDir: 'DESC', limit }
    );
  }

  async searchFTS(threadId: string, term: string, limit = 50): Promise<SamwadMessageRow[]> {
    const trimmed = term.trim();
    if (!trimmed) return [];

    // Build safe FTS5 prefix query from alphanumeric/word tokens; fall back to LIKE for punctuation/edge cases
    const tokens = trimmed
      .split(/\s+/)
      .map((t) => t.replace(/["*^():+-]/g, '').trim())
      .filter(Boolean);

    if (tokens.length > 0) {
      const ftsQuery = tokens.map((t) => `"${t}"*`).join(' ');
      try {
        return await this.executor.query<SamwadMessageRow>(
          `SELECT m.* FROM samwad_messages m
           INNER JOIN samwad_messages_fts f ON m.id = f.id
           WHERE f.thread_id = ? AND samwad_messages_fts MATCH ?
           ORDER BY m.created_at DESC LIMIT ?`,
          [threadId, ftsQuery, limit]
        );
      } catch {
        // Fall through to LIKE fallback
      }
    }

    return this.executor.query<SamwadMessageRow>(
      `SELECT * FROM samwad_messages
       WHERE thread_id = ? AND LOWER(COALESCE(content, '')) LIKE LOWER(?)
       ORDER BY created_at DESC LIMIT ?`,
      [threadId, `%${trimmed}%`, limit]
    );
  }

  async upsertWithFTS(row: SamwadMessageRow): Promise<void> {
    await this.upsert(row);
    await this.executor.execute(
      `DELETE FROM samwad_messages_fts WHERE id = ?`,
      [row.id]
    );
    await this.executor.execute(
      `INSERT INTO samwad_messages_fts (id, thread_id, content) VALUES (?, ?, ?)`,
      [row.id, row.thread_id, row.content ?? '']
    );
  }

  async upsertManyWithFTS(rows: SamwadMessageRow[]): Promise<void> {
    if (rows.length === 0) return;
    const CHUNK = 50;
    for (let i = 0; i < rows.length; i += CHUNK) {
      const slice = rows.slice(i, i + CHUNK);
      const msgPlaceholders = slice.map(() => '(?, ?, ?, ?, ?, ?)').join(', ');
      const msgParams: unknown[] = [];
      const ftsIds: string[] = [];
      const ftsPlaceholders = slice.map(() => '(?, ?, ?)').join(', ');
      const ftsParams: unknown[] = [];

      for (const r of slice) {
        msgParams.push(r.id, r.thread_id, r.sender_id ?? null, r.content ?? '', r.created_at ?? null, r.payload_json);
        ftsIds.push(r.id);
        ftsParams.push(r.id, r.thread_id, r.content ?? '');
      }

      await this.executor.execute(
        `INSERT OR REPLACE INTO samwad_messages (id, thread_id, sender_id, content, created_at, payload_json) VALUES ${msgPlaceholders}`,
        msgParams
      );
      const inPlaceholders = ftsIds.map(() => '?').join(', ');
      await this.executor.execute(
        `DELETE FROM samwad_messages_fts WHERE id IN (${inPlaceholders})`,
        ftsIds
      );
      await this.executor.execute(
        `INSERT INTO samwad_messages_fts (id, thread_id, content) VALUES ${ftsPlaceholders}`,
        ftsParams
      );
    }
  }
}

export interface SamwadSyncStateRow extends Record<string, unknown> {
  key: string;
  value: string;
  updated_at: string;
}

export class SamwadSyncStateRepository extends BaseRepository<SamwadSyncStateRow> {
  constructor(tenantCode: string, userId: string, tx?: Transaction) {
    super(
      () => LocalDBFactory.getUserDB(tenantCode, userId),
      'samwad_sync_state',
      'key',
      tx
    );
  }

  async getCursor(key = 'last_notification_seq'): Promise<string | null> {
    const row = await this.findById(key);
    return row?.value ?? null;
  }

  async setCursor(key: string, value: string): Promise<void> {
    await this.upsert({ key, value, updated_at: new Date().toISOString() });
  }
}
