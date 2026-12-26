import { BaseRepository } from '../local-db/BaseRepository';
import { LocalDBFactory } from '../local-db/LocalDBFactory';
import { emitResourceEvent } from '../local-db/ResourceEvents';
import type { Transaction } from '../local-db/types';

export interface CoreOutboxRow extends Record<string, unknown> {
  id: string;
  outbox_type: string;
  status: string;
  payload_json: string;
  created_at: string;
}

export class OutboxRepository extends BaseRepository<CoreOutboxRow> {
  constructor(
    tenantCode: string,
    userId: string,
    tx?: Transaction
  ) {
    super(
      () => LocalDBFactory.getUserDB(tenantCode, userId),
      'core_outbox',
      'id',
      tx
    );
  }

  async getPending(limit = 50): Promise<CoreOutboxRow[]> {
    return this.findWhere(
      { status: 'pending' },
      { orderBy: 'created_at', orderDir: 'ASC', limit }
    );
  }

  async markStatus(id: string, status: string): Promise<void> {
    await this.executor.execute(
      `UPDATE core_outbox SET status = ? WHERE id = ?`,
      [status, id]
    );
  }

  /**
   * SQS-style FIFO-per-group claim: picks at most 1 queued/expired-visibility item
   * per group_id (skipping groups that already have an in-flight 'sending' item).
   */
  async claimNextBatch(concurrency = 3, visibilityTimeoutMs = 30000): Promise<CoreOutboxRow[]> {
    const nowIso = new Date().toISOString();
    const visibleAfterIso = new Date(Date.now() + visibilityTimeoutMs).toISOString();
    const db = this.getDB();
    return db.transaction(async (tx) => {
      const candidates = await tx.query<CoreOutboxRow>(
        `SELECT * FROM core_outbox
         WHERE (status = 'queued' OR (status = 'sending' AND visible_after <= ?))
           AND group_id NOT IN (
             SELECT DISTINCT group_id FROM core_outbox
             WHERE status = 'sending' AND visible_after > ?
           )
         GROUP BY group_id
         ORDER BY created_at ASC
         LIMIT ?`,
        [nowIso, nowIso, concurrency]
      );
      for (const row of candidates) {
        await tx.execute(
          `UPDATE core_outbox SET status = 'sending', visible_after = ? WHERE id = ?`,
          [visibleAfterIso, row.id]
        );
      }
      return candidates;
    });
  }

  async markCompleted(id: string, outboxType: string, serverResponse?: unknown): Promise<void> {
    await this.deleteById(id);
    emitResourceEvent({
      resource: `outbox:${outboxType}`,
      type: 'ResourceUpdated',
      id,
      data: serverResponse,
    });
  }

  async markFailedWithBackoff(
    id: string,
    attempts: number,
    maxAttempts = 5,
    error = '',
    outboxType = 'default'
  ): Promise<void> {
    const nextAttempts = attempts + 1;
    if (nextAttempts >= maxAttempts) {
      await this.executor.execute(
        `UPDATE core_outbox SET status = 'failed', attempts = ?, last_error = ? WHERE id = ?`,
        [nextAttempts, error, id]
      );
      emitResourceEvent({
        resource: `outbox:${outboxType}`,
        type: 'ResourceUpdated',
        id,
        data: { status: 'failed', error },
      });
      return;
    }
    const backoffMs = Math.min(60000, Math.pow(2, nextAttempts) * 1000);
    const visibleAfter = new Date(Date.now() + backoffMs).toISOString();
    await this.executor.execute(
      `UPDATE core_outbox SET status = 'queued', attempts = ?, visible_after = ?, last_error = ? WHERE id = ?`,
      [nextAttempts, visibleAfter, error, id]
    );
  }
}
