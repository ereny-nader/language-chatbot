-- Run this ONLY if you do not have a users table yet (the auth part normally creates it).
-- Same 3 users and ids as DEV_USERS in auth.js. Password for all of them is 1234 (stored hashed).
CREATE DATABASE IF NOT EXISTS linguachat DEFAULT CHARACTER SET utf8mb4;
USE linguachat;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('student','tutor','admin') NOT NULL DEFAULT 'student'
) DEFAULT CHARSET=utf8mb4;

INSERT IGNORE INTO users (id, name, email, password, role) VALUES
(1, 'Sara Ahmed',  'student@demo.com', '$2y$10$rsPii7areIkhGvY9SYF35.IeIcExNTaoAEU1e4BzUeDHFCKBAjoym', 'student'),
(2, 'Omar Hassan', 'tutor@demo.com',   '$2y$10$rsPii7areIkhGvY9SYF35.IeIcExNTaoAEU1e4BzUeDHFCKBAjoym', 'tutor'),
(3, 'Admin User',  'admin@demo.com',   '$2y$10$rsPii7areIkhGvY9SYF35.IeIcExNTaoAEU1e4BzUeDHFCKBAjoym', 'admin');
