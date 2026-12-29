ALTER TABLE core_outbox ADD COLUMN group_id TEXT DEFAULT 'default';
ALTER TABLE core_outbox ADD COLUMN visible_after TEXT DEFAULT '';
ALTER TABLE core_outbox ADD COLUMN attempts INTEGER DEFAULT 0;
ALTER TABLE core_outbox ADD COLUMN max_attempts INTEGER DEFAULT 5;
ALTER TABLE core_outbox ADD COLUMN last_error TEXT DEFAULT '';
CREATE INDEX IF NOT EXISTS idx_core_outbox_sqs ON core_outbox(status, visible_after, group_id, created_at);
