export interface ReadReceiptBatchPayload {
  ids?: string[];
  entity_ids?: string[];
}

export interface ReadReceiptEnqueueInput {
  ids?: string[];
  entityIds?: string[];
}

export interface ReadReceiptBatcherOptions {
  apiClient: {
    post: (url: string, data?: any, config?: any) => Promise<any>;
    defaults?: {
      baseURL?: string;
      headers?: Record<string, any>;
    };
  };
  debounceMs?: number;
  entityCooldownMs?: number;
  maxBatchSize?: number;
  getAuthToken?: () => string | null | undefined;
  endpoint?: string;
  onFlushed?: (payload: ReadReceiptBatchPayload, response?: any) => void;
}

const KNOWN_PREFIX_REGEX = /^(tkt|ord|po|room|ticket|thr)-/;

export function normalizeReadEntityId(raw: string): string {
  return String(raw || '').trim().replace(KNOWN_PREFIX_REGEX, '');
}

/**
 * Coalesces notification read receipts and entity-open read markers into
 * debounced batch POST /read-batch calls with per-entity cooldown protection
 * and keepalive unload flushing.
 */
export class ReadReceiptBatcher {
  private readonly apiClient: ReadReceiptBatcherOptions['apiClient'];
  private readonly debounceMs: number;
  private readonly entityCooldownMs: number;
  private readonly maxBatchSize: number;
  private readonly getAuthToken?: () => string | null | undefined;
  private readonly endpoint: string;
  private readonly onFlushed?: (payload: ReadReceiptBatchPayload, response?: any) => void;

  private pendingIds = new Set<string>();
  private pendingEntities = new Set<string>();
  private recentEntities = new Map<string, number>();
  private recentIds = new Map<string, number>();
  private timer: ReturnType<typeof setTimeout> | null = null;
  private flushing: Promise<void> | null = null;
  private cleanupListeners: (() => void) | null = null;

  constructor(options: ReadReceiptBatcherOptions) {
    this.apiClient = options.apiClient;
    this.debounceMs = options.debounceMs ?? 400;
    this.entityCooldownMs = options.entityCooldownMs ?? 10000;
    this.maxBatchSize = options.maxBatchSize ?? 100;
    this.getAuthToken = options.getAuthToken;
    this.endpoint = options.endpoint ?? '/read-batch';
    this.onFlushed = options.onFlushed;
  }

  public enqueue(input: ReadReceiptEnqueueInput): boolean {
    const now = Date.now();
    this.pruneRecentCache(now);

    let added = false;
    for (const rawId of input.ids || []) {
      const id = String(rawId || '').trim();
      if (!id) continue;
      const lastSent = this.recentIds.get(id);
      if (lastSent !== undefined && now - lastSent < this.entityCooldownMs) {
        continue;
      }
      if (!this.pendingIds.has(id)) {
        this.pendingIds.add(id);
        added = true;
      }
    }

    for (const rawEntity of input.entityIds || []) {
      const clean = normalizeReadEntityId(rawEntity);
      if (!clean) continue;
      const lastSent = this.recentEntities.get(clean);
      if (lastSent !== undefined && now - lastSent < this.entityCooldownMs) {
        continue;
      }
      if (!this.pendingEntities.has(clean)) {
        this.pendingEntities.add(clean);
        added = true;
      }
    }

    if (!added) return false;

    if (this.pendingIds.size + this.pendingEntities.size >= this.maxBatchSize) {
      void this.flush();
    } else {
      this.scheduleFlush();
    }
    return true;
  }

  public attachLifecycleListeners(): () => void {
    if (this.cleanupListeners) return this.cleanupListeners;
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return () => {};
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        void this.flush({ keepalive: true });
      }
    };
    const handlePageHide = () => {
      void this.flush({ keepalive: true });
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handlePageHide);

    this.cleanupListeners = () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handlePageHide);
      this.cleanupListeners = null;
    };
    return this.cleanupListeners;
  }

  public dispose(): void {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    if (this.cleanupListeners) {
      this.cleanupListeners();
    }
  }

  public getPendingCounts(): { ids: number; entityIds: number } {
    return {
      ids: this.pendingIds.size,
      entityIds: this.pendingEntities.size,
    };
  }

  private pruneRecentCache(now: number): void {
    for (const [k, ts] of this.recentEntities.entries()) {
      if (now - ts >= this.entityCooldownMs) {
        this.recentEntities.delete(k);
      }
    }
    for (const [k, ts] of this.recentIds.entries()) {
      if (now - ts >= this.entityCooldownMs) {
        this.recentIds.delete(k);
      }
    }
  }

  private scheduleFlush(): void {
    if (this.timer) {
      clearTimeout(this.timer);
    }
    this.timer = setTimeout(() => {
      this.timer = null;
      void this.flush();
    }, this.debounceMs);
  }

  public async flush(options?: { keepalive?: boolean }): Promise<void> {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }

    if (this.flushing && !options?.keepalive) {
      await this.flushing;
      if (this.pendingIds.size === 0 && this.pendingEntities.size === 0) {
        return;
      }
    }

    if (this.pendingIds.size === 0 && this.pendingEntities.size === 0) {
      return;
    }

    const batchIds = Array.from(this.pendingIds);
    const batchEntities = Array.from(this.pendingEntities);
    this.pendingIds.clear();
    this.pendingEntities.clear();

    const now = Date.now();
    for (const id of batchIds) this.recentIds.set(id, now);
    for (const eid of batchEntities) this.recentEntities.set(eid, now);

    const run = async () => {
      // Chunk large bursts into maxBatchSize requests sequentially
      const totalChunks = Math.max(
        1,
        Math.ceil((batchIds.length + batchEntities.length) / this.maxBatchSize)
      );

      let idOffset = 0;
      let entOffset = 0;
      for (let i = 0; i < totalChunks; i++) {
        const idsChunk: string[] = [];
        const entChunk: string[] = [];
        let budget = this.maxBatchSize;

        while (budget > 0 && idOffset < batchIds.length) {
          idsChunk.push(batchIds[idOffset++]);
          budget--;
        }
        while (budget > 0 && entOffset < batchEntities.length) {
          entChunk.push(batchEntities[entOffset++]);
          budget--;
        }

        if (idsChunk.length === 0 && entChunk.length === 0) continue;

        const payload: ReadReceiptBatchPayload = {};
        if (idsChunk.length > 0) payload.ids = idsChunk;
        if (entChunk.length > 0) payload.entity_ids = entChunk;

        try {
          if (options?.keepalive && typeof fetch === 'function') {
            const url = this.resolveEndpointUrl();
            const token = this.getAuthToken?.() || this.extractTokenFromHeaders();
            if (url) {
              const headers: Record<string, string> = { 'Content-Type': 'application/json' };
              if (token) headers.Authorization = token.startsWith('Bearer ') ? token : `Bearer ${token}`;
              await fetch(url, {
                method: 'POST',
                headers,
                body: JSON.stringify(payload),
                keepalive: true,
              });
              this.onFlushed?.(payload);
              continue;
            }
          }

          const res = await this.apiClient.post(this.endpoint, payload);
          this.onFlushed?.(payload, res);
        } catch (err: any) {
          const status = err?.response?.status;
          if (status !== 401 && status !== 403 && status !== 400) {
            // Re-queue transient network/5xx errors without marking cooldown permanently
            for (const id of idsChunk) {
              this.recentIds.delete(id);
              this.pendingIds.add(id);
            }
            for (const eid of entChunk) {
              this.recentEntities.delete(eid);
              this.pendingEntities.add(eid);
            }
          }
          console.warn('[ReadReceiptBatcher] Batch flush error:', err);
        }
      }
    };

    const p = run().finally(() => {
      if (this.flushing === p) {
        this.flushing = null;
      }
    });
    this.flushing = p;
    await p;
  }

  private resolveEndpointUrl(): string {
    const base = this.apiClient?.defaults?.baseURL || '';
    if (!base) return this.endpoint;
    return `${base.replace(/\/$/, '')}/${this.endpoint.replace(/^\//, '')}`;
  }

  private extractTokenFromHeaders(): string | null {
    const common = this.apiClient?.defaults?.headers?.common;
    const raw = common?.Authorization || this.apiClient?.defaults?.headers?.Authorization;
    return typeof raw === 'string' && raw ? raw : null;
  }
}
