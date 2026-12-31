CREATE TABLE IF NOT EXISTS samwad_threads (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  subtitle TEXT,
  last_activity_time INTEGER,
  unread_count INTEGER DEFAULT 0,
  payload_json TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS samwad_messages (
  id TEXT PRIMARY KEY,
  thread_id TEXT NOT NULL,
  sender_id TEXT,
  content TEXT,
  created_at TEXT,
  payload_json TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_samwad_messages_thread_id ON samwad_messages(thread_id, created_at);
CREATE VIRTUAL TABLE IF NOT EXISTS samwad_messages_fts USING fts5(id UNINDEXED, thread_id UNINDEXED, content);
