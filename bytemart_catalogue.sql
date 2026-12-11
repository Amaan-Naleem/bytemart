-- ============================================================================
--  BYTEMART — catalogue reseed
--
--  Turns the Outfique clothing database into a computer shop catalogue.
--  Run this ONCE, against the same schema the project already uses.
--
--  WHAT IT DOES
--    1. Creates the new tables (specification, review, wishlist,
--       address, orders, order_item).
--    2. DELETES every clothing product and lookup row.
--    3. Inserts the computer catalogue: 9 categories, 14 brands,
--       39 models, configurations, conditions, and 36 real products
--       with full specifications.
--
--  IT DOES NOT touch the `user` or `admin` tables, so your accounts survive.
--
--  >>> TAKE A BACKUP FIRST:  mysqldump -u root -p outfique > outfique-backup.sql
-- ============================================================================

-- Change this if your schema has a different name.
USE outfique;

SET FOREIGN_KEY_CHECKS = 0;

-- ---------------------------------------------------------------------------
-- 1. NEW TABLES
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS specification (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    spec_key   VARCHAR(60)  NOT NULL,
    spec_value VARCHAR(150) NOT NULL,
    sort_order INT NOT NULL DEFAULT 0,
    KEY idx_specification_product (product_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS review (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    user_id    BIGINT NOT NULL,
    rating     TINYINT NOT NULL,
    comment    VARCHAR(1000),
    created_at DATETIME NOT NULL,
    KEY idx_review_product (product_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS wishlist (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    user_id    BIGINT NOT NULL,
    product_id INT NOT NULL,
    created_at DATETIME NOT NULL,
    UNIQUE KEY uq_wishlist (user_id, product_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS address (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    user_id     BIGINT NOT NULL,
    full_name   VARCHAR(100) NOT NULL,
    phone       VARCHAR(30)  NOT NULL,
    line1       VARCHAR(150) NOT NULL,
    line2       VARCHAR(150),
    city        VARCHAR(80)  NOT NULL,
    postal_code VARCHAR(20)  NOT NULL,
    is_default  TINYINT(1) NOT NULL DEFAULT 0,
    KEY idx_address_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS orders (
    id             INT AUTO_INCREMENT PRIMARY KEY,
    user_id        BIGINT NOT NULL,
    address_id     INT NOT NULL,
    order_status   VARCHAR(30) NOT NULL DEFAULT 'Pending',
    payment_method VARCHAR(40) NOT NULL,
    payment_status VARCHAR(30) NOT NULL DEFAULT 'Pending',
    subtotal       DOUBLE NOT NULL,
    shipping_fee   DOUBLE NOT NULL DEFAULT 0,
    total          DOUBLE NOT NULL,
    created_at     DATETIME NOT NULL,
    KEY idx_orders_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS order_item (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    order_id   INT NOT NULL,
    product_id INT NOT NULL,
    qty        INT NOT NULL,
    unit_price DOUBLE NOT NULL,
    KEY idx_order_item_order (order_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- `qualty` is reused as the cosmetic condition grade for open-box and
-- refurbished stock, and is now linked from product.
ALTER TABLE product ADD COLUMN qualty_id INT NULL;

-- ---------------------------------------------------------------------------
-- 2. CLEAR THE CLOTHING CATALOGUE
--    Accounts (user, admin) are deliberately left alone.
-- ---------------------------------------------------------------------------

DELETE FROM specification;
DELETE FROM review;
DELETE FROM wishlist;
DELETE FROM order_item;
DELETE FROM orders;
DELETE FROM cart;
DELETE FROM product;
DELETE FROM model;
DELETE FROM brand;
DELETE FROM category;
DELETE FROM color;
DELETE FROM `condition`;
DELETE FROM size;
DELETE FROM status;
DELETE FROM qualty;

ALTER TABLE product   AUTO_INCREMENT = 1;
ALTER TABLE model     AUTO_INCREMENT = 1;
ALTER TABLE brand     AUTO_INCREMENT = 1;
ALTER TABLE category  AUTO_INCREMENT = 1;
ALTER TABLE color     AUTO_INCREMENT = 1;
ALTER TABLE `condition` AUTO_INCREMENT = 1;
ALTER TABLE size      AUTO_INCREMENT = 1;
ALTER TABLE status    AUTO_INCREMENT = 1;
ALTER TABLE qualty    AUTO_INCREMENT = 1;

SET FOREIGN_KEY_CHECKS = 1;

-- ---------------------------------------------------------------------------
-- 3. LOOKUP DATA
-- ---------------------------------------------------------------------------

-- Categories
INSERT INTO category (name) VALUES
  ('Laptops'),
  ('Desktops'),
  ('Monitors'),
  ('Components'),
  ('Graphics Cards'),
  ('Storage'),
  ('Peripherals'),
  ('Networking'),
  ('Accessories');

-- Brands
INSERT INTO brand (name) VALUES
  ('ASUS'),
  ('Acer'),
  ('Dell'),
  ('HP'),
  ('Lenovo'),
  ('MSI'),
  ('Apple'),
  ('Gigabyte'),
  ('Corsair'),
  ('Logitech'),
  ('Samsung'),
  ('Western Digital'),
  ('Kingston'),
  ('TP-Link');

-- Models (each belongs to one brand)
INSERT INTO model (name, brand_id) VALUES
  ('Zenbook 14 OLED', (SELECT id FROM brand WHERE name = 'ASUS')),
  ('ROG Strix G16', (SELECT id FROM brand WHERE name = 'ASUS')),
  ('TUF Gaming B650', (SELECT id FROM brand WHERE name = 'ASUS')),
  ('ProArt PA278', (SELECT id FROM brand WHERE name = 'ASUS')),
  ('Aspire 5', (SELECT id FROM brand WHERE name = 'Acer')),
  ('Predator Helios 16', (SELECT id FROM brand WHERE name = 'Acer')),
  ('Nitro XV272', (SELECT id FROM brand WHERE name = 'Acer')),
  ('XPS 13 Plus', (SELECT id FROM brand WHERE name = 'Dell')),
  ('OptiPlex 7010', (SELECT id FROM brand WHERE name = 'Dell')),
  ('UltraSharp U2723', (SELECT id FROM brand WHERE name = 'Dell')),
  ('Pavilion 15', (SELECT id FROM brand WHERE name = 'HP')),
  ('EliteDesk 800 G9', (SELECT id FROM brand WHERE name = 'HP')),
  ('ThinkPad E14', (SELECT id FROM brand WHERE name = 'Lenovo')),
  ('Legion Tower 5', (SELECT id FROM brand WHERE name = 'Lenovo')),
  ('IdeaPad Slim 3', (SELECT id FROM brand WHERE name = 'Lenovo')),
  ('Katana 15', (SELECT id FROM brand WHERE name = 'MSI')),
  ('MAG B760 Tomahawk', (SELECT id FROM brand WHERE name = 'MSI')),
  ('Ventus RTX 4060', (SELECT id FROM brand WHERE name = 'MSI')),
  ('Gaming X RTX 4070', (SELECT id FROM brand WHERE name = 'MSI')),
  ('MacBook Air M3', (SELECT id FROM brand WHERE name = 'Apple')),
  ('Magic Keyboard', (SELECT id FROM brand WHERE name = 'Apple')),
  ('Eagle RTX 4060 Ti', (SELECT id FROM brand WHERE name = 'Gigabyte')),
  ('B650 Aorus Elite', (SELECT id FROM brand WHERE name = 'Gigabyte')),
  ('Vengeance DDR5', (SELECT id FROM brand WHERE name = 'Corsair')),
  ('RM850e', (SELECT id FROM brand WHERE name = 'Corsair')),
  ('K70 RGB Pro', (SELECT id FROM brand WHERE name = 'Corsair')),
  ('MX Master 3S', (SELECT id FROM brand WHERE name = 'Logitech')),
  ('G502 X', (SELECT id FROM brand WHERE name = 'Logitech')),
  ('Brio 500', (SELECT id FROM brand WHERE name = 'Logitech')),
  ('990 PRO', (SELECT id FROM brand WHERE name = 'Samsung')),
  ('Odyssey G5', (SELECT id FROM brand WHERE name = 'Samsung')),
  ('T7 Shield', (SELECT id FROM brand WHERE name = 'Samsung')),
  ('Blue SN580', (SELECT id FROM brand WHERE name = 'Western Digital')),
  ('Elements Desktop', (SELECT id FROM brand WHERE name = 'Western Digital')),
  ('FURY Beast DDR5', (SELECT id FROM brand WHERE name = 'Kingston')),
  ('NV2 NVMe', (SELECT id FROM brand WHERE name = 'Kingston')),
  ('Archer AX55', (SELECT id FROM brand WHERE name = 'TP-Link')),
  ('Deco X50', (SELECT id FROM brand WHERE name = 'TP-Link')),
  ('UE300 Adapter', (SELECT id FROM brand WHERE name = 'TP-Link'));

-- Colours
INSERT INTO color (name) VALUES
  ('Black'),
  ('Silver'),
  ('Space Grey'),
  ('White'),
  ('Graphite'),
  ('RGB');

-- Condition (new / open box / refurbished)
INSERT INTO `condition` (name) VALUES
  ('Brand New'),
  ('Open Box'),
  ('Refurbished');

-- Status. IMPORTANT: id 2 must be the public one — the storefront
-- servlets (LoadNewArrivals, SearchProducts) filter on status id 2.
INSERT INTO status (value) VALUES
  ('Draft'),
  ('Published'),
  ('Out of Stock'),
  ('Discontinued');

-- `size` is reused as the hardware configuration axis: memory and storage
-- for machines, panel size for monitors, VRAM for graphics cards.
INSERT INTO size (value) VALUES
  ('8GB / 256GB'),
  ('16GB / 512GB'),
  ('16GB / 1TB'),
  ('32GB / 1TB'),
  ('32GB / 2TB'),
  ('24 inch'),
  ('27 inch'),
  ('32 inch'),
  ('8GB VRAM'),
  ('12GB VRAM'),
  ('16GB VRAM'),
  ('1TB'),
  ('2TB'),
  ('4TB'),
  ('Single unit'),
  ('Dual pack');

-- Cosmetic grade, used for open-box and refurbished stock
INSERT INTO qualty (value) VALUES
  ('Grade A - Like New'),
  ('Grade B - Light Wear'),
  ('Grade C - Heavy Wear');

-- ---------------------------------------------------------------------------
-- 4. PRODUCTS
--    Every product is attached to the lowest-numbered existing account, so
--    the admin panel can edit them. If your `user` table is empty, create an
--    account through the sign-up page first, then run this section.
-- ---------------------------------------------------------------------------

SET @seller := (SELECT MIN(id) FROM user);

-- 1. ASUS Zenbook 14 OLED UX3405
INSERT INTO product
  (name, description, price, qty, created_at, category_id, brand_id, model_id,
   color_id, condition_id, size_id, status_id, qualty_id, user_id)
VALUES (
  'ASUS Zenbook 14 OLED UX3405',
  'A 1.2kg ultrabook with a 3K OLED panel, built for people who carry their machine all day.',
  489000, '7', NOW() - INTERVAL 35 DAY,
  (SELECT id FROM category WHERE name = 'Laptops'),
  (SELECT id FROM brand WHERE name = 'ASUS'),
  (SELECT id FROM model WHERE name = 'Zenbook 14 OLED'),
  (SELECT id FROM color WHERE name = 'Space Grey'),
  (SELECT id FROM `condition` WHERE name = 'Brand New'),
  (SELECT id FROM size WHERE value = '16GB / 1TB'),
  2,
  NULL,
  @seller
);
SET @p := LAST_INSERT_ID();
INSERT INTO specification (product_id, spec_key, spec_value, sort_order) VALUES
  (@p, 'Processor', 'Intel Core Ultra 7 155H', 1),
  (@p, 'Memory', '16GB LPDDR5X (soldered)', 2),
  (@p, 'Storage', '1TB PCIe 4.0 NVMe SSD', 3),
  (@p, 'Display', '14in 3K OLED, 120Hz, 100% DCI-P3', 4),
  (@p, 'Graphics', 'Intel Arc integrated', 5),
  (@p, 'Battery', '75Wh, 65W USB-C charging', 6),
  (@p, 'Weight', '1.22 kg', 7),
  (@p, 'Ports', '2x Thunderbolt 4, 1x USB-A, HDMI 2.1', 8);

-- 2. ASUS ROG Strix G16 G614
INSERT INTO product
  (name, description, price, qty, created_at, category_id, brand_id, model_id,
   color_id, condition_id, size_id, status_id, qualty_id, user_id)
VALUES (
  'ASUS ROG Strix G16 G614',
  'A 16in gaming laptop with a 240Hz panel and tuned cooling for sustained loads.',
  749000, '4', NOW() - INTERVAL 34 DAY,
  (SELECT id FROM category WHERE name = 'Laptops'),
  (SELECT id FROM brand WHERE name = 'ASUS'),
  (SELECT id FROM model WHERE name = 'ROG Strix G16'),
  (SELECT id FROM color WHERE name = 'Black'),
  (SELECT id FROM `condition` WHERE name = 'Brand New'),
  (SELECT id FROM size WHERE value = '32GB / 1TB'),
  2,
  NULL,
  @seller
);
SET @p := LAST_INSERT_ID();
INSERT INTO specification (product_id, spec_key, spec_value, sort_order) VALUES
  (@p, 'Processor', 'Intel Core i7-13650HX', 1),
  (@p, 'Memory', '32GB DDR5-4800 (2x16, upgradable)', 2),
  (@p, 'Storage', '1TB PCIe 4.0 NVMe SSD', 3),
  (@p, 'Graphics', 'NVIDIA RTX 4060 8GB, 140W TGP', 4),
  (@p, 'Display', '16in QHD+ 240Hz, G-SYNC', 5),
  (@p, 'Cooling', 'Tri-fan, liquid metal on CPU', 6),
  (@p, 'Weight', '2.5 kg', 7);

-- 3. Apple MacBook Air 13 M3
INSERT INTO product
  (name, description, price, qty, created_at, category_id, brand_id, model_id,
   color_id, condition_id, size_id, status_id, qualty_id, user_id)
VALUES (
  'Apple MacBook Air 13 M3',
  'Fanless, silent, and good for about 15 hours of real work on a charge.',
  639000, '9', NOW() - INTERVAL 33 DAY,
  (SELECT id FROM category WHERE name = 'Laptops'),
  (SELECT id FROM brand WHERE name = 'Apple'),
  (SELECT id FROM model WHERE name = 'MacBook Air M3'),
  (SELECT id FROM color WHERE name = 'Silver'),
  (SELECT id FROM `condition` WHERE name = 'Brand New'),
  (SELECT id FROM size WHERE value = '16GB / 512GB'),
  2,
  NULL,
  @seller
);
SET @p := LAST_INSERT_ID();
INSERT INTO specification (product_id, spec_key, spec_value, sort_order) VALUES
  (@p, 'Chip', 'Apple M3, 8-core CPU, 10-core GPU', 1),
  (@p, 'Memory', '16GB unified', 2),
  (@p, 'Storage', '512GB SSD', 3),
  (@p, 'Display', '13.6in Liquid Retina, 500 nits', 4),
  (@p, 'Battery', 'Up to 18 hours video playback', 5),
  (@p, 'Weight', '1.24 kg', 6),
  (@p, 'Ports', '2x Thunderbolt, MagSafe 3, 3.5mm', 7);

-- 4. Dell XPS 13 Plus 9320
INSERT INTO product
  (name, description, price, qty, created_at, category_id, brand_id, model_id,
   color_id, condition_id, size_id, status_id, qualty_id, user_id)
VALUES (
  'Dell XPS 13 Plus 9320',
  'Open-box unit, full warranty. Edge-to-edge keyboard and a 3.5K OLED display.',
  429000, '3', NOW() - INTERVAL 32 DAY,
  (SELECT id FROM category WHERE name = 'Laptops'),
  (SELECT id FROM brand WHERE name = 'Dell'),
  (SELECT id FROM model WHERE name = 'XPS 13 Plus'),
  (SELECT id FROM color WHERE name = 'Graphite'),
  (SELECT id FROM `condition` WHERE name = 'Open Box'),
  (SELECT id FROM size WHERE value = '16GB / 512GB'),
  2,
  (SELECT id FROM qualty WHERE value = 'Grade A - Like New'),
  @seller
);
SET @p := LAST_INSERT_ID();
INSERT INTO specification (product_id, spec_key, spec_value, sort_order) VALUES
  (@p, 'Processor', 'Intel Core i7-1260P', 1),
  (@p, 'Memory', '16GB LPDDR5', 2),
  (@p, 'Storage', '512GB NVMe SSD', 3),
  (@p, 'Display', '13.4in 3.5K OLED touch', 4),
  (@p, 'Battery', '55Wh', 5),
  (@p, 'Weight', '1.26 kg', 6);

-- 5. Lenovo ThinkPad E14 Gen 5
INSERT INTO product
  (name, description, price, qty, created_at, category_id, brand_id, model_id,
   color_id, condition_id, size_id, status_id, qualty_id, user_id)
VALUES (
  'Lenovo ThinkPad E14 Gen 5',
  'The dependable office machine: spill-resistant keyboard, two SODIMM slots, easy to service.',
  312000, '12', NOW() - INTERVAL 31 DAY,
  (SELECT id FROM category WHERE name = 'Laptops'),
  (SELECT id FROM brand WHERE name = 'Lenovo'),
  (SELECT id FROM model WHERE name = 'ThinkPad E14'),
  (SELECT id FROM color WHERE name = 'Black'),
  (SELECT id FROM `condition` WHERE name = 'Brand New'),
  (SELECT id FROM size WHERE value = '16GB / 512GB'),
  2,
  NULL,
  @seller
);
SET @p := LAST_INSERT_ID();
INSERT INTO specification (product_id, spec_key, spec_value, sort_order) VALUES
  (@p, 'Processor', 'AMD Ryzen 7 7730U', 1),
  (@p, 'Memory', '16GB DDR4-3200 (2 slots, max 40GB)', 2),
  (@p, 'Storage', '512GB PCIe 4.0 NVMe SSD', 3),
  (@p, 'Display', '14in FHD IPS, 300 nits', 4),
  (@p, 'Security', 'Fingerprint reader, TPM 2.0', 5),
  (@p, 'Warranty', '1 year on-site', 6);

-- 6. Acer Aspire 5 A515-58
INSERT INTO product
  (name, description, price, qty, created_at, category_id, brand_id, model_id,
   color_id, condition_id, size_id, status_id, qualty_id, user_id)
VALUES (
  'Acer Aspire 5 A515-58',
  'An honest budget 15in laptop for coursework, browsing and office software.',
  184000, '18', NOW() - INTERVAL 30 DAY,
  (SELECT id FROM category WHERE name = 'Laptops'),
  (SELECT id FROM brand WHERE name = 'Acer'),
  (SELECT id FROM model WHERE name = 'Aspire 5'),
  (SELECT id FROM color WHERE name = 'Silver'),
  (SELECT id FROM `condition` WHERE name = 'Brand New'),
  (SELECT id FROM size WHERE value = '8GB / 256GB'),
  2,
  NULL,
  @seller
);
SET @p := LAST_INSERT_ID();
INSERT INTO specification (product_id, spec_key, spec_value, sort_order) VALUES
  (@p, 'Processor', 'Intel Core i5-1335U', 1),
  (@p, 'Memory', '8GB DDR4 (1 free slot)', 2),
  (@p, 'Storage', '256GB NVMe SSD (second M.2 slot free)', 3),
  (@p, 'Display', '15.6in FHD IPS', 4),
  (@p, 'Weight', '1.78 kg', 5);

-- 7. MSI Katana 15 B13V
INSERT INTO product
  (name, description, price, qty, created_at, category_id, brand_id, model_id,
   color_id, condition_id, size_id, status_id, qualty_id, user_id)
VALUES (
  'MSI Katana 15 B13V',
  'Entry gaming laptop that holds a steady frame rate at 1080p without throttling early.',
  498000, '6', NOW() - INTERVAL 29 DAY,
  (SELECT id FROM category WHERE name = 'Laptops'),
  (SELECT id FROM brand WHERE name = 'MSI'),
  (SELECT id FROM model WHERE name = 'Katana 15'),
  (SELECT id FROM color WHERE name = 'Black'),
  (SELECT id FROM `condition` WHERE name = 'Brand New'),
  (SELECT id FROM size WHERE value = '16GB / 1TB'),
  2,
  NULL,
  @seller
);
SET @p := LAST_INSERT_ID();
INSERT INTO specification (product_id, spec_key, spec_value, sort_order) VALUES
  (@p, 'Processor', 'Intel Core i7-13620H', 1),
  (@p, 'Memory', '16GB DDR5-5200', 2),
  (@p, 'Storage', '1TB NVMe SSD', 3),
  (@p, 'Graphics', 'NVIDIA RTX 4060 8GB', 4),
  (@p, 'Display', '15.6in FHD 144Hz', 5),
  (@p, 'Weight', '2.25 kg', 6);

-- 8. Lenovo IdeaPad Slim 3 15
INSERT INTO product
  (name, description, price, qty, created_at, category_id, brand_id, model_id,
   color_id, condition_id, size_id, status_id, qualty_id, user_id)
VALUES (
  'Lenovo IdeaPad Slim 3 15',
  'Refurbished, tested and graded for light cosmetic wear. Six-month ByteMart warranty.',
  142000, '5', NOW() - INTERVAL 28 DAY,
  (SELECT id FROM category WHERE name = 'Laptops'),
  (SELECT id FROM brand WHERE name = 'Lenovo'),
  (SELECT id FROM model WHERE name = 'IdeaPad Slim 3'),
  (SELECT id FROM color WHERE name = 'Graphite'),
  (SELECT id FROM `condition` WHERE name = 'Refurbished'),
  (SELECT id FROM size WHERE value = '16GB / 512GB'),
  2,
  (SELECT id FROM qualty WHERE value = 'Grade B - Light Wear'),
  @seller
);
SET @p := LAST_INSERT_ID();
INSERT INTO specification (product_id, spec_key, spec_value, sort_order) VALUES
  (@p, 'Processor', 'AMD Ryzen 5 7520U', 1),
  (@p, 'Memory', '16GB LPDDR5', 2),
  (@p, 'Storage', '512GB NVMe SSD', 3),
  (@p, 'Display', '15.6in FHD TN', 4),
  (@p, 'Condition note', 'Light scuffing on the lid, screen and keys unmarked', 5);

-- 9. Lenovo Legion Tower 5 Gen 8
INSERT INTO product
  (name, description, price, qty, created_at, category_id, brand_id, model_id,
   color_id, condition_id, size_id, status_id, qualty_id, user_id)
VALUES (
  'Lenovo Legion Tower 5 Gen 8',
  'A pre-built gaming tower with standard ATX parts, so every component can be swapped later.',
  865000, '3', NOW() - INTERVAL 27 DAY,
  (SELECT id FROM category WHERE name = 'Desktops'),
  (SELECT id FROM brand WHERE name = 'Lenovo'),
  (SELECT id FROM model WHERE name = 'Legion Tower 5'),
  (SELECT id FROM color WHERE name = 'Black'),
  (SELECT id FROM `condition` WHERE name = 'Brand New'),
  (SELECT id FROM size WHERE value = '32GB / 1TB'),
  2,
  NULL,
  @seller
);
SET @p := LAST_INSERT_ID();
INSERT INTO specification (product_id, spec_key, spec_value, sort_order) VALUES
  (@p, 'Processor', 'AMD Ryzen 7 7700', 1),
  (@p, 'Memory', '32GB DDR5-5600', 2),
  (@p, 'Storage', '1TB PCIe 4.0 NVMe SSD', 3),
  (@p, 'Graphics', 'NVIDIA RTX 4070 12GB', 4),
  (@p, 'Power supply', '750W 80+ Gold, ATX', 5),
  (@p, 'Motherboard', 'B650, standard ATX mount', 6);

-- 10. Dell OptiPlex 7010 Micro
INSERT INTO product
  (name, description, price, qty, created_at, category_id, brand_id, model_id,
   color_id, condition_id, size_id, status_id, qualty_id, user_id)
VALUES (
  'Dell OptiPlex 7010 Micro',
  'A one-litre desktop that disappears behind a monitor. Ideal for reception desks and labs.',
  238000, '11', NOW() - INTERVAL 26 DAY,
  (SELECT id FROM category WHERE name = 'Desktops'),
  (SELECT id FROM brand WHERE name = 'Dell'),
  (SELECT id FROM model WHERE name = 'OptiPlex 7010'),
  (SELECT id FROM color WHERE name = 'Black'),
  (SELECT id FROM `condition` WHERE name = 'Brand New'),
  (SELECT id FROM size WHERE value = '16GB / 512GB'),
  2,
  NULL,
  @seller
);
SET @p := LAST_INSERT_ID();
INSERT INTO specification (product_id, spec_key, spec_value, sort_order) VALUES
  (@p, 'Processor', 'Intel Core i5-13500T', 1),
  (@p, 'Memory', '16GB DDR4 (2 slots)', 2),
  (@p, 'Storage', '512GB NVMe SSD', 3),
  (@p, 'Form factor', 'Micro, 1.1 litre', 4),
  (@p, 'Ports', '4x USB 3.2, 2x DisplayPort, RJ45', 5),
  (@p, 'Warranty', '3 years', 6);

-- 11. HP EliteDesk 800 G9 SFF
INSERT INTO product
  (name, description, price, qty, created_at, category_id, brand_id, model_id,
   color_id, condition_id, size_id, status_id, qualty_id, user_id)
VALUES (
  'HP EliteDesk 800 G9 SFF',
  'Small form factor business desktop, open box with the original accessories.',
  296000, '4', NOW() - INTERVAL 25 DAY,
  (SELECT id FROM category WHERE name = 'Desktops'),
  (SELECT id FROM brand WHERE name = 'HP'),
  (SELECT id FROM model WHERE name = 'EliteDesk 800 G9'),
  (SELECT id FROM color WHERE name = 'Black'),
  (SELECT id FROM `condition` WHERE name = 'Open Box'),
  (SELECT id FROM size WHERE value = '16GB / 1TB'),
  2,
  (SELECT id FROM qualty WHERE value = 'Grade A - Like New'),
  @seller
);
SET @p := LAST_INSERT_ID();
INSERT INTO specification (product_id, spec_key, spec_value, sort_order) VALUES
  (@p, 'Processor', 'Intel Core i7-13700', 1),
  (@p, 'Memory', '16GB DDR5 (2 free slots)', 2),
  (@p, 'Storage', '1TB NVMe SSD', 3),
  (@p, 'Expansion', '1x PCIe x16 low profile', 4),
  (@p, 'Power supply', '260W 80+ Platinum', 5);

-- 12. Dell UltraSharp U2723QE 27in 4K
INSERT INTO product
  (name, description, price, qty, created_at, category_id, brand_id, model_id,
   color_id, condition_id, size_id, status_id, qualty_id, user_id)
VALUES (
  'Dell UltraSharp U2723QE 27in 4K',
  'A colour-accurate 4K panel with a built-in USB-C dock — one cable to the laptop.',
  268000, '8', NOW() - INTERVAL 24 DAY,
  (SELECT id FROM category WHERE name = 'Monitors'),
  (SELECT id FROM brand WHERE name = 'Dell'),
  (SELECT id FROM model WHERE name = 'UltraSharp U2723'),
  (SELECT id FROM color WHERE name = 'Silver'),
  (SELECT id FROM `condition` WHERE name = 'Brand New'),
  (SELECT id FROM size WHERE value = '27 inch'),
  2,
  NULL,
  @seller
);
SET @p := LAST_INSERT_ID();
INSERT INTO specification (product_id, spec_key, spec_value, sort_order) VALUES
  (@p, 'Panel', '27in IPS Black, 4K 3840x2160', 1),
  (@p, 'Refresh rate', '60Hz', 2),
  (@p, 'Colour', '98% DCI-P3, factory calibrated dE<2', 3),
  (@p, 'Contrast', '2000:1', 4),
  (@p, 'Connectivity', 'USB-C 90W PD, DisplayPort, HDMI, RJ45', 5),
  (@p, 'Stand', 'Height, tilt, swivel, pivot', 6);

-- 13. Samsung Odyssey G5 32in QHD
INSERT INTO product
  (name, description, price, qty, created_at, category_id, brand_id, model_id,
   color_id, condition_id, size_id, status_id, qualty_id, user_id)
VALUES (
  'Samsung Odyssey G5 32in QHD',
  'A curved 165Hz QHD panel — the sensible pairing for a mid-range graphics card.',
  148000, '10', NOW() - INTERVAL 23 DAY,
  (SELECT id FROM category WHERE name = 'Monitors'),
  (SELECT id FROM brand WHERE name = 'Samsung'),
  (SELECT id FROM model WHERE name = 'Odyssey G5'),
  (SELECT id FROM color WHERE name = 'Black'),
  (SELECT id FROM `condition` WHERE name = 'Brand New'),
  (SELECT id FROM size WHERE value = '32 inch'),
  2,
  NULL,
  @seller
);
SET @p := LAST_INSERT_ID();
INSERT INTO specification (product_id, spec_key, spec_value, sort_order) VALUES
  (@p, 'Panel', '32in VA curved 1000R, 2560x1440', 1),
  (@p, 'Refresh rate', '165Hz', 2),
  (@p, 'Response', '1ms MPRT', 3),
  (@p, 'HDR', 'HDR10', 4),
  (@p, 'Sync', 'AMD FreeSync Premium', 5),
  (@p, 'Inputs', 'DisplayPort 1.2, 2x HDMI 2.0', 6);

-- 14. Acer Nitro XV272U 27in
INSERT INTO product
  (name, description, price, qty, created_at, category_id, brand_id, model_id,
   color_id, condition_id, size_id, status_id, qualty_id, user_id)
VALUES (
  'Acer Nitro XV272U 27in',
  'Fast IPS at 1440p/170Hz, the most useful upgrade for anyone still on a 60Hz screen.',
  126000, '7', NOW() - INTERVAL 22 DAY,
  (SELECT id FROM category WHERE name = 'Monitors'),
  (SELECT id FROM brand WHERE name = 'Acer'),
  (SELECT id FROM model WHERE name = 'Nitro XV272'),
  (SELECT id FROM color WHERE name = 'Black'),
  (SELECT id FROM `condition` WHERE name = 'Brand New'),
  (SELECT id FROM size WHERE value = '27 inch'),
  2,
  NULL,
  @seller
);
SET @p := LAST_INSERT_ID();
INSERT INTO specification (product_id, spec_key, spec_value, sort_order) VALUES
  (@p, 'Panel', '27in IPS, 2560x1440', 1),
  (@p, 'Refresh rate', '170Hz overclocked', 2),
  (@p, 'Response', '0.5ms GtG', 3),
  (@p, 'Colour', '95% DCI-P3', 4),
  (@p, 'Sync', 'G-SYNC Compatible', 5);

-- 15. ASUS ProArt PA278CV 27in
INSERT INTO product
  (name, description, price, qty, created_at, category_id, brand_id, model_id,
   color_id, condition_id, size_id, status_id, qualty_id, user_id)
VALUES (
  'ASUS ProArt PA278CV 27in',
  'Refurbished colour-grading monitor, calibration report included.',
  92000, '2', NOW() - INTERVAL 21 DAY,
  (SELECT id FROM category WHERE name = 'Monitors'),
  (SELECT id FROM brand WHERE name = 'ASUS'),
  (SELECT id FROM model WHERE name = 'ProArt PA278'),
  (SELECT id FROM color WHERE name = 'Black'),
  (SELECT id FROM `condition` WHERE name = 'Refurbished'),
  (SELECT id FROM size WHERE value = '27 inch'),
  2,
  (SELECT id FROM qualty WHERE value = 'Grade A - Like New'),
  @seller
);
SET @p := LAST_INSERT_ID();
INSERT INTO specification (product_id, spec_key, spec_value, sort_order) VALUES
  (@p, 'Panel', '27in IPS, 2560x1440', 1),
  (@p, 'Colour', '100% sRGB, Calman verified', 2),
  (@p, 'Connectivity', 'USB-C 65W, DisplayPort, 2x HDMI', 3),
  (@p, 'Condition note', 'Stand shows light wear', 4);

-- 16. MSI Ventus 2X RTX 4060 8GB
INSERT INTO product
  (name, description, price, qty, created_at, category_id, brand_id, model_id,
   color_id, condition_id, size_id, status_id, qualty_id, user_id)
VALUES (
  'MSI Ventus 2X RTX 4060 8GB',
  'The practical 1080p card: DLSS 3, low power draw, fits in a compact case.',
  172000, '9', NOW() - INTERVAL 20 DAY,
  (SELECT id FROM category WHERE name = 'Graphics Cards'),
  (SELECT id FROM brand WHERE name = 'MSI'),
  (SELECT id FROM model WHERE name = 'Ventus RTX 4060'),
  (SELECT id FROM color WHERE name = 'Black'),
  (SELECT id FROM `condition` WHERE name = 'Brand New'),
  (SELECT id FROM size WHERE value = '8GB VRAM'),
  2,
  NULL,
  @seller
);
SET @p := LAST_INSERT_ID();
INSERT INTO specification (product_id, spec_key, spec_value, sort_order) VALUES
  (@p, 'GPU', 'NVIDIA GeForce RTX 4060', 1),
  (@p, 'Memory', '8GB GDDR6, 128-bit', 2),
  (@p, 'Boost clock', '2460 MHz', 3),
  (@p, 'Power', '115W TGP, 1x 8-pin', 4),
  (@p, 'Length', '199 mm', 5),
  (@p, 'Outputs', '3x DisplayPort 1.4a, 1x HDMI 2.1', 6);

-- 17. MSI Gaming X RTX 4070 12GB
INSERT INTO product
  (name, description, price, qty, created_at, category_id, brand_id, model_id,
   color_id, condition_id, size_id, status_id, qualty_id, user_id)
VALUES (
  'MSI Gaming X RTX 4070 12GB',
  'Comfortable at 1440p with ray tracing on. Runs quiet under load.',
  298000, '5', NOW() - INTERVAL 19 DAY,
  (SELECT id FROM category WHERE name = 'Graphics Cards'),
  (SELECT id FROM brand WHERE name = 'MSI'),
  (SELECT id FROM model WHERE name = 'Gaming X RTX 4070'),
  (SELECT id FROM color WHERE name = 'Black'),
  (SELECT id FROM `condition` WHERE name = 'Brand New'),
  (SELECT id FROM size WHERE value = '12GB VRAM'),
  2,
  NULL,
  @seller
);
SET @p := LAST_INSERT_ID();
INSERT INTO specification (product_id, spec_key, spec_value, sort_order) VALUES
  (@p, 'GPU', 'NVIDIA GeForce RTX 4070', 1),
  (@p, 'Memory', '12GB GDDR6X, 192-bit', 2),
  (@p, 'Boost clock', '2520 MHz', 3),
  (@p, 'Power', '200W TGP, 1x 8-pin adapter', 4),
  (@p, 'Length', '338 mm — check case clearance', 5),
  (@p, 'Cooling', 'Tri Frozr 3, zero-RPM idle', 6);

-- 18. Gigabyte Eagle RTX 4060 Ti 8GB
INSERT INTO product
  (name, description, price, qty, created_at, category_id, brand_id, model_id,
   color_id, condition_id, size_id, status_id, qualty_id, user_id)
VALUES (
  'Gigabyte Eagle RTX 4060 Ti 8GB',
  'Open box, never mined on. Receipt and original packaging included.',
  208000, '3', NOW() - INTERVAL 18 DAY,
  (SELECT id FROM category WHERE name = 'Graphics Cards'),
  (SELECT id FROM brand WHERE name = 'Gigabyte'),
  (SELECT id FROM model WHERE name = 'Eagle RTX 4060 Ti'),
  (SELECT id FROM color WHERE name = 'Black'),
  (SELECT id FROM `condition` WHERE name = 'Open Box'),
  (SELECT id FROM size WHERE value = '8GB VRAM'),
  2,
  (SELECT id FROM qualty WHERE value = 'Grade A - Like New'),
  @seller
);
SET @p := LAST_INSERT_ID();
INSERT INTO specification (product_id, spec_key, spec_value, sort_order) VALUES
  (@p, 'GPU', 'NVIDIA GeForce RTX 4060 Ti', 1),
  (@p, 'Memory', '8GB GDDR6, 128-bit', 2),
  (@p, 'Power', '160W TGP', 3),
  (@p, 'Length', '272 mm', 4),
  (@p, 'Outputs', '2x DisplayPort, 2x HDMI', 5);

-- 19. ASUS TUF Gaming B650-PLUS
INSERT INTO product
  (name, description, price, qty, created_at, category_id, brand_id, model_id,
   color_id, condition_id, size_id, status_id, qualty_id, user_id)
VALUES (
  'ASUS TUF Gaming B650-PLUS',
  'An AM5 board with enough VRM headroom for a Ryzen 9 and three M.2 slots.',
  86000, '14', NOW() - INTERVAL 17 DAY,
  (SELECT id FROM category WHERE name = 'Components'),
  (SELECT id FROM brand WHERE name = 'ASUS'),
  (SELECT id FROM model WHERE name = 'TUF Gaming B650'),
  (SELECT id FROM color WHERE name = 'Black'),
  (SELECT id FROM `condition` WHERE name = 'Brand New'),
  (SELECT id FROM size WHERE value = 'Single unit'),
  2,
  NULL,
  @seller
);
SET @p := LAST_INSERT_ID();
INSERT INTO specification (product_id, spec_key, spec_value, sort_order) VALUES
  (@p, 'Socket', 'AMD AM5', 1),
  (@p, 'Chipset', 'B650', 2),
  (@p, 'Memory', '4x DDR5 DIMM, up to 128GB, EXPO', 3),
  (@p, 'Storage', '3x M.2 PCIe 4.0, 4x SATA', 4),
  (@p, 'Networking', '2.5Gb Ethernet', 5),
  (@p, 'Form factor', 'ATX', 6);

-- 20. MSI MAG B760 Tomahawk WiFi
INSERT INTO product
  (name, description, price, qty, created_at, category_id, brand_id, model_id,
   color_id, condition_id, size_id, status_id, qualty_id, user_id)
VALUES (
  'MSI MAG B760 Tomahawk WiFi',
  'LGA1700 board with Wi-Fi 6E and generous heatsinks on the power stages.',
  94000, '8', NOW() - INTERVAL 16 DAY,
  (SELECT id FROM category WHERE name = 'Components'),
  (SELECT id FROM brand WHERE name = 'MSI'),
  (SELECT id FROM model WHERE name = 'MAG B760 Tomahawk'),
  (SELECT id FROM color WHERE name = 'Black'),
  (SELECT id FROM `condition` WHERE name = 'Brand New'),
  (SELECT id FROM size WHERE value = 'Single unit'),
  2,
  NULL,
  @seller
);
SET @p := LAST_INSERT_ID();
INSERT INTO specification (product_id, spec_key, spec_value, sort_order) VALUES
  (@p, 'Socket', 'Intel LGA1700', 1),
  (@p, 'Chipset', 'B760', 2),
  (@p, 'Memory', '4x DDR5, up to 192GB', 3),
  (@p, 'Storage', '3x M.2, 4x SATA', 4),
  (@p, 'Wireless', 'Wi-Fi 6E, Bluetooth 5.3', 5),
  (@p, 'Form factor', 'ATX', 6);

-- 21. Corsair Vengeance DDR5 32GB Kit
INSERT INTO product
  (name, description, price, qty, created_at, category_id, brand_id, model_id,
   color_id, condition_id, size_id, status_id, qualty_id, user_id)
VALUES (
  'Corsair Vengeance DDR5 32GB Kit',
  'A 2x16GB kit at 6000MT/s — the sweet spot for both AM5 and current Intel boards.',
  42000, '22', NOW() - INTERVAL 15 DAY,
  (SELECT id FROM category WHERE name = 'Components'),
  (SELECT id FROM brand WHERE name = 'Corsair'),
  (SELECT id FROM model WHERE name = 'Vengeance DDR5'),
  (SELECT id FROM color WHERE name = 'Black'),
  (SELECT id FROM `condition` WHERE name = 'Brand New'),
  (SELECT id FROM size WHERE value = 'Dual pack'),
  2,
  NULL,
  @seller
);
SET @p := LAST_INSERT_ID();
INSERT INTO specification (product_id, spec_key, spec_value, sort_order) VALUES
  (@p, 'Capacity', '32GB (2x16GB)', 1),
  (@p, 'Speed', 'DDR5-6000', 2),
  (@p, 'Timings', 'CL30-36-36-76', 3),
  (@p, 'Voltage', '1.35V', 4),
  (@p, 'Profile', 'Intel XMP 3.0 / AMD EXPO', 5),
  (@p, 'Height', '35 mm', 6);

-- 22. Kingston FURY Beast DDR5 16GB
INSERT INTO product
  (name, description, price, qty, created_at, category_id, brand_id, model_id,
   color_id, condition_id, size_id, status_id, qualty_id, user_id)
VALUES (
  'Kingston FURY Beast DDR5 16GB',
  'A single 16GB stick for topping up a laptop or a one-DIMM build.',
  19500, '30', NOW() - INTERVAL 14 DAY,
  (SELECT id FROM category WHERE name = 'Components'),
  (SELECT id FROM brand WHERE name = 'Kingston'),
  (SELECT id FROM model WHERE name = 'FURY Beast DDR5'),
  (SELECT id FROM color WHERE name = 'Black'),
  (SELECT id FROM `condition` WHERE name = 'Brand New'),
  (SELECT id FROM size WHERE value = 'Single unit'),
  2,
  NULL,
  @seller
);
SET @p := LAST_INSERT_ID();
INSERT INTO specification (product_id, spec_key, spec_value, sort_order) VALUES
  (@p, 'Capacity', '16GB', 1),
  (@p, 'Speed', 'DDR5-5600', 2),
  (@p, 'Timings', 'CL40', 3),
  (@p, 'Profile', 'Intel XMP 3.0', 4),
  (@p, 'Warranty', 'Lifetime', 5);

-- 23. Corsair RM850e 850W 80+ Gold
INSERT INTO product
  (name, description, price, qty, created_at, category_id, brand_id, model_id,
   color_id, condition_id, size_id, status_id, qualty_id, user_id)
VALUES (
  'Corsair RM850e 850W 80+ Gold',
  'Fully modular, ATX 3.0, with the 12V-2x6 connector current GPUs expect.',
  54000, '13', NOW() - INTERVAL 13 DAY,
  (SELECT id FROM category WHERE name = 'Components'),
  (SELECT id FROM brand WHERE name = 'Corsair'),
  (SELECT id FROM model WHERE name = 'RM850e'),
  (SELECT id FROM color WHERE name = 'Black'),
  (SELECT id FROM `condition` WHERE name = 'Brand New'),
  (SELECT id FROM size WHERE value = 'Single unit'),
  2,
  NULL,
  @seller
);
SET @p := LAST_INSERT_ID();
INSERT INTO specification (product_id, spec_key, spec_value, sort_order) VALUES
  (@p, 'Output', '850W continuous', 1),
  (@p, 'Efficiency', '80 PLUS Gold', 2),
  (@p, 'Standard', 'ATX 3.0, PCIe 5.1 ready', 3),
  (@p, 'Cabling', 'Fully modular', 4),
  (@p, 'Fan', '120mm, zero-RPM below 40% load', 5),
  (@p, 'Warranty', '7 years', 6);

-- 24. Samsung 990 PRO 2TB NVMe
INSERT INTO product
  (name, description, price, qty, created_at, category_id, brand_id, model_id,
   color_id, condition_id, size_id, status_id, qualty_id, user_id)
VALUES (
  'Samsung 990 PRO 2TB NVMe',
  'PCIe 4.0 at close to the interface ceiling. The drive to put the operating system on.',
  78000, '16', NOW() - INTERVAL 12 DAY,
  (SELECT id FROM category WHERE name = 'Storage'),
  (SELECT id FROM brand WHERE name = 'Samsung'),
  (SELECT id FROM model WHERE name = '990 PRO'),
  (SELECT id FROM color WHERE name = 'Black'),
  (SELECT id FROM `condition` WHERE name = 'Brand New'),
  (SELECT id FROM size WHERE value = '2TB'),
  2,
  NULL,
  @seller
);
SET @p := LAST_INSERT_ID();
INSERT INTO specification (product_id, spec_key, spec_value, sort_order) VALUES
  (@p, 'Capacity', '2TB', 1),
  (@p, 'Interface', 'PCIe 4.0 x4, NVMe 2.0, M.2 2280', 2),
  (@p, 'Sequential read', '7450 MB/s', 3),
  (@p, 'Sequential write', '6900 MB/s', 4),
  (@p, 'Endurance', '1200 TBW', 5),
  (@p, 'Warranty', '5 years', 6);

-- 25. WD Blue SN580 1TB NVMe
INSERT INTO product
  (name, description, price, qty, created_at, category_id, brand_id, model_id,
   color_id, condition_id, size_id, status_id, qualty_id, user_id)
VALUES (
  'WD Blue SN580 1TB NVMe',
  'A dependable PCIe 4.0 drive at a sensible price — a good second drive for games.',
  29500, '24', NOW() - INTERVAL 11 DAY,
  (SELECT id FROM category WHERE name = 'Storage'),
  (SELECT id FROM brand WHERE name = 'Western Digital'),
  (SELECT id FROM model WHERE name = 'Blue SN580'),
  (SELECT id FROM color WHERE name = 'Black'),
  (SELECT id FROM `condition` WHERE name = 'Brand New'),
  (SELECT id FROM size WHERE value = '1TB'),
  2,
  NULL,
  @seller
);
SET @p := LAST_INSERT_ID();
INSERT INTO specification (product_id, spec_key, spec_value, sort_order) VALUES
  (@p, 'Capacity', '1TB', 1),
  (@p, 'Interface', 'PCIe 4.0 x4, M.2 2280', 2),
  (@p, 'Sequential read', '4150 MB/s', 3),
  (@p, 'Sequential write', '4150 MB/s', 4),
  (@p, 'Endurance', '600 TBW', 5),
  (@p, 'Warranty', '5 years', 6);

-- 26. Kingston NV2 500GB NVMe
INSERT INTO product
  (name, description, price, qty, created_at, category_id, brand_id, model_id,
   color_id, condition_id, size_id, status_id, qualty_id, user_id)
VALUES (
  'Kingston NV2 500GB NVMe',
  'The cheapest sensible way to retire a mechanical boot drive.',
  14500, '28', NOW() - INTERVAL 10 DAY,
  (SELECT id FROM category WHERE name = 'Storage'),
  (SELECT id FROM brand WHERE name = 'Kingston'),
  (SELECT id FROM model WHERE name = 'NV2 NVMe'),
  (SELECT id FROM color WHERE name = 'Black'),
  (SELECT id FROM `condition` WHERE name = 'Brand New'),
  (SELECT id FROM size WHERE value = 'Single unit'),
  2,
  NULL,
  @seller
);
SET @p := LAST_INSERT_ID();
INSERT INTO specification (product_id, spec_key, spec_value, sort_order) VALUES
  (@p, 'Capacity', '500GB', 1),
  (@p, 'Interface', 'PCIe 4.0 x4, M.2 2280', 2),
  (@p, 'Sequential read', '3500 MB/s', 3),
  (@p, 'Warranty', '3 years', 4);

-- 27. Samsung T7 Shield 2TB Portable
INSERT INTO product
  (name, description, price, qty, created_at, category_id, brand_id, model_id,
   color_id, condition_id, size_id, status_id, qualty_id, user_id)
VALUES (
  'Samsung T7 Shield 2TB Portable',
  'A rubberised external SSD rated IP65 — survives site work and camera bags.',
  62000, '9', NOW() - INTERVAL 9 DAY,
  (SELECT id FROM category WHERE name = 'Storage'),
  (SELECT id FROM brand WHERE name = 'Samsung'),
  (SELECT id FROM model WHERE name = 'T7 Shield'),
  (SELECT id FROM color WHERE name = 'Black'),
  (SELECT id FROM `condition` WHERE name = 'Brand New'),
  (SELECT id FROM size WHERE value = '2TB'),
  2,
  NULL,
  @seller
);
SET @p := LAST_INSERT_ID();
INSERT INTO specification (product_id, spec_key, spec_value, sort_order) VALUES
  (@p, 'Capacity', '2TB', 1),
  (@p, 'Interface', 'USB 3.2 Gen 2, Type-C', 2),
  (@p, 'Transfer rate', '1050 MB/s read, 1000 MB/s write', 3),
  (@p, 'Protection', 'IP65 dust and water', 4),
  (@p, 'Drop rating', '3 m', 5);

-- 28. WD Elements Desktop 8TB
INSERT INTO product
  (name, description, price, qty, created_at, category_id, brand_id, model_id,
   color_id, condition_id, size_id, status_id, qualty_id, user_id)
VALUES (
  'WD Elements Desktop 8TB',
  'Bulk external storage for backups and media libraries. Mains powered.',
  68000, '6', NOW() - INTERVAL 8 DAY,
  (SELECT id FROM category WHERE name = 'Storage'),
  (SELECT id FROM brand WHERE name = 'Western Digital'),
  (SELECT id FROM model WHERE name = 'Elements Desktop'),
  (SELECT id FROM color WHERE name = 'Black'),
  (SELECT id FROM `condition` WHERE name = 'Brand New'),
  (SELECT id FROM size WHERE value = 'Single unit'),
  2,
  NULL,
  @seller
);
SET @p := LAST_INSERT_ID();
INSERT INTO specification (product_id, spec_key, spec_value, sort_order) VALUES
  (@p, 'Capacity', '8TB', 1),
  (@p, 'Interface', 'USB 3.0', 2),
  (@p, 'Form factor', '3.5in desktop, external PSU', 3),
  (@p, 'Use', 'Backup and archive, not for continuous NAS duty', 4);

-- 29. Logitech MX Master 3S
INSERT INTO product
  (name, description, price, qty, created_at, category_id, brand_id, model_id,
   color_id, condition_id, size_id, status_id, qualty_id, user_id)
VALUES (
  'Logitech MX Master 3S',
  'The mouse to buy if you spend all day in documents and spreadsheets. Near-silent clicks.',
  32500, '20', NOW() - INTERVAL 7 DAY,
  (SELECT id FROM category WHERE name = 'Peripherals'),
  (SELECT id FROM brand WHERE name = 'Logitech'),
  (SELECT id FROM model WHERE name = 'MX Master 3S'),
  (SELECT id FROM color WHERE name = 'Graphite'),
  (SELECT id FROM `condition` WHERE name = 'Brand New'),
  (SELECT id FROM size WHERE value = 'Single unit'),
  2,
  NULL,
  @seller
);
SET @p := LAST_INSERT_ID();
INSERT INTO specification (product_id, spec_key, spec_value, sort_order) VALUES
  (@p, 'Sensor', '8000 DPI Darkfield, works on glass', 1),
  (@p, 'Buttons', '7, all remappable', 2),
  (@p, 'Scroll', 'MagSpeed electromagnetic, 1000 lines/sec', 3),
  (@p, 'Connection', 'Bluetooth or Logi Bolt USB', 4),
  (@p, 'Battery', '70 days, USB-C quick charge', 5);

-- 30. Logitech G502 X Wired
INSERT INTO product
  (name, description, price, qty, created_at, category_id, brand_id, model_id,
   color_id, condition_id, size_id, status_id, qualty_id, user_id)
VALUES (
  'Logitech G502 X Wired',
  'A heavy, button-dense gaming mouse with optical switches that do not double-click with age.',
  21000, '17', NOW() - INTERVAL 6 DAY,
  (SELECT id FROM category WHERE name = 'Peripherals'),
  (SELECT id FROM brand WHERE name = 'Logitech'),
  (SELECT id FROM model WHERE name = 'G502 X'),
  (SELECT id FROM color WHERE name = 'Black'),
  (SELECT id FROM `condition` WHERE name = 'Brand New'),
  (SELECT id FROM size WHERE value = 'Single unit'),
  2,
  NULL,
  @seller
);
SET @p := LAST_INSERT_ID();
INSERT INTO specification (product_id, spec_key, spec_value, sort_order) VALUES
  (@p, 'Sensor', 'HERO 25K, 25600 DPI', 1),
  (@p, 'Switches', 'LIGHTFORCE hybrid optical-mechanical', 2),
  (@p, 'Buttons', '13 programmable', 3),
  (@p, 'Weight', '89 g', 4),
  (@p, 'Cable', '1.8 m braided', 5);

-- 31. Corsair K70 RGB PRO Mechanical
INSERT INTO product
  (name, description, price, qty, created_at, category_id, brand_id, model_id,
   color_id, condition_id, size_id, status_id, qualty_id, user_id)
VALUES (
  'Corsair K70 RGB PRO Mechanical',
  'An aluminium-top mechanical board with a detachable cable and a proper wrist rest.',
  58000, '11', NOW() - INTERVAL 5 DAY,
  (SELECT id FROM category WHERE name = 'Peripherals'),
  (SELECT id FROM brand WHERE name = 'Corsair'),
  (SELECT id FROM model WHERE name = 'K70 RGB Pro'),
  (SELECT id FROM color WHERE name = 'Black'),
  (SELECT id FROM `condition` WHERE name = 'Brand New'),
  (SELECT id FROM size WHERE value = 'Single unit'),
  2,
  NULL,
  @seller
);
SET @p := LAST_INSERT_ID();
INSERT INTO specification (product_id, spec_key, spec_value, sort_order) VALUES
  (@p, 'Switches', 'Cherry MX Red, linear 45g', 1),
  (@p, 'Layout', 'Full size, 104 key', 2),
  (@p, 'Polling', '8000Hz AXON hyper-processing', 3),
  (@p, 'Build', 'Brushed aluminium top plate', 4),
  (@p, 'Keycaps', 'PBT double-shot', 5),
  (@p, 'Extras', 'Detachable USB-C, magnetic wrist rest', 6);

-- 32. Apple Magic Keyboard with Touch ID
INSERT INTO product
  (name, description, price, qty, created_at, category_id, brand_id, model_id,
   color_id, condition_id, size_id, status_id, qualty_id, user_id)
VALUES (
  'Apple Magic Keyboard with Touch ID',
  'Scissor-switch keyboard with Touch ID for Apple silicon Macs.',
  54000, '5', NOW() - INTERVAL 4 DAY,
  (SELECT id FROM category WHERE name = 'Peripherals'),
  (SELECT id FROM brand WHERE name = 'Apple'),
  (SELECT id FROM model WHERE name = 'Magic Keyboard'),
  (SELECT id FROM color WHERE name = 'White'),
  (SELECT id FROM `condition` WHERE name = 'Brand New'),
  (SELECT id FROM size WHERE value = 'Single unit'),
  2,
  NULL,
  @seller
);
SET @p := LAST_INSERT_ID();
INSERT INTO specification (product_id, spec_key, spec_value, sort_order) VALUES
  (@p, 'Layout', 'Compact, UK English', 1),
  (@p, 'Connection', 'Bluetooth, Lightning to charge', 2),
  (@p, 'Security', 'Touch ID (Apple silicon Macs only)', 3),
  (@p, 'Battery', 'About a month per charge', 4);

-- 33. Logitech Brio 500 Webcam
INSERT INTO product
  (name, description, price, qty, created_at, category_id, brand_id, model_id,
   color_id, condition_id, size_id, status_id, qualty_id, user_id)
VALUES (
  'Logitech Brio 500 Webcam',
  '1080p webcam with auto-framing — a clear step up from any built-in laptop camera.',
  27500, '13', NOW() - INTERVAL 3 DAY,
  (SELECT id FROM category WHERE name = 'Peripherals'),
  (SELECT id FROM brand WHERE name = 'Logitech'),
  (SELECT id FROM model WHERE name = 'Brio 500'),
  (SELECT id FROM color WHERE name = 'Graphite'),
  (SELECT id FROM `condition` WHERE name = 'Brand New'),
  (SELECT id FROM size WHERE value = 'Single unit'),
  2,
  NULL,
  @seller
);
SET @p := LAST_INSERT_ID();
INSERT INTO specification (product_id, spec_key, spec_value, sort_order) VALUES
  (@p, 'Resolution', '1080p at 30fps', 1),
  (@p, 'Field of view', '90 / 78 / 65 degrees, adjustable', 2),
  (@p, 'Features', 'Auto framing, Show Mode, noise-reducing mic', 3),
  (@p, 'Connection', 'USB-C', 4),
  (@p, 'Mount', 'Magnetic, tilts to desk view', 5);

-- 34. TP-Link Archer AX55 Wi-Fi 6
INSERT INTO product
  (name, description, price, qty, created_at, category_id, brand_id, model_id,
   color_id, condition_id, size_id, status_id, qualty_id, user_id)
VALUES (
  'TP-Link Archer AX55 Wi-Fi 6',
  'A Wi-Fi 6 router that handles a full household of devices without stalling.',
  24500, '19', NOW() - INTERVAL 2 DAY,
  (SELECT id FROM category WHERE name = 'Networking'),
  (SELECT id FROM brand WHERE name = 'TP-Link'),
  (SELECT id FROM model WHERE name = 'Archer AX55'),
  (SELECT id FROM color WHERE name = 'Black'),
  (SELECT id FROM `condition` WHERE name = 'Brand New'),
  (SELECT id FROM size WHERE value = 'Single unit'),
  2,
  NULL,
  @seller
);
SET @p := LAST_INSERT_ID();
INSERT INTO specification (product_id, spec_key, spec_value, sort_order) VALUES
  (@p, 'Standard', 'Wi-Fi 6 (802.11ax), AX3000', 1),
  (@p, 'Speed', '2402 Mbps on 5GHz, 574 Mbps on 2.4GHz', 2),
  (@p, 'Ports', '1x Gigabit WAN, 4x Gigabit LAN, 1x USB 3.0', 3),
  (@p, 'Features', 'OFDMA, MU-MIMO, WPA3', 4),
  (@p, 'Coverage', 'Around 1800 sq ft', 5);

-- 35. TP-Link Deco X50 Mesh (2-pack)
INSERT INTO product
  (name, description, price, qty, created_at, category_id, brand_id, model_id,
   color_id, condition_id, size_id, status_id, qualty_id, user_id)
VALUES (
  'TP-Link Deco X50 Mesh (2-pack)',
  'Two-unit mesh set for houses where one router cannot reach the back bedroom.',
  62000, '7', NOW() - INTERVAL 1 DAY,
  (SELECT id FROM category WHERE name = 'Networking'),
  (SELECT id FROM brand WHERE name = 'TP-Link'),
  (SELECT id FROM model WHERE name = 'Deco X50'),
  (SELECT id FROM color WHERE name = 'White'),
  (SELECT id FROM `condition` WHERE name = 'Brand New'),
  (SELECT id FROM size WHERE value = 'Dual pack'),
  2,
  NULL,
  @seller
);
SET @p := LAST_INSERT_ID();
INSERT INTO specification (product_id, spec_key, spec_value, sort_order) VALUES
  (@p, 'Standard', 'Wi-Fi 6 AX3000', 1),
  (@p, 'Coverage', 'Up to 4100 sq ft with two units', 2),
  (@p, 'Backhaul', 'Wireless or Ethernet', 3),
  (@p, 'Ports', '3x Gigabit per unit', 4),
  (@p, 'Devices', 'Around 150 connected', 5);

-- 36. TP-Link UE300 USB 3.0 to Gigabit
INSERT INTO product
  (name, description, price, qty, created_at, category_id, brand_id, model_id,
   color_id, condition_id, size_id, status_id, qualty_id, user_id)
VALUES (
  'TP-Link UE300 USB 3.0 to Gigabit',
  'Wired Ethernet for a laptop that dropped the RJ45 port. Driver-free on current systems.',
  5800, '34', NOW() - INTERVAL 0 DAY,
  (SELECT id FROM category WHERE name = 'Accessories'),
  (SELECT id FROM brand WHERE name = 'TP-Link'),
  (SELECT id FROM model WHERE name = 'UE300 Adapter'),
  (SELECT id FROM color WHERE name = 'Black'),
  (SELECT id FROM `condition` WHERE name = 'Brand New'),
  (SELECT id FROM size WHERE value = 'Single unit'),
  2,
  NULL,
  @seller
);
SET @p := LAST_INSERT_ID();
INSERT INTO specification (product_id, spec_key, spec_value, sort_order) VALUES
  (@p, 'Interface', 'USB 3.0 Type-A', 1),
  (@p, 'Speed', '10/100/1000 Mbps', 2),
  (@p, 'Compatibility', 'Windows, macOS, Linux, Chrome OS', 3),
  (@p, 'Cable', 'Foldable, 11 cm', 4);

-- ---------------------------------------------------------------------------
-- 5. CHECK
-- ---------------------------------------------------------------------------
SELECT (SELECT COUNT(*) FROM product)       AS products,
       (SELECT COUNT(*) FROM specification) AS spec_rows,
       (SELECT COUNT(*) FROM category)      AS categories,
       (SELECT COUNT(*) FROM brand)         AS brands,
       (SELECT COUNT(*) FROM model)         AS models;

-- Product images: the storefront looks for
--   web/product-images/<product id>/Front View.png
--                                  /Back View.png
--                                  /Side View.png
-- Add a folder per product id, or upload images through the admin panel.
-- Listings without images fall back to a neutral placeholder.

