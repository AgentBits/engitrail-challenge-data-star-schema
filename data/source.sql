-- The shop's own tables (made up). Old imports left some gaps on purpose: orders whose customer
-- was deleted or never known, lines for a product that was removed, and orders with no time.
CREATE TABLE customers (
  customer_id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  city TEXT,
  country TEXT
);

CREATE TABLE products (
  product_id INTEGER PRIMARY KEY,
  sku TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  category TEXT
);

-- customer_id has no foreign key: guest checkouts are NULL, and some point at deleted customers.
-- ordered_at is UTC, written as YYYY-MM-DDTHH:MM:SSZ, and NULL for some imported orders.
CREATE TABLE orders (
  order_id INTEGER PRIMARY KEY,
  customer_id INTEGER,
  ordered_at TEXT,
  status TEXT NOT NULL CHECK (status IN ('paid', 'shipped', 'cancelled', 'refunded'))
);

-- product_id has no foreign key: removed products leave their old lines behind.
CREATE TABLE order_lines (
  order_id INTEGER NOT NULL REFERENCES orders (order_id),
  line_no INTEGER NOT NULL,
  product_id INTEGER,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price_cents INTEGER NOT NULL CHECK (unit_price_cents >= 0),
  discount_cents INTEGER NOT NULL DEFAULT 0 CHECK (discount_cents >= 0),
  PRIMARY KEY (order_id, line_no)
);

INSERT INTO customers (customer_id, name, city, country) VALUES
  (1, 'Priya Shah', 'Leeds', 'GB'),
  (2, 'Ben Carter', 'Austin', 'US'),
  (4, 'Amara Okafor', 'Lyon', 'FR'),
  (5, 'Chen Wei', NULL, 'DE'),
  (7, 'Zoe Clarke', 'Bristol', 'GB'),
  (9, 'Hugo Martin', 'Ghent', '');

INSERT INTO products (product_id, sku, name, category) VALUES
  (10, 'MUG-01', 'Enamel mug', 'Kitchen'),
  (11, 'TEA-02', 'Loose leaf tea', 'Pantry'),
  (12, 'LMP-03', 'Desk lamp', 'Home'),
  (14, 'SOC-04', 'Wool socks', NULL),
  (15, 'BAG-05', 'Tote bag', 'Accessories');

INSERT INTO orders (order_id, customer_id, ordered_at, status) VALUES
  (100, 1, '2026-11-28T09:15:00Z', 'shipped'),
  (101, 2, '2026-11-28T23:59:59Z', 'paid'),
  (102, 4, '2026-11-30T00:00:00Z', 'cancelled'),
  (103, NULL, '2026-12-01T12:30:00Z', 'paid'),
  (104, 31, '2026-12-01T13:00:00Z', 'shipped'),
  (105, 7, NULL, 'refunded'),
  (106, 5, '2026-12-04T08:00:00Z', 'paid'),
  (107, 1, '2026-12-04T17:45:00Z', 'paid'),
  (108, 9, '2026-12-05T10:10:00Z', 'paid');

INSERT INTO order_lines (order_id, line_no, product_id, quantity, unit_price_cents, discount_cents) VALUES
  (100, 1, 10, 2, 1200, 0),
  (100, 2, 11, 1, 850, 100),
  (101, 1, 12, 1, 4599, 500),
  (101, 2, 10, 4, 1100, 0),
  (101, 3, 14, 3, 699, 0),
  (102, 1, 15, 1, 1500, 0),
  (103, 1, 11, 6, 850, 600),
  (104, 1, 13, 2, 2500, 0),
  (104, 2, 10, 1, 1200, 200),
  (105, 1, 12, 1, 4599, 0),
  (106, 1, 15, 2, 1500, 0),
  (106, 2, 14, 1, 699, 99),
  (106, 3, 13, 1, 2500, 0),
  (107, 1, 11, 2, 850, 0);
