CREATE TABLE IF NOT EXISTS core_outbox (
  id TEXT PRIMARY KEY,
  outbox_type TEXT NOT NULL,
  status TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_core_outbox_status ON core_outbox(status, created_at);
