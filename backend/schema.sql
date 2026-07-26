-- Smart Ticketing & Lead System - MySQL schema
-- This is provided for reference / manual setup.
-- In normal use, Flask-SQLAlchemy (db.create_all() in app.py) creates these
-- tables automatically the first time the backend starts, as long as the
-- database itself (smart_ticketing) already exists.

CREATE DATABASE IF NOT EXISTS smart_ticketing
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE smart_ticketing;

CREATE TABLE IF NOT EXISTS tickets (
  id INT AUTO_INCREMENT PRIMARY KEY,
  ref VARCHAR(20) NOT NULL UNIQUE,

  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL,
  company VARCHAR(160) NULL,
  message TEXT NOT NULL,

  category VARCHAR(30) NOT NULL DEFAULT 'General',
  priority VARCHAR(20) NOT NULL DEFAULT 'Normal',
  ai_confidence FLOAT NOT NULL DEFAULT 0,
  ai_summary TEXT NULL,
  suggested_response TEXT NULL,

  status VARCHAR(20) NOT NULL DEFAULT 'Open',

  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  INDEX idx_category (category),
  INDEX idx_status (status),
  INDEX idx_priority (priority),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS ai_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  ticket_id INT NOT NULL,

  model VARCHAR(60) NOT NULL,
  prompt_excerpt TEXT NULL,
  raw_response TEXT NULL,
  category VARCHAR(30) NULL,
  priority VARCHAR(20) NULL,
  confidence FLOAT NULL,
  latency_ms INT NULL,
  success BOOLEAN DEFAULT TRUE,
  error_message TEXT NULL,

  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE CASCADE,
  INDEX idx_ticket_id (ticket_id)
) ENGINE=InnoDB;

-- Optional: a dedicated least-privilege app user
-- CREATE USER 'ticketing_user'@'%' IDENTIFIED BY 'change_me';
-- GRANT ALL PRIVILEGES ON smart_ticketing.* TO 'ticketing_user'@'%';
-- FLUSH PRIVILEGES;
