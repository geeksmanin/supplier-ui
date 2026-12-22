CREATE TABLE IF NOT EXISTS es_stream_events (
  id           TEXT PRIMARY KEY,
  seq          INTEGER NOT NULL DEFAULT 0,
  tenant_code  TEXT NOT NULL DEFAULT '',
  user_id      TEXT NOT NULL DEFAULT '',
  type         TEXT NOT NULL DEFAULT '',
  is_read      INTEGER NOT NULL DEFAULT 0,
  created_at   TEXT NOT NULL DEFAULT '',
  payload_json TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_es_stream_events_seq ON es_stream_events(seq DESC);
CREATE INDEX IF NOT EXISTS idx_es_stream_events_tenant_user ON es_stream_events(tenant_code, user_id);

CREATE TABLE IF NOT EXISTS es_conversations (
  id           TEXT PRIMARY KEY,
  status       TEXT NOT NULL DEFAULT '',
  ticket_type  TEXT NOT NULL DEFAULT '',
  owner_id     TEXT NOT NULL DEFAULT '',
  reference_id TEXT NOT NULL DEFAULT '',
  created_at   TEXT NOT NULL DEFAULT '',
  payload_json TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS es_chat_messages (
  id              TEXT PRIMARY KEY,
  conversation_id TEXT NOT NULL,
  status          TEXT NOT NULL DEFAULT '',
  timestamp       INTEGER NOT NULL DEFAULT 0,
  created_at      TEXT NOT NULL DEFAULT '',
  payload_json    TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_es_chat_messages_conv ON es_chat_messages(conversation_id, timestamp ASC);

CREATE TABLE IF NOT EXISTS es_chat_drafts (
  id           TEXT PRIMARY KEY,
  payload_json TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS es_outbox (
  id           TEXT PRIMARY KEY,
  status       TEXT NOT NULL DEFAULT 'queued',
  created_at   TEXT NOT NULL DEFAULT '',
  payload_json TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_es_outbox_status ON es_outbox(status);

CREATE TABLE IF NOT EXISTS es_read_states (
  id           TEXT PRIMARY KEY,
  synced       INTEGER NOT NULL DEFAULT 0,
  payload_json TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_es_read_states_synced ON es_read_states(synced);

CREATE TABLE IF NOT EXISTS es_meta (
  key          TEXT PRIMARY KEY,
  payload_json TEXT NOT NULL
);
