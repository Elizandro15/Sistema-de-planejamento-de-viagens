-- ============================================================
--  Viagem Planner — Base de Dados
--  IPIL · Projecto #03 · 2025/2026
-- ============================================================

CREATE DATABASE IF NOT EXISTS viagem_planner CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE viagem_planner;

CREATE TABLE IF NOT EXISTS users (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    name       VARCHAR(120) NOT NULL,
    email      VARCHAR(120) NOT NULL UNIQUE,
    password   VARCHAR(255) NOT NULL,
    role       ENUM('traveler','guide','admin') NOT NULL DEFAULT 'traveler',
    avatar     VARCHAR(10) DEFAULT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS trips (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    user_id      INT NOT NULL,
    title        VARCHAR(160) NOT NULL,
    destination  VARCHAR(160) NOT NULL,
    country      VARCHAR(80)  NOT NULL,
    cover_emoji  VARCHAR(10)  DEFAULT '✈️',
    start_date   DATE NOT NULL,
    end_date     DATE NOT NULL,
    budget       DECIMAL(10,2) DEFAULT 0,
    currency     VARCHAR(10)   DEFAULT 'AOA',
    status       ENUM('planning','confirmed','ongoing','completed','cancelled') DEFAULT 'planning',
    notes        TEXT,
    created_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS stops (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    trip_id     INT NOT NULL,
    day_number  INT NOT NULL DEFAULT 1,
    title       VARCHAR(160) NOT NULL,
    type        ENUM('transport','hotel','attraction','food','activity','other') DEFAULT 'attraction',
    location    VARCHAR(160),
    time_start  TIME DEFAULT NULL,
    time_end    TIME DEFAULT NULL,
    cost        DECIMAL(10,2) DEFAULT 0,
    notes       TEXT,
    done        TINYINT(1) DEFAULT 0,
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS expenses (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    trip_id    INT NOT NULL,
    category   ENUM('transport','accommodation','food','activities','shopping','other') DEFAULT 'other',
    description VARCHAR(200) NOT NULL,
    amount     DECIMAL(10,2) NOT NULL,
    date_ref   DATE NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS sessions (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    user_id    INT NOT NULL,
    token      VARCHAR(64) NOT NULL UNIQUE,
    expires_at DATETIME NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
