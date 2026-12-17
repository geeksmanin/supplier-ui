import { LocalDBFactory } from '../local-db/LocalDBFactory';
import type { Migration } from '../local-db/types';

export const coreOutboxMigrations: Migration[] = [
  {
    version: 1,
    up: `
      CREATE TABLE IF NOT EXISTS core_outbox (
        id TEXT PRIMARY KEY,
        outbox_type TEXT NOT NULL,
        status TEXT NOT NULL,
        payload_json TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_core_outbox_status ON core_outbox(status, created_at);
    `,
  },
  {
    version: 2,
    up: `
      ALTER TABLE core_outbox ADD COLUMN group_id TEXT DEFAULT 'default';
      ALTER TABLE core_outbox ADD COLUMN visible_after TEXT DEFAULT '';
      ALTER TABLE core_outbox ADD COLUMN attempts INTEGER DEFAULT 0;
      ALTER TABLE core_outbox ADD COLUMN max_attempts INTEGER DEFAULT 5;
      ALTER TABLE core_outbox ADD COLUMN last_error TEXT DEFAULT '';
      CREATE INDEX IF NOT EXISTS idx_core_outbox_sqs ON core_outbox(status, visible_after, group_id, created_at);
    `,
  },
];

let registered = false;

export function registerCoreMigrations(): void {
  if (registered) return;
  registered = true;
  LocalDBFactory.registerMigrations('user', 'core_outbox', coreOutboxMigrations);
}
