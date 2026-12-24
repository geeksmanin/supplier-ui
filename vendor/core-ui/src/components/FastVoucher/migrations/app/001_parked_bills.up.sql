CREATE TABLE IF NOT EXISTS parked_bills (
  id           TEXT PRIMARY KEY,
  voucher_type TEXT NOT NULL,
  label        TEXT NOT NULL DEFAULT '',
  created_at   TEXT NOT NULL,
  payload_json TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_parked_bills_type_created
  ON parked_bills(voucher_type, created_at DESC);
