-- Mughal Tea — MySQL schema (cPanel / MySQL 5.7+ / MariaDB 10.3+)
-- Import via phpMyAdmin. Charset utf8mb4 is REQUIRED for Bangla.

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

CREATE TABLE IF NOT EXISTS products (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  slug          VARCHAR(60)  NOT NULL,
  name          VARCHAR(100) NOT NULL,                -- "Mughal Gold" (Latin brand name, same in both languages)
  category      VARCHAR(60)  NOT NULL,
  subtitle_bn   VARCHAR(160) NOT NULL,
  subtitle_en   VARCHAR(160) NOT NULL,
  badge_bn      VARCHAR(40)  NULL,
  badge_en      VARCHAR(40)  NULL,
  headline_bn   VARCHAR(255) NOT NULL,
  headline_en   VARCHAR(255) NOT NULL,
  tagline_bn    VARCHAR(255) NULL,
  tagline_en    VARCHAR(255) NULL,
  intro_bn      TEXT NULL,
  intro_en      TEXT NULL,
  features_json LONGTEXT NULL,                        -- JSON: [{bn,en}, ...]
  benefits_json LONGTEXT NULL,                        -- JSON: [{title:{bn,en}, text:{bn,en}}, ...]
  specs_json    LONGTEXT NULL,                        -- JSON: {teaCategory:{bn,en}, mainAppeal, suitability, usage, packaging}
  image_url     VARCHAR(255) NOT NULL,
  theme_json    VARCHAR(500) NULL,                    -- JSON: {tint, body, seal, ink, accent, chip}
  sort_order    SMALLINT NOT NULL DEFAULT 0,
  is_active     TINYINT(1) NOT NULL DEFAULT 1,
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_products_slug (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS product_variants (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  product_id  INT UNSIGNED NOT NULL,
  size_grams  SMALLINT UNSIGNED NOT NULL,             -- 100 / 200 / 500
  price       DECIMAL(10,2) NOT NULL,                 -- BDT
  stock_qty   INT NULL,                               -- NULL = not tracked
  min_stock   INT NOT NULL DEFAULT 30,                -- low-stock alert level (admin Inventory screen)
  sku         VARCHAR(30) NULL,                       -- e.g. MT-G500
  is_active   TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (id),
  UNIQUE KEY uq_variant (product_id, size_grams),
  CONSTRAINT fk_variant_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS delivery_zones (
  id        VARCHAR(20) NOT NULL,                     -- ctg | dhaka | out
  label_bn  VARCHAR(80) NOT NULL,
  label_en  VARCHAR(80) NOT NULL,
  fee       DECIMAL(10,2) NOT NULL,
  sort_order SMALLINT NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS settings (
  `key`   VARCHAR(60) NOT NULL,
  `value` VARCHAR(500) NOT NULL,
  PRIMARY KEY (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS orders (
  id               INT UNSIGNED NOT NULL AUTO_INCREMENT,
  order_no         VARCHAR(24)  NOT NULL,             -- MT-26-000123
  customer_name    VARCHAR(120) NOT NULL,
  phone            VARCHAR(20)  NOT NULL,             -- normalised 01XXXXXXXXX
  district         VARCHAR(40)  NOT NULL,
  thana            VARCHAR(80)  NOT NULL,
  address          VARCHAR(400) NOT NULL,
  note             VARCHAR(500) NULL,
  zone_id          VARCHAR(20)  NOT NULL,
  subtotal         DECIMAL(10,2) NOT NULL,
  delivery_fee     DECIMAL(10,2) NOT NULL,
  total            DECIMAL(10,2) NOT NULL,
  payment_method   ENUM('cod','bkash','nagad','card') NOT NULL DEFAULT 'cod',
  payment_trx_id   VARCHAR(60) NULL,
  payment_status   ENUM('unpaid','pending_verification','paid','failed') NOT NULL DEFAULT 'unpaid',
  status           ENUM('pending','confirmed','shipped','delivered','cancelled','returned') NOT NULL DEFAULT 'pending',
  courier_ref      VARCHAR(80) NULL,
  locale           CHAR(2) NOT NULL DEFAULT 'bn',
  ip_address       VARCHAR(45) NULL,
  user_agent       VARCHAR(255) NULL,
  created_at       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_order_no (order_no),
  KEY idx_orders_phone (phone),
  KEY idx_orders_status (status),
  KEY idx_orders_created (created_at),
  CONSTRAINT fk_orders_zone FOREIGN KEY (zone_id) REFERENCES delivery_zones(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS order_items (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  order_id      INT UNSIGNED NOT NULL,
  product_id    INT UNSIGNED NOT NULL,
  variant_id    INT UNSIGNED NOT NULL,
  product_name  VARCHAR(100) NOT NULL,                -- snapshot
  size_grams    SMALLINT UNSIGNED NOT NULL,           -- snapshot
  unit_price    DECIMAL(10,2) NOT NULL,               -- snapshot (taken from DB, never from client)
  qty           SMALLINT UNSIGNED NOT NULL,
  line_total    DECIMAL(10,2) NOT NULL,
  PRIMARY KEY (id),
  KEY idx_items_order (order_id),
  CONSTRAINT fk_items_order   FOREIGN KEY (order_id)   REFERENCES orders(id) ON DELETE CASCADE,
  CONSTRAINT fk_items_product FOREIGN KEY (product_id) REFERENCES products(id),
  CONSTRAINT fk_items_variant FOREIGN KEY (variant_id) REFERENCES product_variants(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS order_status_log (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  order_id   INT UNSIGNED NOT NULL,
  status     VARCHAR(20) NOT NULL,
  note       VARCHAR(255) NULL,
  admin_id   INT UNSIGNED NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_log_order (order_id),
  CONSTRAINT fk_log_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS admin_users (
  id                  INT UNSIGNED NOT NULL AUTO_INCREMENT,
  email               VARCHAR(160) NOT NULL,
  password_hash       VARCHAR(255) NOT NULL,          -- PHP password_hash(PASSWORD_DEFAULT)
  name                VARCHAR(100) NOT NULL,
  phone               VARCHAR(20) NULL,
  role                ENUM('owner','staff') NOT NULL DEFAULT 'staff',
  two_factor_enabled  TINYINT(1) NOT NULL DEFAULT 0,  -- toggle only; SMS OTP delivery is not wired (no SMS gateway configured)
  last_login_at       TIMESTAMP NULL,
  created_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_admin_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS admin_sessions (
  id           INT UNSIGNED NOT NULL AUTO_INCREMENT,
  admin_id     INT UNSIGNED NOT NULL,
  device_label VARCHAR(120) NOT NULL,                 -- parsed from User-Agent, e.g. "Chrome · Windows"
  ip_address   VARCHAR(45) NULL,
  created_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  revoked_at   TIMESTAMP NULL,                        -- "sign out" from the Profile screen; a soft audit flag,
  PRIMARY KEY (id),                                    -- not a live kill-switch for that device's PHP session
  KEY idx_sessions_admin (admin_id, created_at),
  CONSTRAINT fk_sessions_admin FOREIGN KEY (admin_id) REFERENCES admin_users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS login_attempts (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  ip_address VARCHAR(45) NOT NULL,
  email      VARCHAR(160) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_attempts_ip (ip_address, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS blocked_phones (
  phone      VARCHAR(20) NOT NULL,
  reason     VARCHAR(255) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (phone)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS order_rate_limit (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  ip_address VARCHAR(45) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_rl_ip (ip_address, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS stock_movements (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  variant_id  INT UNSIGNED NOT NULL,
  change_qty  INT NOT NULL,                           -- +50 stock in, -2 order, -10 manual out
  reason      ENUM('stock_in','order','manual_out','return','correction') NOT NULL,
  order_id    INT UNSIGNED NULL,
  note        VARCHAR(255) NULL,
  admin_id    INT UNSIGNED NULL,
  balance_after INT NOT NULL,
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_sm_variant (variant_id, created_at),
  CONSTRAINT fk_sm_variant FOREIGN KEY (variant_id) REFERENCES product_variants(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS courier_providers (
  code        VARCHAR(20) NOT NULL,                   -- steadfast | pathao | redx
  name        VARCHAR(60) NOT NULL,
  is_enabled  TINYINT(1) NOT NULL DEFAULT 0,
  api_key_enc   VARCHAR(500) NULL,                    -- encrypted with APP_KEY (openssl), never plain text
  api_secret_enc VARCHAR(500) NULL,
  config_json VARCHAR(1000) NULL,                     -- {autoSend, collectCod, trackingSms, pickupAddress}
  PRIMARY KEY (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS courier_consignments (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  order_id      INT UNSIGNED NOT NULL,
  provider_code VARCHAR(20) NOT NULL,
  consignment_id VARCHAR(60) NULL,
  tracking_code VARCHAR(60) NULL,                     -- e.g. SF-84721936
  cod_amount    DECIMAL(10,2) NOT NULL DEFAULT 0,
  status        ENUM('pending','in_transit','delivered','returned','cancelled') NOT NULL DEFAULT 'pending',
  raw_response  TEXT NULL,
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_cons_order (order_id, provider_code),
  KEY idx_cons_track (tracking_code),
  CONSTRAINT fk_cons_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;

-- ---------- Seed (zones + settings + courier providers). Products are seeded from data/content.json by `php api/tools/seed.php` ----------
INSERT INTO courier_providers (code, name, is_enabled, config_json) VALUES
  ('steadfast', 'Steadfast (Packzy)', 0, '{"autoSend":true,"collectCod":true,"trackingSms":true,"webhookUrl":"","pickupAddress":""}'),
  ('pathao',    'Pathao Courier',     0, NULL),
  ('redx',      'RedX',               0, NULL)
ON DUPLICATE KEY UPDATE name = VALUES(name);
INSERT INTO delivery_zones (id, label_bn, label_en, fee, sort_order) VALUES
  ('ctg',   'চট্টগ্রাম শহর',       'Chattogram city',   60.00, 1),
  ('dhaka', 'ঢাকা',               'Dhaka',            100.00, 2),
  ('out',   'সারা দেশ (অন্যান্য)',  'Rest of Bangladesh', 130.00, 3)
ON DUPLICATE KEY UPDATE label_bn = VALUES(label_bn), label_en = VALUES(label_en), fee = VALUES(fee);

INSERT INTO settings (`key`, `value`) VALUES
  ('free_delivery_threshold', '1500'),
  ('whatsapp_number',         '8801322551100'),
  ('hotline',                 '+8801322551100'),
  ('bkash_number',            ''),
  ('nagad_number',            ''),
  ('order_prefix',            'MT'),
  ('default_min_stock',       '30'),
  ('notify_low_stock_sms',    '1'),
  ('brand_name',              'Mughal Tea'),
  ('store_address',           ''),
  ('cod_enabled',             '1'),
  ('bkash_enabled',           '1'),
  ('nagad_enabled',           '1'),
  ('card_enabled',            '0'),
  ('notify_new_order',        '1'),
  ('notify_daily_summary',    '0')
ON DUPLICATE KEY UPDATE `value` = VALUES(`value`);

-- Admin user is created with:  php api/tools/create-admin.php you@example.com "Name"   (never commit a password)
