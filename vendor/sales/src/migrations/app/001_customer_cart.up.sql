CREATE TABLE IF NOT EXISTS customer_cart_items (
  id         TEXT PRIMARY KEY,
  product_id TEXT NOT NULL,
  variant_id TEXT NOT NULL DEFAULT '',
  name       TEXT NOT NULL DEFAULT 'Product',
  sku        TEXT NOT NULL DEFAULT '',
  price      REAL NOT NULL DEFAULT 0,
  uom        TEXT NOT NULL DEFAULT 'PCS',
  image_url  TEXT NOT NULL DEFAULT '',
  quantity   REAL NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL DEFAULT ''
);
