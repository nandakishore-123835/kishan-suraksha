-- Kisan Suraksha - MySQL Schema
CREATE DATABASE IF NOT EXISTS kisan_suraksha;
USE kisan_suraksha;

-- Users (farmers + admin)
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  phone VARCHAR(20) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('farmer', 'admin') DEFAULT 'farmer',
  district VARCHAR(100),
  state VARCHAR(100),
  preferred_language VARCHAR(10) DEFAULT 'en',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Farms
CREATE TABLE IF NOT EXISTS farms (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  name VARCHAR(255) NOT NULL,
  area_acres DECIMAL(10,2) NOT NULL,
  district VARCHAR(100),
  state VARCHAR(100),
  lat DECIMAL(10,7),
  lng DECIMAL(10,7),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Crops (per farm)
CREATE TABLE IF NOT EXISTS crops (
  id INT AUTO_INCREMENT PRIMARY KEY,
  farm_id INT NOT NULL,
  crop_name VARCHAR(100) NOT NULL,
  season VARCHAR(50),
  sowing_date DATE,
  area_acres DECIMAL(10,2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (farm_id) REFERENCES farms(id) ON DELETE CASCADE
);

-- SOS alerts
CREATE TABLE IF NOT EXISTS sos_alerts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  lat DECIMAL(10,7),
  lng DECIMAL(10,7),
  message TEXT,
  status ENUM('pending', 'acknowledged', 'resolved') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- System alerts (weather, disaster, advisory - published by admin)
CREATE TABLE IF NOT EXISTS system_alerts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  type ENUM('weather', 'disaster', 'advisory', 'scheme') NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  severity ENUM('low', 'medium', 'high', 'critical') DEFAULT 'medium',
  district VARCHAR(100),
  state VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_district_state (district, state),
  INDEX idx_created (created_at)
);

-- Government schemes & insurance info
CREATE TABLE IF NOT EXISTS schemes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  category VARCHAR(100),
  eligibility TEXT,
  link VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Seed admin user (password: admin123)
-- Admin: run node database/seed-admin.js (phone 9999999999, password admin123)

-- Note: Update admin password after first run using your app or:
-- bcrypt hash for 'admin123': run in Node: require('bcryptjs').hashSync('admin123', 10)

-- Sample schemes
INSERT INTO schemes (title, description, category, eligibility, link) VALUES
('PM-KISAN', 'Income support of Rs 6000/year to farmers in three equal installments.', 'Income Support', 'Landholding farmers', 'https://pmkisan.gov.in'),
('Pradhan Mantri Fasal Bima Yojana', 'Crop insurance against natural calamities and pests.', 'Insurance', 'All farmers', 'https://pmfby.gov.in'),
('Kisan Credit Card', 'Credit for crop production and other farm needs.', 'Credit', 'Farmers, sharecroppers', 'https://www.rbi.org.in');
