CREATE TABLE IF NOT EXISTS live_stocks (
  key             TEXT PRIMARY KEY,
  tenant_code     TEXT NOT NULL,
  location_id     TEXT NOT NULL,
  variant_id      TEXT NOT NULL,
  batch_id        INTEGER,
  batch_code      TEXT NOT NULL DEFAULT '',
  passed_quantity REAL NOT NULL DEFAULT 0,
  failed_quantity REAL NOT NULL DEFAULT 0,
  updated_at      INTEGER NOT NULL,
  source          TEXT NOT NULL DEFAULT 'backend'
);
CREATE INDEX IF NOT EXISTS idx_live_stocks_variant ON live_stocks(variant_id);
CREATE INDEX IF NOT EXISTS idx_live_stocks_location ON live_stocks(location_id);
CREATE INDEX IF NOT EXISTS idx_live_stocks_tenant ON live_stocks(tenant_code);
