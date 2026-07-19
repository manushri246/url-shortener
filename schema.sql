-- Create Database
CREATE DATABASE IF NOT EXISTS url_shortener;
USE url_shortener;

-- Create Urls Table
CREATE TABLE IF NOT EXISTS urls (
  id INT AUTO_INCREMENT PRIMARY KEY,
  original_url TEXT NOT NULL,
  short_code VARCHAR(20) NOT NULL UNIQUE,
  custom_alias VARCHAR(50) UNIQUE DEFAULT NULL,
  click_count INT DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  expires_at DATETIME DEFAULT NULL,
  last_accessed_at DATETIME DEFAULT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Create Clicks Table (Tracks detailed redirect visits)
CREATE TABLE IF NOT EXISTS clicks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  url_id INT NOT NULL,
  ip_address VARCHAR(45),
  user_agent TEXT,
  referrer TEXT,
  clicked_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (url_id) REFERENCES urls(id) ON DELETE CASCADE
);

-- Indexes for high-performance lookups
CREATE INDEX idx_short_code ON urls(short_code);
CREATE INDEX idx_custom_alias ON urls(custom_alias);
