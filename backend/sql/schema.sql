CREATE DATABASE IF NOT EXISTS daily_zaika
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE daily_zaika;

CREATE TABLE IF NOT EXISTS dish_suggestions (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  customer_name VARCHAR(80) NOT NULL,
  phone VARCHAR(20) NOT NULL DEFAULT '',
  submitter_key VARCHAR(64) NOT NULL DEFAULT '',
  meal_type VARCHAR(20) NOT NULL,
  dish_name VARCHAR(120) NOT NULL,
  details VARCHAR(500) NOT NULL DEFAULT '',
  votes INT NOT NULL DEFAULT 1,
  status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
  created_at DATETIME(6) NOT NULL,
  INDEX idx_dish_suggestions_submitter_key (submitter_key)
);

CREATE TABLE IF NOT EXISTS customer_feedback (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  customer_name VARCHAR(80) NOT NULL,
  phone VARCHAR(20) NOT NULL DEFAULT '',
  rating INT NOT NULL,
  category VARCHAR(40) NOT NULL DEFAULT 'OVERALL',
  comment VARCHAR(1000) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'APPROVED',
  created_at DATETIME(6) NOT NULL,
  INDEX idx_customer_feedback_status (status)
);

CREATE TABLE IF NOT EXISTS menu_items (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  description VARCHAR(500) NOT NULL DEFAULT '',
  category VARCHAR(30) NOT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  display_order INT NOT NULL DEFAULT 0,
  image_url VARCHAR(500) NOT NULL DEFAULT '',
  source_suggestion_id BIGINT NULL,
  created_at DATETIME(6) NOT NULL,
  updated_at DATETIME(6) NOT NULL,
  INDEX idx_menu_items_category (category),
  INDEX idx_menu_items_active (active),
  UNIQUE INDEX uk_menu_items_source_suggestion (source_suggestion_id)
);

-- Safe upgrades for existing databases (ignore errors if columns already exist)
-- ALTER TABLE dish_suggestions ADD COLUMN submitter_key VARCHAR(64) NOT NULL DEFAULT '';
-- ALTER TABLE customer_feedback ADD COLUMN status VARCHAR(20) NOT NULL DEFAULT 'APPROVED';
