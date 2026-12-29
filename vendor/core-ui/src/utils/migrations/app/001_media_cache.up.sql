CREATE TABLE IF NOT EXISTS media_cache (
  cache_key        TEXT PRIMARY KEY,
  tenant_code      TEXT NOT NULL DEFAULT '',
  local_path       TEXT NOT NULL,
  mime_type        TEXT NOT NULL DEFAULT '',
  size_bytes       INTEGER NOT NULL DEFAULT 0,
  created_at       INTEGER NOT NULL,
  last_accessed_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_media_cache_lru ON media_cache(last_accessed_at ASC);
CREATE INDEX IF NOT EXISTS idx_media_cache_tenant ON media_cache(tenant_code);
